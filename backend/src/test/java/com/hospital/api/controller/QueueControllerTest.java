package com.hospital.api.controller;

import com.hospital.api.dto.queue.QueueEntryDTO;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.PatientService;
import com.hospital.api.service.QueueService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;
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

@WebMvcTest(controllers = QueueController.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class QueueControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockBean
    private QueueService queueService;

    @MockBean
    private DoctorService doctorService;

    @MockBean
    private PatientService patientService;

    @MockBean
    private com.hospital.api.security.JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.hospital.api.security.CustomUserDetailsService customUserDetailsService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("GET /queue/doctor/{doctorId} returns 200 and queue list")
    @WithMockUser(roles = "DOCTOR")
    void getDoctorQueue_returns200() throws Exception {
        UUID doctorId = UUID.randomUUID();
        QueueEntryDTO entry = QueueEntryDTO.builder()
                .id(UUID.randomUUID())
                .doctorId(doctorId)
                .queueDate(LocalDate.now())
                .status(QueueStatus.WAITING)
                .queueNumber(1)
                .build();
        when(queueService.getDoctorQueue(eq(doctorId), any(LocalDate.class))).thenReturn(List.of(entry));

        mockMvc.perform(get("/queue/doctor/{doctorId}", doctorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].status").value("WAITING"));

        verify(queueService).getDoctorQueue(eq(doctorId), any(LocalDate.class));
    }

    @Test
    @DisplayName("GET /queue/doctor/{doctorId}/waiting returns 200")
    @WithMockUser(roles = "DOCTOR")
    void getDoctorWaitingQueue_returns200() throws Exception {
        UUID doctorId = UUID.randomUUID();
        when(queueService.getDoctorWaitingQueue(doctorId)).thenReturn(List.of());

        mockMvc.perform(get("/queue/doctor/{doctorId}/waiting", doctorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(queueService).getDoctorWaitingQueue(doctorId);
    }

    @Test
    @DisplayName("GET /queue/doctor/{doctorId}/waiting-count returns 200")
    void getWaitingCount_returns200() throws Exception {
        UUID doctorId = UUID.randomUUID();
        when(queueService.getWaitingCount(doctorId)).thenReturn(5L);

        mockMvc.perform(get("/queue/doctor/{doctorId}/waiting-count", doctorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").value(5));

        verify(queueService).getWaitingCount(doctorId);
    }

    @Test
    @DisplayName("POST /queue/{queueId}/start-consultation returns 200")
    @WithMockUser(roles = "DOCTOR")
    void startConsultation_returns200() throws Exception {
        UUID queueId = UUID.randomUUID();
        QueueEntryDTO entry = QueueEntryDTO.builder()
                .id(queueId)
                .status(QueueStatus.IN_CONSULTATION)
                .build();
        when(queueService.startConsultation(queueId)).thenReturn(entry);

        mockMvc.perform(post("/queue/{queueId}/start-consultation", queueId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("IN_CONSULTATION"));

        verify(queueService).startConsultation(queueId);
    }

    @Test
    @DisplayName("POST /queue/{queueId}/complete returns 200")
    @WithMockUser(roles = "DOCTOR")
    void completeConsultation_returns200() throws Exception {
        UUID queueId = UUID.randomUUID();
        QueueEntryDTO entry = QueueEntryDTO.builder().id(queueId).status(QueueStatus.COMPLETED).build();
        when(queueService.completeConsultation(eq(queueId), any())).thenReturn(entry);

        mockMvc.perform(post("/queue/{queueId}/complete", queueId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(queueService).completeConsultation(eq(queueId), any());
    }
}
