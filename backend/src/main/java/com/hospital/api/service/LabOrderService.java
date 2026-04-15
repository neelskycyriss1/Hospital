package com.hospital.api.service;

import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.lab.*;
import com.hospital.api.entity.*;
import com.hospital.api.enums.LabOrderStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import com.hospital.api.dto.lab.LabQueueItemDTO;
import org.springframework.web.multipart.MultipartFile;
import com.hospital.api.repository.PatientAttachmentRepository;  // CHANGE THIS
import com.hospital.api.repository.HospitalQueueRepository;
import com.hospital.api.enums.QueueStatus;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;


@Service
@RequiredArgsConstructor
@Slf4j
public class LabOrderService {

    private final LabOrderRepository labOrderRepository;
    private final LabOrderItemRepository labOrderItemRepository;
    private final LabResultRepository labResultRepository;
    private final LabTestTypeRepository labTestTypeRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabTechnicianRepository labTechnicianRepository;
    private final NotificationService notificationService;
    private final PatientAttachmentRepository patientAttachmentRepository;  // CHANGE THIS
    private final HospitalQueueRepository queueRepository;
    private final String uploadDir = "uploads/lab-reports";

    @Transactional
    public LabOrderDTO createLabOrder(UUID doctorId, CreateLabOrderRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        LabOrder labOrder = LabOrder.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .clinicalNotes(request.getClinicalNotes())
                .priority(request.getPriority() != null ? request.getPriority() : 0)
                .build();

        labOrder = labOrderRepository.save(labOrder);

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (UUID testTypeId : request.getTestTypeIds()) {
            LabTestType testType = labTestTypeRepository.findById(testTypeId)
                    .orElseThrow(() -> new ResourceNotFoundException("LabTestType", "id", testTypeId));

            LabOrderItem item = LabOrderItem.builder()
                    .labOrder(labOrder)
                    .labTestType(testType)
                    .price(testType.getPrice())
                    .build();

            labOrder.addItem(item);
            totalAmount = totalAmount.add(testType.getPrice());
        }

        labOrder = labOrderRepository.save(labOrder);
        log.info("Lab order {} created by doctor {} for patient {}", 
                labOrder.getOrderNumber(), doctorId, patient.getId());

        // Notify lab technicians
        notificationService.sendLabOrderNotification(labOrder);

        // Update queue status to SENT_TO_LAB
        HospitalQueue queue = resolveQueueForPatientOrAppointment(patient.getId(), appointment != null ? appointment.getId() : null);
        if (queue != null && queue.getStatus() != QueueStatus.COMPLETED) {
            queue.setStatus(QueueStatus.SENT_TO_LAB);
            queueRepository.save(queue);
        }

        return mapToDTO(labOrder, totalAmount);
    }

    @Transactional
    public LabOrderDTO collectSample(UUID labOrderId, UUID technicianId) {
        LabOrder labOrder = labOrderRepository.findById(labOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", labOrderId));

        LabTechnician technician = labTechnicianRepository.findById(technicianId)
                .orElseThrow(() -> new ResourceNotFoundException("LabTechnician", "id", technicianId));

        if (labOrder.getStatus() != LabOrderStatus.ORDERED) {
            throw new BadRequestException("Cannot collect sample for order with status: " + labOrder.getStatus());
        }

        labOrder.setStatus(LabOrderStatus.SAMPLE_COLLECTED);
        labOrder.setSampleCollectedAt(Instant.now());
        labOrder.setSampleCollectedBy(technician);

        for (LabOrderItem item : labOrder.getItems()) {
            item.setStatus(LabOrderStatus.SAMPLE_COLLECTED);
        }

        labOrder = labOrderRepository.save(labOrder);
        log.info("Sample collected for lab order {} by technician {}", labOrderId, technicianId);

        // Update queue status
        HospitalQueue queue = resolveQueueForLabOrder(labOrder);
        if (queue != null && (queue.getStatus() == QueueStatus.SENT_TO_LAB)) {
            queue.setStatus(QueueStatus.LAB_SAMPLE_COLLECTED);
            queueRepository.save(queue);
        }

        return mapToDTO(labOrder, calculateTotalAmount(labOrder));
    }

    @Transactional
    public LabResultDTO submitResult(UUID technicianId, SubmitLabResultRequest request) {
        LabTechnician technician = labTechnicianRepository.findById(technicianId)
                .orElseThrow(() -> new ResourceNotFoundException("LabTechnician", "id", technicianId));

        LabOrderItem item = labOrderItemRepository.findById(request.getLabOrderItemId())
                .orElseThrow(() -> new ResourceNotFoundException("LabOrderItem", "id", request.getLabOrderItemId()));

        if (item.getStatus() == LabOrderStatus.COMPLETED) {
            throw new BadRequestException("Result already submitted for this test");
        }

        LabResult result = LabResult.builder()
                .labOrderItem(item)
                .labTechnician(technician)
                .resultValue(request.getResultValue())
                .resultUnit(request.getResultUnit())
                .referenceRange(request.getReferenceRange())
                .isAbnormal(request.getIsAbnormal() != null ? request.getIsAbnormal() : false)
                .interpretation(request.getInterpretation())
                .fileUrl(request.getFileUrl())
                .fileType(request.getFileType())
                .build();

        result = labResultRepository.save(result);

        item.setStatus(LabOrderStatus.COMPLETED);
        labOrderItemRepository.save(item);

        // Check if all items are completed
        LabOrder labOrder = item.getLabOrder();
        boolean allCompleted = labOrder.getItems().stream()
                .allMatch(i -> i.getStatus() == LabOrderStatus.COMPLETED);

        if (allCompleted) {
            labOrder.setStatus(LabOrderStatus.COMPLETED);
            labOrder.setCompletedAt(Instant.now());
            labOrderRepository.save(labOrder);

            // Notify doctor and patient
            notificationService.sendLabResultsReadyNotification(labOrder.getId());

            // Return patient to doctor's queue
            HospitalQueue queue = resolveQueueForLabOrder(labOrder);
            if (queue != null && (queue.getStatus() == QueueStatus.SENT_TO_LAB
                    || queue.getStatus() == QueueStatus.LAB_SAMPLE_COLLECTED
                    || queue.getStatus() == QueueStatus.LAB_IN_PROGRESS)) {
                queue.setStatus(QueueStatus.LAB_REPORTS_READY);
                queueRepository.save(queue);
            }
        }

        log.info("Result submitted for lab order item {} by technician {}", request.getLabOrderItemId(), technicianId);

        return mapResultToDTO(result);
    }

    @Transactional(readOnly = true)
    public LabOrderDTO getLabOrderById(UUID id) {
        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", id));
        return mapToDTO(labOrder, calculateTotalAmount(labOrder));
    }

    @Transactional(readOnly = true)
    public LabOrderDTO getLabOrderByNumber(String orderNumber) {
        LabOrder labOrder = labOrderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "orderNumber", orderNumber));
        return mapToDTO(labOrder, calculateTotalAmount(labOrder));
    }

    @Transactional(readOnly = true)
    public PageResponse<LabOrderDTO> getPatientLabOrders(UUID patientId, Pageable pageable) {
        Page<LabOrder> page = labOrderRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public PageResponse<LabOrderDTO> getPendingOrders(Pageable pageable) {
        Page<LabOrder> page = labOrderRepository.findPendingOrders(pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public PageResponse<LabOrderDTO> getCompletedOrders(Pageable pageable) {
        Page<LabOrder> page = labOrderRepository.findCompletedOrders(pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public PageResponse<LabOrderDTO> getAllOrders(Pageable pageable) {
        Page<LabOrder> page = labOrderRepository.findAllOrders(pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public java.util.Map<String, Object> getLabStats() {
        java.util.Map<String, Object> stats = new java.util.LinkedHashMap<>();
        stats.put("pendingCount", labOrderRepository.countByStatus(LabOrderStatus.ORDERED));
        stats.put("sampleCollectedCount", labOrderRepository.countByStatus(LabOrderStatus.SAMPLE_COLLECTED));
        stats.put("processingCount", labOrderRepository.countByStatus(LabOrderStatus.IN_PROGRESS));
        stats.put("totalPendingCount", labOrderRepository.countPendingOrders());
        //        java.time.ZoneId zone = java.time.ZoneId.systemDefault();
        java.time.ZoneId zone = java.time.ZoneId.of("Asia/Kolkata");
        java.time.LocalDate today = java.time.LocalDate.now(zone);
        java.time.Instant start = today.atStartOfDay(zone).toInstant();
        java.time.Instant end = today.plusDays(1).atStartOfDay(zone).toInstant();
        stats.put("completedTodayCount", labOrderRepository.countCompletedBetween(start, end));
        return stats;
    }

    @Transactional(readOnly = true)
    public List<LabResultDTO> getPatientResults(UUID patientId) {
        return labResultRepository.findByPatientId(patientId).stream()
                .map(this::mapResultToDTO)
                .toList();
    }

    private LabOrderDTO mapToDTO(LabOrder labOrder, BigDecimal totalAmount) {
        List<LabOrderItemDTO> items = labOrder.getItems().stream()
                .map(this::mapItemToDTO)
                .toList();

        String sampleCollectedBy = null;
        if (labOrder.getSampleCollectedBy() != null) {
            sampleCollectedBy = labOrder.getSampleCollectedBy().getFullName();
        }

        return LabOrderDTO.builder()
                .id(labOrder.getId())
                .orderNumber(labOrder.getOrderNumber())
                .patientId(labOrder.getPatient().getId())
                .patientName(labOrder.getPatient().getFullName())
                .patientMrn(labOrder.getPatient().getMedicalRecordNumber())
                .doctorId(labOrder.getDoctor().getId())
                .doctorName(labOrder.getDoctor().getFullName())
                .appointmentId(labOrder.getAppointment() != null ? labOrder.getAppointment().getId() : null)
                .status(labOrder.getStatus())
                .priority(labOrder.getPriority())
                .clinicalNotes(labOrder.getClinicalNotes())
                .orderedAt(labOrder.getOrderedAt())
                .sampleCollectedAt(labOrder.getSampleCollectedAt())
                .sampleCollectedBy(sampleCollectedBy)
                .completedAt(labOrder.getCompletedAt())
                .reportUrl(labOrder.getReportUrl())
                .reportNotes(labOrder.getReportNotes())
                .reportReadyAt(labOrder.getReportReadyAt())
                .reviewedByDoctor(labOrder.getReviewedByDoctor())
                .reviewedAt(labOrder.getReviewedAt())
                .totalAmount(totalAmount)
                .items(items)
                .build();
    }

    private LabOrderItemDTO mapItemToDTO(LabOrderItem item) {
        LabResultDTO result = null;
        if (item.getResult() != null) {
            result = mapResultToDTO(item.getResult());
        }

        return LabOrderItemDTO.builder()
                .id(item.getId())
                .labTestTypeId(item.getLabTestType().getId())
                .testName(item.getLabTestType().getName())
                .testCode(item.getLabTestType().getCode())
                .category(item.getLabTestType().getCategory())
                .status(item.getStatus())
                .price(item.getPrice())
                .result(result)
                .build();
    }

    private LabResultDTO mapResultToDTO(LabResult result) {
        String processedBy = null;
        String verifiedBy = null;

        if (result.getLabTechnician() != null) {
            processedBy = result.getLabTechnician().getFullName();
        }
        if (result.getVerifiedBy() != null) {
            verifiedBy = result.getVerifiedBy().getFullName();
        }

        return LabResultDTO.builder()
                .id(result.getId())
                .resultValue(result.getResultValue())
                .resultUnit(result.getResultUnit())
                .referenceRange(result.getReferenceRange())
                .isAbnormal(result.getIsAbnormal())
                .interpretation(result.getInterpretation())
                .processedBy(processedBy)
                .verifiedBy(verifiedBy)
                .verifiedAt(result.getVerifiedAt())
                .fileUrl(result.getFileUrl())
                .fileType(result.getFileType())
                .build();
    }

    private BigDecimal calculateTotalAmount(LabOrder labOrder) {
        return labOrder.getItems().stream()
                .map(LabOrderItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private PageResponse<LabOrderDTO> buildPageResponse(Page<LabOrder> page) {
        return PageResponse.<LabOrderDTO>builder()
                .content(page.getContent().stream()
                        .map(order -> mapToDTO(order, calculateTotalAmount(order)))
                        .toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public List<LabQueueItemDTO> getLabQueue(LocalDate date) {
        List<LabOrderStatus> statuses = List.of(
            LabOrderStatus.ORDERED,
            LabOrderStatus.SAMPLE_COLLECTED,
            LabOrderStatus.IN_PROGRESS
        );

        return labOrderRepository.findByDateAndStatuses(date, statuses).stream()
            .map(this::mapToQueueItemDTO)
            .toList();
    }

    private LabQueueItemDTO mapToQueueItemDTO(LabOrder order) {
        return LabQueueItemDTO.builder()
            .labOrderId(order.getId())
            .patientId(order.getPatient().getId())
            .patientName(order.getPatient().getFullName())
            .patientMrn(order.getPatient().getMedicalRecordNumber())
            .doctorId(order.getDoctor().getId())
            .doctorName(order.getDoctor().getFullName())
            .status(order.getStatus().name())
            .orderDate(order.getOrderedAt() != null ? order.getOrderedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate() : LocalDate.now())
            .tests(order.getItems().stream()
                .map(item -> item.getLabTestType().getName())
                .toList())
            .build();
    }

    @Transactional
    public void uploadReportsAndComplete(
            UUID labOrderId,
            List<MultipartFile> files,
            UUID technicianId) {
        
        LabOrder order = labOrderRepository.findById(labOrderId)
            .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", labOrderId));
        
        LabTechnician tech = labTechnicianRepository.findById(technicianId)
            .orElseThrow(() -> new ResourceNotFoundException("LabTechnician", "id", technicianId));

        saveFilesAsAttachments(order, files, tech);

        order.setStatus(LabOrderStatus.COMPLETED);
        order.setCompletedAt(Instant.now());
        order.setAssignedLabTech(tech);
        labOrderRepository.save(order);

        notificationService.sendLabResultsReadyNotification(order.getId());

        HospitalQueue queue = resolveQueueForLabOrder(order);
        if (queue != null) {
            queue.setStatus(QueueStatus.WAITING);
            queue.setPriority(Math.max(queue.getPriority() != null ? queue.getPriority() : 0, 1));
            queueRepository.save(queue);
        }
    }

    @Transactional
    public void attachReports(UUID labOrderId, List<MultipartFile> files, UUID technicianId) {
        LabOrder order = labOrderRepository.findById(labOrderId)
            .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", labOrderId));

        LabTechnician tech = labTechnicianRepository.findById(technicianId)
            .orElseThrow(() -> new ResourceNotFoundException("LabTechnician", "id", technicianId));

        saveFilesAsAttachments(order, files, tech);
        log.info("Attached {} file(s) to lab order {} by technician {}", files.size(), labOrderId, technicianId);
    }

    @Transactional(readOnly = true)
    public List<PatientAttachment> getLabOrderAttachments(UUID labOrderId) {
        return patientAttachmentRepository.findByLabOrderId(labOrderId);
    }

    @Transactional
    public void deleteLabOrderAttachment(UUID attachmentId, UUID technicianId) {
        PatientAttachment attachment = patientAttachmentRepository.findById(attachmentId)
            .orElseThrow(() -> new ResourceNotFoundException("PatientAttachment", "id", attachmentId));

        if (attachment.getUploadedByLabTech() == null
                || !attachment.getUploadedByLabTech().getId().equals(technicianId)) {
            throw new BadRequestException("You can only delete attachments you uploaded");
        }
        attachment.setDeletedAt(Instant.now());
        patientAttachmentRepository.save(attachment);
    }

    private void saveFilesAsAttachments(LabOrder order, List<MultipartFile> files, LabTechnician tech) {
        for (MultipartFile file : files) {
            try {
                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }

                String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                PatientAttachment attachment = PatientAttachment.builder()
                    .patient(order.getPatient())
                    .labOrder(order)
                    .attachmentType("LAB_REPORT")
                    .title("Lab Report - " + file.getOriginalFilename())
                    .fileName(fileName)
                    .originalFileName(file.getOriginalFilename())
                    .fileType(file.getContentType() != null ? file.getContentType() : "application/pdf")
                    .fileSize(file.getSize())
                    .filePath(filePath.toString())
                    .uploadedByLabTech(tech)
                    .reportDate(LocalDate.now())
                    .build();
                patientAttachmentRepository.save(attachment);
            } catch (Exception e) {
                throw new BadRequestException("Failed to upload file: " + e.getMessage());
            }
        }
    }

    @Transactional
    public LabOrderDTO markReportReady(UUID labOrderId, String reportUrl, String reportNotes) {
        LabOrder labOrder = labOrderRepository.findById(labOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", labOrderId));

        if (labOrder.getStatus() != LabOrderStatus.COMPLETED) {
            throw new BadRequestException("Cannot mark report ready for order with status: " + labOrder.getStatus());
        }

        labOrder.setStatus(LabOrderStatus.REPORT_READY);
        labOrder.setReportUrl(reportUrl);
        labOrder.setReportNotes(reportNotes);
        labOrder.setReportReadyAt(Instant.now());

        labOrder = labOrderRepository.save(labOrder);
        log.info("Lab order {} marked as REPORT_READY", labOrderId);

        return mapToDTO(labOrder, calculateTotalAmount(labOrder));
    }

    @Transactional
    public LabOrderDTO markReviewedByDoctor(UUID labOrderId) {
        LabOrder labOrder = labOrderRepository.findById(labOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", labOrderId));

        if (labOrder.getStatus() != LabOrderStatus.REPORT_READY) {
            throw new BadRequestException("Cannot review order with status: " + labOrder.getStatus());
        }

        labOrder.setReviewedByDoctor(true);
        labOrder.setReviewedAt(Instant.now());

        labOrder = labOrderRepository.save(labOrder);
        log.info("Lab order {} reviewed by doctor", labOrderId);

        return mapToDTO(labOrder, calculateTotalAmount(labOrder));
    }

    @Transactional(readOnly = true)
    public List<LabOrderDTO> getReportReadyOrders() {
        return labOrderRepository.findReportReadyOrders().stream()
                .map(order -> mapToDTO(order, calculateTotalAmount(order)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LabOrderDTO> getUnreviewedReports(UUID doctorId) {
        return labOrderRepository.findUnreviewedReportsByDoctorId(doctorId).stream()
                .map(order -> mapToDTO(order, calculateTotalAmount(order)))
                .toList();
    }

    /**
     * Resolves the queue entry for a lab order. Uses appointment when present (unique);
     * otherwise finds the active queue for the patient today (excludes REFERRED_OUT).
     */
    private HospitalQueue resolveQueueForLabOrder(LabOrder labOrder) {
        UUID appointmentId = labOrder.getAppointment() != null ? labOrder.getAppointment().getId() : null;
        return resolveQueueForPatientOrAppointment(labOrder.getPatient().getId(), appointmentId);
    }

    /**
     * Resolves the queue entry for a patient (and optional appointment). When appointmentId is set,
     * returns that appointment's queue. Otherwise returns the first "active" queue for the patient today
     * (not REFERRED_OUT, not COMPLETED).
     */
    private HospitalQueue resolveQueueForPatientOrAppointment(UUID patientId, UUID appointmentId) {
        if (appointmentId != null) {
            return queueRepository.findByAppointmentId(appointmentId).orElse(null);
        }
        // Use minimal query to avoid Hibernate Illegal pop() with multiple rows + many JOIN FETCH
        List<HospitalQueue> queues = queueRepository.findAllByPatientIdAndDateMinimal(patientId, LocalDate.now());
        return queues.stream()
                .filter(q -> q.getStatus() != QueueStatus.REFERRED_OUT && q.getStatus() != QueueStatus.COMPLETED)
                .findFirst()
                .orElse(queues.isEmpty() ? null : queues.get(0));
    }
}
