package com.hospital.api.controller;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.service.AppointmentService;
import com.hospital.api.service.CaseCompletionService;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.PatientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Pageable;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AppointmentController.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class AppointmentControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockBean
    private AppointmentService appointmentService;

    @MockBean
    private PatientService patientService;

    @MockBean
    private DoctorService doctorService;

    @MockBean
    private CaseCompletionService caseCompletionService;

    @MockBean
    private com.hospital.api.security.JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.hospital.api.security.CustomUserDetailsService customUserDetailsService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("GET /appointments/{id} returns 200 and appointment")
    void getAppointmentById_returns200() throws Exception {
        UUID id = UUID.randomUUID();
        AppointmentDTO dto = AppointmentDTO.builder()
                .id(id)
                .patientId(UUID.randomUUID())
                .doctorId(UUID.randomUUID())
                .appointmentDate(LocalDate.now())
                .startTime(LocalTime.NOON)
                .status(AppointmentStatus.SCHEDULED)
                .build();
        when(appointmentService.getAppointmentById(id)).thenReturn(dto);

        mockMvc.perform(get("/appointments/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(id.toString()))
                .andExpect(jsonPath("$.data.status").value("SCHEDULED"));

        verify(appointmentService).getAppointmentById(id);
    }

    @Test
    @DisplayName("GET /appointments/doctor/{doctorId} returns 200 and page")
    @WithMockUser(roles = "DOCTOR")
    void getDoctorAppointments_returns200() throws Exception {
        UUID doctorId = UUID.randomUUID();
        PageResponse<AppointmentDTO> page = PageResponse.<AppointmentDTO>builder()
                .content(List.of())
                .page(0)
                .size(20)
                .totalElements(0)
                .totalPages(0)
                .first(true)
                .last(true)
                .build();
        when(appointmentService.getDoctorAppointments(eq(doctorId), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/appointments/doctor/{doctorId}", doctorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());

        verify(appointmentService).getDoctorAppointments(eq(doctorId), any(Pageable.class));
    }

    @Test
    @DisplayName("POST /appointments/{id}/check-in returns 200")
    @WithMockUser(roles = "PATIENT")
    void checkIn_returns200() throws Exception {
        UUID id = UUID.randomUUID();
        AppointmentDTO dto = AppointmentDTO.builder().id(id).status(AppointmentStatus.CHECKED_IN).build();
        when(appointmentService.checkIn(id)).thenReturn(dto);

        mockMvc.perform(post("/appointments/{id}/check-in", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(appointmentService).checkIn(id);
    }

    @Test
    @DisplayName("POST /appointments/{id}/start-consultation returns 200")
    @WithMockUser(roles = "DOCTOR")
    void startConsultation_returns200() throws Exception {
        UUID id = UUID.randomUUID();
        AppointmentDTO dto = AppointmentDTO.builder().id(id).status(AppointmentStatus.IN_PROGRESS).build();
        when(appointmentService.startConsultation(id)).thenReturn(dto);

        mockMvc.perform(post("/appointments/{id}/start-consultation", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(appointmentService).startConsultation(id);
    }

    @Test
    @DisplayName("GET /appointments/admin/upcoming returns 200")
    @WithMockUser(roles = "ADMIN")
    void getAdminUpcoming_returns200() throws Exception {
        when(appointmentService.getUpcomingAppointmentsForAdmin(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of());

        mockMvc.perform(get("/appointments/admin/upcoming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());

        verify(appointmentService).getUpcomingAppointmentsForAdmin(any(LocalDate.class), any(LocalDate.class));
    }
}
