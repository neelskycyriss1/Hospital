package com.hospital.api.dto.admin;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialReportDTO {
    private LocalDate startDate;
    private LocalDate endDate;
    
    // Summary
    private BigDecimal totalRevenue;
    private BigDecimal consultationRevenue;
    private BigDecimal labTestRevenue;
    private BigDecimal treatmentPlanRevenue;
    
    // Payment Method Breakdown
    private BigDecimal cashPayments;
    private BigDecimal cardPayments;
    private BigDecimal upiPayments;
    private BigDecimal netBankingPayments;
    private BigDecimal walletPayments;
    
    // Status Breakdown
    private BigDecimal completedPayments;
    private BigDecimal pendingPayments;
    private BigDecimal refundedPayments;
    
    // Counts
    private Long totalTransactions;
    private Long completedTransactions;
    private Long pendingTransactions;
    private Long refundedTransactions;
    
    // Department-wise revenue
    private List<DepartmentRevenueDTO> departmentRevenue;
    
    // Doctor-wise revenue
    private List<DoctorRevenueDTO> doctorRevenue;
    
    // Daily breakdown
    private Map<String, BigDecimal> dailyRevenue;
}
