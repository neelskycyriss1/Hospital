package com.hospital.api.entity;

import com.hospital.api.enums.LabOrderStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lab_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LabOrder extends BaseEntity {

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
    @Column(name = "status",length = 30, nullable = false, columnDefinition = "lab_order_status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default
    private LabOrderStatus status = LabOrderStatus.ORDERED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_lab_tech_id")
    private LabTechnician assignedLabTech;

    @Column(name = "completed_at")
    private Instant completedAt;  // REMOVED DUPLICATE - only keep this one
    
    @Column(name = "priority")
    @Builder.Default
    private Integer priority = 0;

    @Column(name = "clinical_notes", columnDefinition = "TEXT")
    private String clinicalNotes;

    @Column(name = "ordered_at")
    @Builder.Default
    private Instant orderedAt = Instant.now();

    @Column(name = "sample_collected_at")
    private Instant sampleCollectedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sample_collected_by")
    private LabTechnician sampleCollectedBy;

    @OneToMany(mappedBy = "labOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<LabOrderItem> items = new ArrayList<>();

    @Column(name = "report_url", length = 500)
    private String reportUrl;

    @Column(name = "report_notes", columnDefinition = "TEXT")
    private String reportNotes;

    @Column(name = "report_ready_at")
    private Instant reportReadyAt;

    @Column(name = "reviewed_by_doctor")
    @Builder.Default
    private Boolean reviewedByDoctor = false;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @OneToMany(mappedBy = "labOrder", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Payment> payments = new ArrayList<>();

    public void addItem(LabOrderItem item) {
        items.add(item);
        item.setLabOrder(this);
    }

    public void removeItem(LabOrderItem item) {
        items.remove(item);
        item.setLabOrder(null);
    }
}