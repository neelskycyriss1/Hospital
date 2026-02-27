package com.hospital.api.service;

import com.hospital.api.dto.pharmacy.*;
import com.hospital.api.entity.*;
import com.hospital.api.enums.PharmacyOrderStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
@Slf4j
public class PharmacyService {

    private final PharmacyOrderRepository pharmacyOrderRepository;
    private final PharmacyOrderItemRepository pharmacyOrderItemRepository;
    private final MedicineRepository medicineRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional
    public PharmacyOrderDTO createOrder(CreatePharmacyOrderRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        String orderNumber = generateOrderNumber();

        PharmacyOrder order = PharmacyOrder.builder()
                .orderNumber(orderNumber)
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .notes(request.getNotes())
                .build();

        order = pharmacyOrderRepository.save(order);

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemInput itemInput : request.getItems()) {
            Medicine medicine = medicineRepository.findById(itemInput.getMedicineId())
                    .orElseThrow(() -> new ResourceNotFoundException("Medicine", "id", itemInput.getMedicineId()));

            if (medicine.getStockQuantity() < itemInput.getQuantity()) {
                throw new BadRequestException("Insufficient stock for medicine: " + medicine.getName() +
                        ". Available: " + medicine.getStockQuantity() + ", Requested: " + itemInput.getQuantity());
            }

            BigDecimal itemTotal = medicine.getUnitPrice().multiply(BigDecimal.valueOf(itemInput.getQuantity()));

            PharmacyOrderItem item = PharmacyOrderItem.builder()
                    .pharmacyOrder(order)
                    .medicine(medicine)
                    .medicineName(medicine.getName())
                    .dosage(itemInput.getDosage())
                    .frequency(itemInput.getFrequency())
                    .duration(itemInput.getDuration())
                    .quantity(itemInput.getQuantity())
                    .unitPrice(medicine.getUnitPrice())
                    .totalPrice(itemTotal)
                    .build();

            order.addItem(item);
            totalAmount = totalAmount.add(itemTotal);

            medicine.setStockQuantity(medicine.getStockQuantity() - itemInput.getQuantity());
            medicineRepository.save(medicine);
        }

        order.setTotalAmount(totalAmount);
        order = pharmacyOrderRepository.save(order);

        log.info("Pharmacy order {} created for patient {} by doctor {}", orderNumber, patient.getId(), doctor.getId());
        return mapToDTO(order);
    }

    @Transactional(readOnly = true)
    public PharmacyOrderDTO getOrder(UUID id) {
        PharmacyOrder order = pharmacyOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PharmacyOrder", "id", id));
        return mapToDTO(order);
    }

    @Transactional(readOnly = true)
    public List<PharmacyOrderDTO> getPatientOrders(UUID patientId) {
        return pharmacyOrderRepository.findByPatientId(patientId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PharmacyOrderDTO> getPendingOrders() {
        List<PharmacyOrderStatus> statuses = List.of(PharmacyOrderStatus.PENDING, PharmacyOrderStatus.PROCESSING);
        return pharmacyOrderRepository.findByStatusIn(statuses).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional
    public PharmacyOrderDTO updateStatus(UUID orderId, PharmacyOrderStatus newStatus, UUID dispensedByUserId) {
        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("PharmacyOrder", "id", orderId));

        if (order.getStatus() == PharmacyOrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot update status of a cancelled order");
        }
        if (order.getStatus() == PharmacyOrderStatus.DISPENSED) {
            throw new BadRequestException("Cannot update status of an already dispensed order");
        }

        order.setStatus(newStatus);

        if (newStatus == PharmacyOrderStatus.DISPENSED) {
            order.setDispensedBy(dispensedByUserId);
            order.setDispensedAt(Instant.now());
        }

        order = pharmacyOrderRepository.save(order);
        log.info("Pharmacy order {} status updated to {}", order.getOrderNumber(), newStatus);
        return mapToDTO(order);
    }

    @Transactional
    public PharmacyOrderDTO cancelOrder(UUID orderId) {
        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("PharmacyOrder", "id", orderId));

        if (order.getStatus() == PharmacyOrderStatus.DISPENSED) {
            throw new BadRequestException("Cannot cancel a dispensed order");
        }
        if (order.getStatus() == PharmacyOrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled");
        }

        for (PharmacyOrderItem item : order.getItems()) {
            Medicine medicine = item.getMedicine();
            medicine.setStockQuantity(medicine.getStockQuantity() + item.getQuantity());
            medicineRepository.save(medicine);
        }

        order.setStatus(PharmacyOrderStatus.CANCELLED);
        order = pharmacyOrderRepository.save(order);
        log.info("Pharmacy order {} cancelled, stock restored", order.getOrderNumber());
        return mapToDTO(order);
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int random = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "RX-" + datePart + "-" + random;
    }

    private PharmacyOrderDTO mapToDTO(PharmacyOrder order) {
        List<PharmacyOrderItemDTO> itemDTOs = order.getItems().stream()
                .map(this::mapItemToDTO)
                .toList();

        return PharmacyOrderDTO.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .patientId(order.getPatient().getId())
                .patientName(order.getPatient().getFullName())
                .doctorId(order.getDoctor().getId())
                .doctorName(order.getDoctor().getFullName())
                .appointmentId(order.getAppointment() != null ? order.getAppointment().getId() : null)
                .status(order.getStatus())
                .notes(order.getNotes())
                .totalAmount(order.getTotalAmount())
                .dispensedBy(order.getDispensedBy())
                .dispensedAt(order.getDispensedAt())
                .createdAt(order.getCreatedAt())
                .items(itemDTOs)
                .build();
    }

    private PharmacyOrderItemDTO mapItemToDTO(PharmacyOrderItem item) {
        return PharmacyOrderItemDTO.builder()
                .id(item.getId())
                .medicineId(item.getMedicine().getId())
                .medicineName(item.getMedicineName())
                .dosage(item.getDosage())
                .frequency(item.getFrequency())
                .duration(item.getDuration())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .totalPrice(item.getTotalPrice())
                .build();
    }
}
