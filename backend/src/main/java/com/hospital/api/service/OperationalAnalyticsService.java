package com.hospital.api.service;

import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class OperationalAnalyticsService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final PaymentRepository paymentRepository;
    private final HospitalQueueRepository queueRepository;
    private final LabOrderRepository labOrderRepository;
    private final InvoiceRepository invoiceRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        Instant startOfDay = today.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant endOfDay = today.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();

        metrics.put("totalPatients", patientRepository.count());
        metrics.put("todayAppointments", appointmentRepository.countByCreatedAtBetween(startOfDay, endOfDay));
        metrics.put("todayQueueEntries", queueRepository.countByQueueDate(today));
        metrics.put("pendingLabOrders", labOrderRepository.countPendingOrders());
        metrics.put("todayRevenue", safeSum(() -> paymentRepository.sumCompletedAmountBetween(startOfDay, endOfDay)));
        metrics.put("totalOutstandingArrears", safeSum(() -> invoiceRepository.sumOutstandingAmount()));
        metrics.put("averageWaitTimeMinutes", safeDouble(() -> queueRepository.averageWaitTimeByDate(today)));
        metrics.put("date", today.toString());
        return metrics;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAppointmentHealth() {
        Map<String, Object> health = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        Instant weekStart = today.minusDays(7).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant now = Instant.now();

        health.put("appointmentsThisWeek", appointmentRepository.countByCreatedAtBetween(weekStart, now));
        health.put("todayQueue", queueRepository.countByQueueDate(today));
        health.put("pendingLabs", labOrderRepository.countPendingOrders());
        health.put("date", today.toString());
        return health;
    }

    private BigDecimal safeSum(java.util.function.Supplier<BigDecimal> supplier) {
        try {
            BigDecimal val = supplier.get();
            return val != null ? val : BigDecimal.ZERO;
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private Double safeDouble(java.util.function.Supplier<Double> supplier) {
        try {
            Double val = supplier.get();
            return val != null ? val : 0.0;
        } catch (Exception e) {
            return 0.0;
        }
    }
}
