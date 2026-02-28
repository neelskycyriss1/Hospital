package com.hospital.api.dto.kiosk;

import com.hospital.api.dto.appointment.AppointmentDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KioskAutoCheckInResponse {

    private boolean hasScheduledAppointments;
    private int checkedInCount;
    private List<AppointmentDTO> checkedInAppointments;

    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private boolean isExistingPatient;
    private String message;
}
