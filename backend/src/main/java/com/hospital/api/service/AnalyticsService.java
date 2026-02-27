package com.hospital.api.service;

import com.hospital.api.dto.admin.AnalyticsDashboardDTO;
import com.hospital.api.dto.admin.DepartmentStatsDTO;
import com.hospital.api.entity.Department;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.LabOrderStatus;
import com.hospital.api.enums.PaymentStatus;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final LabTechnicianRepository labTechnicianRepository;
    private final AdminRepository adminRepository;
    private final LabOrderRepository labOrderRepository;
    private final PaymentRepository paymentRepository;

    @Transactional(readOnly = true)
    public AnalyticsDashboardDTO getDashboardAnalytics() {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate monthStart = today.withDayOfMonth(1);
        
        Instant todayStart = today.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant todayEnd = today.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant weekStartInstant = weekStart.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant monthStartInstant = monthStart.atStartOfDay(ZoneId.systemDefault()).toInstant();

        // Patient Statistics
        Long totalPatients = patientRepository.count();
        Long newPatientsToday = patientRepository.countByCreatedAtBetween(todayStart, todayEnd);
        Long newPatientsThisWeek = patientRepository.countByCreatedAtBetween(weekStartInstant, todayEnd);
        Long newPatientsThisMonth = patientRepository.countByCreatedAtBetween(monthStartInstant, todayEnd);

        // Appointment Statistics
        Long totalAppointmentsToday = appointmentRepository.countByDate(today);
        Long completedAppointmentsToday = appointmentRepository.countByDateAndStatus(today, AppointmentStatus.COMPLETED);
        Long cancelledAppointmentsToday = appointmentRepository.countByDateAndStatus(today, AppointmentStatus.CANCELLED);
        Long noShowAppointmentsToday = appointmentRepository.countByDateAndStatus(today, AppointmentStatus.NO_SHOW);
        Long pendingAppointmentsToday = totalAppointmentsToday - completedAppointmentsToday - cancelledAppointmentsToday - noShowAppointmentsToday;

        // Doctor Statistics
        Long totalDoctors = doctorRepository.countActive();
        Long activeDoctors = doctorRepository.countAvailable();
        Long doctorsOnLeave = totalDoctors - activeDoctors;

        // Staff Statistics
        Long totalLabTechnicians = labTechnicianRepository.countActive();
        Long totalAdminStaff = adminRepository.countActive();

        // Lab Statistics
        Long totalLabOrdersToday = labOrderRepository.countByDateRange(todayStart, todayEnd);
        Long completedLabOrdersToday = labOrderRepository.countByStatusAndDateRange(LabOrderStatus.COMPLETED, todayStart, todayEnd);
        Long pendingLabOrders = labOrderRepository.countPending();

        // Revenue Statistics
        BigDecimal revenueToday = paymentRepository.sumCompletedPaymentsBetween(todayStart, todayEnd);
        BigDecimal revenueThisWeek = paymentRepository.sumCompletedPaymentsBetween(weekStartInstant, todayEnd);
        BigDecimal revenueThisMonth = paymentRepository.sumCompletedPaymentsBetween(monthStartInstant, todayEnd);

        // Department Stats
        List<DepartmentStatsDTO> departmentStats = getDepartmentStats(today, monthStart);

        // Appointment Trend (last 7 days)
        Map<String, Long> appointmentTrend = getAppointmentTrend(today);

        // Revenue Trend (last 7 days)
        Map<String, BigDecimal> revenueTrend = getRevenueTrend(today);

        return AnalyticsDashboardDTO.builder()
                .totalPatients(totalPatients)
                .newPatientsToday(newPatientsToday != null ? newPatientsToday : 0L)
                .newPatientsThisWeek(newPatientsThisWeek != null ? newPatientsThisWeek : 0L)
                .newPatientsThisMonth(newPatientsThisMonth != null ? newPatientsThisMonth : 0L)
                .totalAppointmentsToday(totalAppointmentsToday != null ? totalAppointmentsToday : 0L)
                .completedAppointmentsToday(completedAppointmentsToday != null ? completedAppointmentsToday : 0L)
                .cancelledAppointmentsToday(cancelledAppointmentsToday != null ? cancelledAppointmentsToday : 0L)
                .noShowAppointmentsToday(noShowAppointmentsToday != null ? noShowAppointmentsToday : 0L)
                .pendingAppointmentsToday(pendingAppointmentsToday != null ? pendingAppointmentsToday : 0L)
                .totalDoctors(totalDoctors != null ? totalDoctors : 0L)
                .activeDoctors(activeDoctors != null ? activeDoctors : 0L)
                .doctorsOnLeave(doctorsOnLeave != null ? doctorsOnLeave : 0L)
                .totalLabTechnicians(totalLabTechnicians != null ? totalLabTechnicians : 0L)
                .totalAdminStaff(totalAdminStaff != null ? totalAdminStaff : 0L)
                .totalLabOrdersToday(totalLabOrdersToday != null ? totalLabOrdersToday : 0L)
                .completedLabOrdersToday(completedLabOrdersToday != null ? completedLabOrdersToday : 0L)
                .pendingLabOrders(pendingLabOrders != null ? pendingLabOrders : 0L)
                .revenueToday(revenueToday != null ? revenueToday : BigDecimal.ZERO)
                .revenueThisWeek(revenueThisWeek != null ? revenueThisWeek : BigDecimal.ZERO)
                .revenueThisMonth(revenueThisMonth != null ? revenueThisMonth : BigDecimal.ZERO)
                .departmentStats(departmentStats)
                .appointmentTrend(appointmentTrend)
                .revenueTrend(revenueTrend)
                .build();
    }

    private List<DepartmentStatsDTO> getDepartmentStats(LocalDate today, LocalDate monthStart) {
        List<Department> departments = departmentRepository.findAllActive();
        List<DepartmentStatsDTO> stats = new ArrayList<>();

        for (Department dept : departments) {
            Long doctorCount = doctorRepository.countByDepartmentId(dept.getId());
            Long appointmentsToday = appointmentRepository.countByDepartmentAndDate(dept.getId(), today);
            Long appointmentsThisMonth = appointmentRepository.countByDepartmentAndDateRange(
                    dept.getId(), monthStart, today.plusDays(1));
            
            Instant monthStartInstant = monthStart.atStartOfDay(ZoneId.systemDefault()).toInstant();
            Instant todayEnd = today.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
            BigDecimal revenueThisMonth = paymentRepository.sumByDepartmentAndDateRange(
                    dept.getId(), monthStartInstant, todayEnd);

            stats.add(DepartmentStatsDTO.builder()
                    .departmentId(dept.getId())
                    .departmentName(dept.getName())
                    .doctorCount(doctorCount != null ? doctorCount : 0L)
                    .appointmentsToday(appointmentsToday != null ? appointmentsToday : 0L)
                    .totalAppointmentsThisMonth(appointmentsThisMonth != null ? appointmentsThisMonth : 0L)
                    .revenueThisMonth(revenueThisMonth != null ? revenueThisMonth : BigDecimal.ZERO)
                    .build());
        }

        return stats;
    }

    private Map<String, Long> getAppointmentTrend(LocalDate today) {
        Map<String, Long> trend = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd");

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Long count = appointmentRepository.countByDate(date);
            trend.put(date.format(formatter), count != null ? count : 0L);
        }

        return trend;
    }

    private Map<String, BigDecimal> getRevenueTrend(LocalDate today) {
        Map<String, BigDecimal> trend = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd");

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Instant start = date.atStartOfDay(ZoneId.systemDefault()).toInstant();
            Instant end = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
            BigDecimal revenue = paymentRepository.sumCompletedPaymentsBetween(start, end);
            trend.put(date.format(formatter), revenue != null ? revenue : BigDecimal.ZERO);
        }

        return trend;
    }
}
