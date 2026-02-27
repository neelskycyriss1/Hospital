package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payment_reminders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentReminder extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @Column(name = "invoice_id")
    private UUID invoiceId;

    @Column(name = "reminder_type", nullable = false, length = 30)
    @Builder.Default
    private String reminderType = "ARREARS";

    @Column(name = "message", columnDefinition = "TEXT")
    private String message;

    @Column(name = "sent_via", length = 20)
    @Builder.Default
    private String sentVia = "SYSTEM";

    @Column(name = "sent_at")
    @Builder.Default
    private Instant sentAt = Instant.now();
}
