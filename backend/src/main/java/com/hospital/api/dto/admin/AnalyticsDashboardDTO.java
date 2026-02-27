package com.hospital.api.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDashboardDTO {
    // Patient Statistics
    private Long totalPatients;
    private Long newPatientsToday;
    private Long newPatientsThisWeek;
    private Long newPatientsThisMonth;
    
    // Appointment Statistics
    private Long totalAppointmentsToday;
    private Long completedAppointmentsToday;
    private Long cancelledAppointmentsToday;
    private Long noShowAppointmentsToday;
    private Long pendingAppointmentsToday;
    
    // Doctor Statistics
    private Long totalDoctors;
    private Long activeDoctors;
    private Long doctorsOnLeave;
    
    // Staff Statistics
    private Long totalLabTechnicians;
    private Long totalAdminStaff;
    
    // Lab Statistics
    private Long totalLabOrdersToday;
    private Long completedLabOrdersToday;
    private Long pendingLabOrders;
    
    // Revenue Statistics (Today)
    private BigDecimal revenueToday;
    private BigDecimal revenueThisWeek;
    private BigDecimal revenueThisMonth;
    
    // Department-wise appointment counts
    private List<DepartmentStatsDTO> departmentStats;
    
    // Appointment trends (last 7 days)
    private Map<String, Long> appointmentTrend;
    
    // Revenue trends (last 7 days)
    private Map<String, BigDecimal> revenueTrend;
}
