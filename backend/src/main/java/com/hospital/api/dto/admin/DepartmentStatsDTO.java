package com.hospital.api.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentStatsDTO {
    private UUID departmentId;
    private String departmentName;
    private Long doctorCount;
    private Long appointmentsToday;
    private Long totalAppointmentsThisMonth;
    private BigDecimal revenueThisMonth;
}
