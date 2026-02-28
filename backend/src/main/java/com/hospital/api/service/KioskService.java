package com.hospital.api.service;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.kiosk.KioskAutoCheckInRequest;
import com.hospital.api.dto.kiosk.KioskAutoCheckInResponse;
import com.hospital.api.dto.kiosk.KioskCheckInRequest;
import com.hospital.api.dto.walkin.WalkInResponse;
import com.hospital.api.entity.Appointment;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.User;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class KioskService {

    private final IOtpService otpService;
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentService appointmentService;
    private final WalkInService walkInService;

    /**
     * Auto check-in: verifies phone OTP, finds today's SCHEDULED appointments,
     * checks them all in. Returns patient info + checked-in appointments.
     */
    @Transactional
    public KioskAutoCheckInResponse autoCheckIn(KioskAutoCheckInRequest request) {
        String phone = request.getPhoneNumber().replaceAll("[^0-9]", "");

        if (!otpService.validateVerificationToken(request.getVerificationToken(), phone)) {
            throw new BadRequestException("Invalid or expired verification. Please verify your phone again.");
        }

        List<User> users = userRepository.findAllByPhone(phone);
        if (users.isEmpty()) {
            return KioskAutoCheckInResponse.builder()
                    .hasScheduledAppointments(false)
                    .checkedInCount(0)
                    .checkedInAppointments(List.of())
                    .isExistingPatient(false)
                    .message("No account found. Please register to continue.")
                    .build();
        }

        List<AppointmentDTO> checkedIn = new ArrayList<>();
        Patient firstPatient = null;

        for (User user : users) {
            var patientOpt = patientRepository.findByUserId(user.getId());
            if (patientOpt.isEmpty()) continue;
            Patient patient = patientOpt.get();
            if (firstPatient == null) firstPatient = patient;

            List<Appointment> todayAppointments = appointmentRepository
                    .findByPatientIdAndDate(patient.getId(), LocalDate.now());

            for (Appointment apt : todayAppointments) {
                if (apt.getStatus() == AppointmentStatus.SCHEDULED) {
                    try {
                        AppointmentDTO dto = appointmentService.checkIn(apt.getId());
                        checkedIn.add(dto);
                        log.info("Kiosk auto-check-in: appointment {} for patient {}",
                                apt.getId(), patient.getId());
                    } catch (Exception e) {
                        log.warn("Kiosk auto-check-in failed for appointment {}: {}",
                                apt.getId(), e.getMessage());
                    }
                }
            }
        }

        if (!checkedIn.isEmpty()) {
            return KioskAutoCheckInResponse.builder()
                    .hasScheduledAppointments(true)
                    .checkedInCount(checkedIn.size())
                    .checkedInAppointments(checkedIn)
                    .patientId(firstPatient.getId())
                    .patientName(firstPatient.getFullName())
                    .patientMrn(firstPatient.getMedicalRecordNumber())
                    .isExistingPatient(true)
                    .message(String.format("Successfully checked in for %d appointment(s)!", checkedIn.size()))
                    .build();
        }

        return KioskAutoCheckInResponse.builder()
                .hasScheduledAppointments(false)
                .checkedInCount(0)
                .checkedInAppointments(List.of())
                .patientId(firstPatient != null ? firstPatient.getId() : null)
                .patientName(firstPatient != null ? firstPatient.getFullName() : null)
                .patientMrn(firstPatient != null ? firstPatient.getMedicalRecordNumber() : null)
                .isExistingPatient(true)
                .message("No scheduled appointments for today. You can register as a walk-in.")
                .build();
    }

    /**
     * Kiosk walk-in: for authenticated patients at the kiosk who don't have
     * a scheduled appointment. Delegates to WalkInService but preserves
     * the authenticated patient context.
     */
    @Transactional
    public WalkInResponse kioskWalkIn(UUID patientId, KioskCheckInRequest request) {
        var walkInReq = new com.hospital.api.dto.walkin.WalkInRequest();
        walkInReq.setPatientId(patientId);
        walkInReq.setDepartmentId(request.getDepartmentId());
        walkInReq.setChiefComplaintId(request.getChiefComplaintId());
        walkInReq.setPreferredDoctorId(request.getPreferredDoctorId());
        walkInReq.setReasonForVisit(request.getReasonForVisit());
        walkInReq.setPriority(0);
        return walkInService.checkInExistingPatient(walkInReq);
    }
}
