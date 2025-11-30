package com.mullaifarm.service;

import com.mullaifarm.entity.Booking;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.graphql.input.BookingInput;
import com.mullaifarm.repository.BookingRepository;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.util.InputSanitizationUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Booking service for puppy reservations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PuppyRepository puppyRepository;
    private final EmailService emailService;

    @Value("${app.booking.expiration-hours:24}")
    private int expirationHours;

    @Value("${app.booking.deposit-percentage:20}")
    private int depositPercentage;

    /**
     * Create a new booking
     */
    @Transactional
    public Booking createBooking(BookingInput input) {
        // Validate puppy exists and is available
        Puppy puppy = puppyRepository.findById(Long.parseLong(input.getPuppyId()))
                .orElseThrow(() -> new RuntimeException("Puppy not found"));

        if (!puppy.getAvailable()) {
            throw new RuntimeException("Puppy is no longer available for booking");
        }

        // Check if customer already has an active booking for this puppy
        if (bookingRepository.hasActiveBooking(puppy.getId(), input.getCustomerEmail())) {
            throw new RuntimeException("You already have an active booking for this puppy");
        }

        // Validate and sanitize inputs
        String customerName = InputSanitizationUtil.sanitizeTextInput(input.getCustomerName());
        String customerEmail = input.getCustomerEmail();
        if (!InputSanitizationUtil.isValidEmail(customerEmail)) {
            throw new RuntimeException("Invalid email address");
        }

        String customerPhone = InputSanitizationUtil.validateAndFormatIndianPhone(input.getCustomerPhone());
        if (customerPhone == null) {
            throw new RuntimeException(
                    "Invalid Indian phone number format. Please use +91XXXXXXXXXX or 10-digit format");
        }

        // Calculate booking amount (deposit)
        double bookingAmount = puppy.getPrice() * depositPercentage / 100.0;

        // Create booking
        Booking booking = new Booking();
        booking.setPuppyId(puppy.getId());
        booking.setCustomerName(customerName);
        booking.setCustomerEmail(customerEmail);
        booking.setCustomerPhone(customerPhone);
        booking.setBookingAmount(bookingAmount);
        booking.setNotes(InputSanitizationUtil.sanitizeMessage(input.getNotes()));
        booking.setExpiresAt(LocalDateTime.now().plusHours(expirationHours));
        booking.setCreatedBy(customerEmail);

        Booking saved = bookingRepository.save(booking);
        log.info("✅ Booking created: {} for puppy: {} ({})", saved.getId(), puppy.getName(), puppy.getId());

        // Send confirmation email
        sendBookingConfirmationEmail(saved, puppy);

        return saved;
    }

    /**
     * Confirm a booking (after payment)
     */
    @Transactional
    public Booking confirmBooking(Long bookingId, String paymentId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!"PENDING".equals(booking.getStatus())) {
            throw new RuntimeException("Booking is not in PENDING status");
        }

        if (LocalDateTime.now().isAfter(booking.getExpiresAt())) {
            throw new RuntimeException("Booking has expired");
        }

        booking.setStatus("CONFIRMED");
        booking.setPaymentId(paymentId);
        booking.setPaymentStatus("PAID");
        booking.setConfirmedAt(LocalDateTime.now());
        booking.setUpdatedBy("SYSTEM");

        Booking confirmed = bookingRepository.save(booking);
        log.info("✅ Booking confirmed: {} with payment: {}", bookingId, paymentId);

        // Mark puppy as unavailable
        Puppy puppy = puppyRepository.findById(booking.getPuppyId()).orElse(null);
        if (puppy != null && puppy.getAvailable()) {
            puppy.setAvailable(false);
            puppy.setUpdatedBy("SYSTEM");
            puppyRepository.save(puppy);
            log.info("📦 Puppy {} marked as unavailable", puppy.getId());
        }

        return confirmed;
    }

    /**
     * Cancel a booking
     */
    @Transactional
    public Booking cancelBooking(Long bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if ("CANCELLED".equals(booking.getStatus())) {
            throw new RuntimeException("Booking is already cancelled");
        }

        booking.setStatus("CANCELLED");
        booking.setCancelledAt(LocalDateTime.now());
        booking.setCancellationReason(reason);
        booking.setUpdatedBy("SYSTEM");

        Booking cancelled = bookingRepository.save(booking);
        log.info("❌ Booking cancelled: {} - Reason: {}", bookingId, reason);

        return cancelled;
    }

    /**
     * Auto-expire bookings (scheduled task runs every hour)
     */
    @Scheduled(cron = "0 0 * * * *") // Every hour
    @Transactional
    public void autoExpireBookings() {
        LocalDateTime now = LocalDateTime.now();
        List<Booking> expiredBookings = bookingRepository.findExpiredBookings(now);

        for (Booking booking : expiredBookings) {
            booking.setStatus("EXPIRED");
            booking.setUpdatedBy("SYSTEM");
            bookingRepository.save(booking);
            log.info("⏰ Auto-expired booking: {}", booking.getId());
        }

        if (!expiredBookings.isEmpty()) {
            log.info("⏰ Auto-expired {} bookings", expiredBookings.size());
        }
    }

    /**
     * Get all bookings for a puppy
     */
    @Transactional(readOnly = true)
    public List<Booking> getPuppyBookings(Long puppyId) {
        return bookingRepository.findByPuppyIdOrderByCreatedAtDesc(puppyId);
    }

    /**
     * Get customer's bookings
     */
    @Transactional(readOnly = true)
    public List<Booking> getCustomerBookings(String email) {
        return bookingRepository.findByCustomerEmailOrderByCreatedAtDesc(email);
    }

    /**
     * Send booking confirmation email
     */
    private void sendBookingConfirmationEmail(Booking booking, Puppy puppy) {
        try {
            String subject = "Booking Confirmation - " + puppy.getName();
            String body = String.format(
                    "Dear %s,\n\n" +
                            "Thank you for booking %s!\n\n" +
                            "Booking Details:\n" +
                            "- Puppy: %s (%s)\n" +
                            "- Booking Amount: ₹%.2f (%.0f%% deposit)\n" +
                            "- Booking ID: %s\n" +
                            "- Expires: %s\n\n" +
                            "Please complete the payment within %d hours to confirm your booking.\n\n" +
                            "Best regards,\n" +
                            "MullaiFarm Team",
                    booking.getCustomerName(),
                    puppy.getName(),
                    puppy.getName(),
                    puppy.getBreed(),
                    booking.getBookingAmount(),
                    (double) depositPercentage,
                    booking.getId(),
                    booking.getExpiresAt(),
                    expirationHours);

            emailService.sendInquiryEmail(booking.getCustomerEmail(), subject, body);
        } catch (Exception e) {
            log.error("Failed to send booking confirmation email", e);
        }
    }
}
