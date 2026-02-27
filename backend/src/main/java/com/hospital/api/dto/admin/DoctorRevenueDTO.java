package com.hospital.api.dto.admin;

import lombok.*;
import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoctorRevenueDTO {
    private UUID doctorId;
    private String doctorName;
    private String departmentName;
    private BigDecimal totalRevenue;
    private Long totalAppointments;
    private Long completedAppointments;
}
