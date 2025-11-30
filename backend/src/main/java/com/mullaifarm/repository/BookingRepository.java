package com.mullaifarm.repository;

import com.mullaifarm.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Find all bookings for a puppy
    List<Booking> findByPuppyIdOrderByCreatedAtDesc(Long puppyId);

    // Find active bookings for a puppy (not expired, not cancelled)
    @Query("SELECT b FROM Booking b WHERE b.puppyId = :puppyId " +
            "AND b.status IN ('PENDING', 'CONFIRMED') " +
            "AND b.expiresAt > :now")
    List<Booking> findActiveBookingsForPuppy(@Param("puppyId") Long puppyId,
            @Param("now") LocalDateTime now);

    // Find bookings by customer email
    List<Booking> findByCustomerEmailOrderByCreatedAtDesc(String customerEmail);

    // Find bookings by status
    List<Booking> findByStatusOrderByCreatedAtDesc(String status);

    // Find expired bookings that need to be auto-cancelled
    @Query("SELECT b FROM Booking b WHERE b.status = 'PENDING' " +
            "AND b.expiresAt < :now")
    List<Booking> findExpiredBookings(@Param("now") LocalDateTime now);

    // Find booking by payment ID
    Optional<Booking> findByPaymentId(String paymentId);

    // Check if customer has existing booking for puppy
    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.puppyId = :puppyId " +
            "AND b.customerEmail = :email " +
            "AND b.status IN ('PENDING', 'CONFIRMED')")
    boolean hasActiveBooking(@Param("puppyId") Long puppyId, @Param("email") String email);
}
