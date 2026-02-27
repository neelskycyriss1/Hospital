package com.hospital.api.entity;

import com.hospital.api.enums.PharmacyOrderStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "pharmacy_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PharmacyOrder extends BaseEntity {

    @Column(name = "order_number", nullable = false, unique = true, length = 50)
    private String orderNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "pharmacy_order_status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default
    private PharmacyOrderStatus status = PharmacyOrderStatus.PENDING;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "total_amount", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(name = "dispensed_by")
    private UUID dispensedBy;

    @Column(name = "dispensed_at")
    private Instant dispensedAt;

    @OneToMany(mappedBy = "pharmacyOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PharmacyOrderItem> items = new ArrayList<>();

    public void addItem(PharmacyOrderItem item) {
        items.add(item);
        item.setPharmacyOrder(this);
    }

    public void removeItem(PharmacyOrderItem item) {
        items.remove(item);
        item.setPharmacyOrder(null);
    }
}
