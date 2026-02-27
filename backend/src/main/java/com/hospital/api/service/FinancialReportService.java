package com.hospital.api.service;

import com.hospital.api.dto.admin.DepartmentRevenueDTO;
import com.hospital.api.dto.admin.DoctorRevenueDTO;
import com.hospital.api.dto.admin.FinancialReportDTO;
import com.hospital.api.entity.Department;
import com.hospital.api.entity.Doctor;
import com.hospital.api.enums.PaymentMethod;
import com.hospital.api.enums.PaymentStatus;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialReportService {

    private final PaymentRepository paymentRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabOrderRepository labOrderRepository;

    @Transactional(readOnly = true)
    public FinancialReportDTO getFinancialReport(LocalDate startDate, LocalDate endDate) {
        Instant startInstant = startDate.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant endInstant = endDate.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();

        // Total Revenue
        BigDecimal totalRevenue = paymentRepository.sumCompletedPaymentsBetween(startInstant, endInstant);
        
        // Revenue by source
        BigDecimal consultationRevenue = paymentRepository.sumConsultationRevenueByDateRange(startInstant, endInstant);
        BigDecimal labTestRevenue = paymentRepository.sumLabRevenueByDateRange(startInstant, endInstant);
        BigDecimal treatmentPlanRevenue = BigDecimal.ZERO; // Can be calculated if treatment payments are tracked separately

        // Payment method breakdown
        BigDecimal cashPayments = paymentRepository.sumByPaymentMethodAndDateRange(PaymentMethod.CASH, startInstant, endInstant);
        BigDecimal cardPayments = paymentRepository.sumByPaymentMethodAndDateRange(PaymentMethod.CARD, startInstant, endInstant);
        BigDecimal upiPayments = paymentRepository.sumByPaymentMethodAndDateRange(PaymentMethod.UPI, startInstant, endInstant);
        BigDecimal netBankingPayments = paymentRepository.sumByPaymentMethodAndDateRange(PaymentMethod.NET_BANKING, startInstant, endInstant);
        BigDecimal walletPayments = paymentRepository.sumByPaymentMethodAndDateRange(PaymentMethod.WALLET, startInstant, endInstant);

        // Status breakdown
        BigDecimal completedPayments = paymentRepository.sumByStatusAndDateRange(PaymentStatus.COMPLETED, startInstant, endInstant);
        BigDecimal pendingPayments = paymentRepository.sumByStatusAndDateRange(PaymentStatus.PENDING, startInstant, endInstant);
        BigDecimal refundedPayments = paymentRepository.sumByStatusAndDateRange(PaymentStatus.REFUNDED, startInstant, endInstant);

        // Transaction counts
        Long completedTransactions = paymentRepository.countByStatusAndDateRange(PaymentStatus.COMPLETED, startInstant, endInstant);
        Long pendingTransactions = paymentRepository.countByStatusAndDateRange(PaymentStatus.PENDING, startInstant, endInstant);
        Long refundedTransactions = paymentRepository.countByStatusAndDateRange(PaymentStatus.REFUNDED, startInstant, endInstant);
        Long totalTransactions = (completedTransactions != null ? completedTransactions : 0L) +
                                 (pendingTransactions != null ? pendingTransactions : 0L) +
                                 (refundedTransactions != null ? refundedTransactions : 0L);

        // Department-wise revenue
        List<DepartmentRevenueDTO> departmentRevenue = getDepartmentRevenue(startInstant, endInstant, startDate, endDate);

        // Doctor-wise revenue
        List<DoctorRevenueDTO> doctorRevenue = getDoctorRevenue(startInstant, endInstant, startDate, endDate);

        // Daily revenue breakdown
        Map<String, BigDecimal> dailyRevenue = getDailyRevenue(startDate, endDate);

        return FinancialReportDTO.builder()
                .startDate(startDate)
                .endDate(endDate)
                .totalRevenue(totalRevenue != null ? totalRevenue : BigDecimal.ZERO)
                .consultationRevenue(consultationRevenue != null ? consultationRevenue : BigDecimal.ZERO)
                .labTestRevenue(labTestRevenue != null ? labTestRevenue : BigDecimal.ZERO)
                .treatmentPlanRevenue(treatmentPlanRevenue)
                .cashPayments(cashPayments != null ? cashPayments : BigDecimal.ZERO)
                .cardPayments(cardPayments != null ? cardPayments : BigDecimal.ZERO)
                .upiPayments(upiPayments != null ? upiPayments : BigDecimal.ZERO)
                .netBankingPayments(netBankingPayments != null ? netBankingPayments : BigDecimal.ZERO)
                .walletPayments(walletPayments != null ? walletPayments : BigDecimal.ZERO)
                .completedPayments(completedPayments != null ? completedPayments : BigDecimal.ZERO)
                .pendingPayments(pendingPayments != null ? pendingPayments : BigDecimal.ZERO)
                .refundedPayments(refundedPayments != null ? refundedPayments : BigDecimal.ZERO)
                .totalTransactions(totalTransactions)
                .completedTransactions(completedTransactions != null ? completedTransactions : 0L)
                .pendingTransactions(pendingTransactions != null ? pendingTransactions : 0L)
                .refundedTransactions(refundedTransactions != null ? refundedTransactions : 0L)
                .departmentRevenue(departmentRevenue)
                .doctorRevenue(doctorRevenue)
                .dailyRevenue(dailyRevenue)
                .build();
    }

    private List<DepartmentRevenueDTO> getDepartmentRevenue(Instant startInstant, Instant endInstant, LocalDate startDate, LocalDate endDate) {
        List<Department> departments = departmentRepository.findAllActive();
        List<DepartmentRevenueDTO> result = new ArrayList<>();

        for (Department dept : departments) {
            BigDecimal revenue = paymentRepository.sumByDepartmentAndDateRange(dept.getId(), startInstant, endInstant);
            Long appointments = appointmentRepository.countByDepartmentAndDateRange(dept.getId(), startDate, endDate.plusDays(1));
            
            result.add(DepartmentRevenueDTO.builder()
                    .departmentId(dept.getId())
                    .departmentName(dept.getName())
                    .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .totalAppointments(appointments != null ? appointments : 0L)
                    .totalLabOrders(0L) // Can be extended if needed
                    .build());
        }

        return result;
    }

    private List<DoctorRevenueDTO> getDoctorRevenue(Instant startInstant, Instant endInstant, LocalDate startDate, LocalDate endDate) {
        List<Doctor> doctors = doctorRepository.findAllAvailable();
        List<DoctorRevenueDTO> result = new ArrayList<>();

        for (Doctor doctor : doctors) {
            // For now, we'll calculate based on appointments
            Long totalAppointments = appointmentRepository.countByDoctorAndDateRange(doctor.getId(), startDate, endDate);
            Long completedAppointments = appointmentRepository.countCompletedByDoctorAndDateRange(doctor.getId(), startDate, endDate);
            
            // Revenue calculation (consultation fee * completed appointments)
            BigDecimal revenue = doctor.getConsultationFee()
                    .multiply(BigDecimal.valueOf(completedAppointments != null ? completedAppointments : 0));

            result.add(DoctorRevenueDTO.builder()
                    .doctorId(doctor.getId())
                    .doctorName(doctor.getFullName())
                    .departmentName(doctor.getDepartment() != null ? doctor.getDepartment().getName() : "N/A")
                    .totalRevenue(revenue)
                    .totalAppointments(totalAppointments != null ? totalAppointments : 0L)
                    .completedAppointments(completedAppointments != null ? completedAppointments : 0L)
                    .build());
        }

        return result;
    }

    private Map<String, BigDecimal> getDailyRevenue(LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> dailyRevenue = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/dd");

        LocalDate currentDate = startDate;
        while (!currentDate.isAfter(endDate)) {
            Instant dayStart = currentDate.atStartOfDay(ZoneId.systemDefault()).toInstant();
            Instant dayEnd = currentDate.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
            BigDecimal revenue = paymentRepository.sumCompletedPaymentsBetween(dayStart, dayEnd);
            dailyRevenue.put(currentDate.format(formatter), revenue != null ? revenue : BigDecimal.ZERO);
            currentDate = currentDate.plusDays(1);
        }

        return dailyRevenue;
    }
}
