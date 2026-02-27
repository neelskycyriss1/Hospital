package com.hospital.api.dto.admin;

import lombok.*;
import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentRevenueDTO {
    private UUID departmentId;
    private String departmentName;
    private BigDecimal totalRevenue;
    private Long totalAppointments;
    private Long totalLabOrders;
}
