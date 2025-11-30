package com.mullaifarm.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Booking entity for puppy reservations
 */
@Entity
@Table(name = "bookings", indexes = {
        @Index(name = "idx_bookings_puppy_id", columnList = "puppy_id"),
        @Index(name = "idx_bookings_status", columnList = "status"),
        @Index(name = "idx_bookings_customer_email", columnList = "customer_email")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "puppy_id", nullable = false)
    private Long puppyId;

    @NotBlank(message = "Customer name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(name = "customer_name", nullable = false, length = 100)
    private String customerName;

    @NotBlank(message = "Customer email is required")
    @Email(message = "Invalid email format")
    @Column(name = "customer_email", nullable = false, length = 100)
    private String customerEmail;

    @NotBlank(message = "Customer phone is required")
    @Column(name = "customer_phone", nullable = false, length = 20)
    private String customerPhone;

    @NotNull(message = "Booking amount is required")
    @Min(value = 0, message = "Booking amount must be positive")
    @Column(name = "booking_amount", nullable = false)
    private Double bookingAmount;

    @Column(name = "status", nullable = false, length = 20)
    private String status; // PENDING, CONFIRMED, CANCELLED, EXPIRED

    @Column(name = "payment_id", length = 100)
    private String paymentId; // Razorpay payment ID

    @Column(name = "payment_status", length = 20)
    private String paymentStatus; // PENDING, PAID, REFUNDED

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt; // 24-hour expiration

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancellation_reason", length = 500)
    private String cancellationReason;

    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = "PENDING";
        }
        if (paymentStatus == null) {
            paymentStatus = "PENDING";
        }
        if (expiresAt == null) {
            // Default 24-hour expiration
            expiresAt = LocalDateTime.now().plusHours(24);
        }
    }
}
