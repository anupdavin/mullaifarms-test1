package com.mullaifarm.graphql.resolver;

import com.mullaifarm.entity.Booking;
import com.mullaifarm.graphql.input.BookingInput;
import com.mullaifarm.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;

import java.util.List;

@Controller
@RequiredArgsConstructor
@Slf4j
public class BookingResolver {

    private final BookingService bookingService;

    @MutationMapping
    public Booking createBooking(@Argument @Valid BookingInput input) {
        log.info("📅 Creating booking for puppy: {}", input.getPuppyId());
        return bookingService.createBooking(input);
    }

    @MutationMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Booking confirmBooking(@Argument String id, @Argument String paymentId) {
        log.info("✅ Confirming booking: {} with payment: {}", id, paymentId);
        return bookingService.confirmBooking(Long.parseLong(id), paymentId);
    }

    @MutationMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Booking cancelBooking(@Argument String id, @Argument String reason) {
        log.info("❌ Cancelling booking: {}", id);
        return bookingService.cancelBooking(Long.parseLong(id), reason);
    }

    @QueryMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Booking> puppyBookings(@Argument String puppyId) {
        log.info("📋 Fetching bookings for puppy: {}", puppyId);
        return bookingService.getPuppyBookings(Long.parseLong(puppyId));
    }

    @QueryMapping
    public List<Booking> myBookings() {
        // Get current user's email from security context
        String email = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getName();
        log.info("📋 Fetching bookings for customer: {}", email);
        return bookingService.getCustomerBookings(email);
    }
}
