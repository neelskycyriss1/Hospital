// Enums
export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  LAB_TECHNICIAN = 'LAB_TECHNICIAN',
  ADMIN = 'ADMIN',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum AppointmentStatus {
  SCHEDULED = 'SCHEDULED',
  CHECKED_IN = 'CHECKED_IN',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export enum QueueStatus {
  WAITING = 'WAITING',
  CALLED = 'CALLED',
  IN_CONSULTATION = 'IN_CONSULTATION',
  SENT_TO_LAB = 'SENT_TO_LAB',
  LAB_SAMPLE_COLLECTED = 'LAB_SAMPLE_COLLECTED',
  LAB_IN_PROGRESS = 'LAB_IN_PROGRESS',
  LAB_REPORTS_READY = 'LAB_REPORTS_READY',
  REFERRED_OUT = 'REFERRED_OUT',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED',
}

export enum ReassignmentStatus {
  REFERRED = 'REFERRED',
  WITH_SECOND_DOCTOR = 'WITH_SECOND_DOCTOR',
  COMPLETED_BY_SECOND = 'COMPLETED_BY_SECOND',
  SENT_BACK = 'SENT_BACK',
  CLOSED_BY_FIRST = 'CLOSED_BY_FIRST',
}

export interface CaseReassignment {
  id: string;
  sourceAppointmentId: string;
  sourceQueueId: string;
  fromDoctorId: string;
  fromDoctorName: string;
  toDoctorId: string;
  toDoctorName: string;
  reasonForReassignment: string;
  sourceStatusAtReassignment: string;
  referredAppointmentId: string;
  referredQueueId: string;
  status: ReassignmentStatus;
  secondDoctorNotes?: string;
  sentBackAt?: string;
  completedByFirstAt?: string;
  createdAt: string;
  patientId?: string;
  patientName?: string;
  patientMrn?: string;
}

export enum LabOrderStatus {
  ORDERED = 'ORDERED',
  SAMPLE_COLLECTED = 'SAMPLE_COLLECTED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  UPI = 'UPI',
  NET_BANKING = 'NET_BANKING',
  WALLET = 'WALLET',
}

export enum NotificationType {
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password?: string; // Optional - patients use OTP login, random password generated
  phone: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  verificationToken?: string; // OTP verification token
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  userId: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

// User Types
export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

// Patient Types
export interface Patient {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalRecordNumber: string;
  allergies?: string;
  chronicConditions?: string;
  activeTreatmentStageSummary?: ActiveTreatmentStageSummary;

}

// Doctor Types
export interface Doctor {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  departmentId: string;
  departmentName: string;
  specialization: string;
  qualification?: string;
  licenseNumber: string;
  yearsOfExperience?: number;
  consultationFee: number;
  bio?: string;
  profileImageUrl?: string;
  isAvailable: boolean;
  maxPatientsPerDay: number;
  avgConsultationTimeMinutes: number;
  isChief?: boolean;
}

// Department Types
export interface Department {
  id: string;
  name: string;
  description?: string;
  floorNumber?: number;
  isActive: boolean;
  doctorCount: number;
}

// Time Slot Types
export interface TimeSlot {
  id: string;
  doctorId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isBlocked: boolean;
}

// Appointment Types
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  departmentName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reasonForVisit?: string;
  notes?: string;
  queueNumber?: number;
  /** When present, reflects linked queue status (e.g. SENT_TO_LAB for "waiting for lab"). */
  queueStatus?: QueueStatus;
  checkedInAt?: string;
  consultationStartedAt?: string;
  consultationEndedAt?: string;
  isWalkIn?: boolean;
  activeTreatmentStageSummary?: ActiveTreatmentStageSummary;
}

export interface BookAppointmentRequest {
  doctorId: string;
  appointmentDate: string;
  startTime: string;
  reasonForVisit?: string;
  timeSlotId?: string;
}

// Queue Types
export interface QueueEntry {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  departmentName: string;
  queueNumber: number;
  queueDate: string;
  status: QueueStatus;
  priority: number;
  checkInTime: string;
  calledAt?: string;
  consultationEndedAt?: string;
  estimatedWaitMinutes?: number;
  reasonForVisit?: string;
  activeTreatmentStageSummary?: ActiveTreatmentStageSummary;
}

// Lab Types
export interface LabTestType {
  id: string;
  name: string;
  code: string;
  description?: string;
  category?: string;
  sampleType?: string;
  price: number;
  turnaroundTimeHours: number;
}

export interface LabOrderItem {
  id: string;
  labTestTypeId: string;
  testName: string;
  testCode: string;
  category?: string;
  status: LabOrderStatus;
  price: number;
  result?: LabResult;
}

export interface LabResult {
  id: string;
  resultValue?: string;
  resultUnit?: string;
  referenceRange?: string;
  isAbnormal: boolean;
  interpretation?: string;
  processedBy?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  fileUrl?: string;
  fileType?: string;
}

export interface LabOrder {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  status: LabOrderStatus;
  priority: number;
  clinicalNotes?: string;
  orderedAt: string;
  sampleCollectedAt?: string;
  sampleCollectedBy?: string;
  completedAt?: string;
  totalAmount: number;
  items: LabOrderItem[];
}

export interface CreateLabOrderRequest {
  patientId: string;
  appointmentId?: string;
  testTypeIds: string[];
  clinicalNotes?: string;
  priority?: number;
}

// Payment Types
export interface Payment {
  id: string;
  patientId: string;
  patientName: string;
  appointmentId?: string;
  labOrderId?: string;
  transactionId?: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  description?: string;
  paidAt?: string;
  createdAt: string;
}

export interface CreatePaymentRequest {
  appointmentId?: string;
  labOrderId?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  description?: string;
}

// Notification Types
export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  status: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// Patient Medical Records Types
export interface PatientNote {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  noteType: string;
  title?: string;
  content: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientNoteRequest {
  patientId: string;
  appointmentId?: string;
  noteType?: string;
  title?: string;
  content: string;
  isPrivate?: boolean;
}

export interface PatientAttachment {
  id: string;
  patientId: string;
  patientName: string;
  uploadedByDoctorId?: string;
  uploadedByDoctorName?: string;
  appointmentId?: string;
  fileName: string;
  originalFileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  attachmentType: string;
  category?: string;
  title?: string;
  description?: string;
  reportDate?: string;
  isVerified: boolean;
  verifiedById?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionItem {
  id: string;
  prescriptionId: string;
  medicineName: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  duration: string;
  route?: string;
  instructions?: string;
  quantity?: number;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  appointmentId?: string;
  prescriptionNumber: string;
  prescriptionDate: string;
  diagnosis?: string;
  chiefComplaint?: string;
  bloodPressure?: string;
  pulseRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
  spo2?: number;
  clinicalNotes?: string;
  advice?: string;
  followUpDate?: string;
  followUpInstructions?: string;
  status: string;
  items: PrescriptionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePrescriptionRequest {
  patientId: string;
  appointmentId?: string;
  diagnosis?: string;
  chiefComplaint?: string;
  bloodPressure?: string;
  pulseRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
  spo2?: number;
  clinicalNotes?: string;
  advice?: string;
  followUpDate?: string;
  followUpInstructions?: string;
  items: PrescriptionItemRequest[];
}

export interface PrescriptionItemRequest {
  medicineName: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  duration: string;
  route?: string;
  instructions?: string;
  quantity?: number;
}

export interface TreatmentPlanMilestone {
  id: string;
  treatmentPlanId: string;
  milestoneName: string;
  description?: string;
  targetDate?: string;
  completedDate?: string;
  status: string;
  notes?: string;
  sequenceOrder: number;
}

export interface TreatmentPlan {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  planName: string;
  diagnosis: string;
  treatmentGoals?: string;
  treatmentApproach: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  startDate: string;
  expectedEndDate?: string;
  actualEndDate?: string;
  status: string;
  progressNotes?: string;
  estimatedCost?: number;
  milestones: TreatmentPlanMilestone[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTreatmentPlanRequest {
  patientId: string;
  appointmentId?: string;
  planName: string;
  diagnosis: string;
  treatmentGoals?: string;
  treatmentApproach: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  startDate?: string;
  expectedEndDate?: string;
  estimatedCost?: number;
  milestones?: MilestoneRequest[];
}

export interface MilestoneRequest {
  milestoneName: string;
  description?: string;
  targetDate?: string;
  sequenceOrder?: number;
}

export interface DischargeSummary {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  summaryNumber: string;
  admissionDate: string;
  dischargeDate: string;
  admissionDiagnosis: string;
  finalDiagnosis: string;
  secondaryDiagnosis?: string;
  treatmentGiven: string;
  proceduresPerformed?: string;
  investigationSummary?: string;
  conditionAtAdmission?: string;
  conditionAtDischarge: string;
  dischargeType: string;
  followUpInstructions?: string;
  followUpDate?: string;
  medicationsOnDischarge?: string;
  dietaryInstructions?: string;
  activityRestrictions?: string;
  warningSigns?: string;
  emergencyInstructions?: string;
  isFinalized: boolean;
  finalizedAt?: string;
  finalizedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDischargeSummaryRequest {
  patientId: string;
  appointmentId?: string;
  admissionDate: string;
  dischargeDate?: string;
  admissionDiagnosis: string;
  finalDiagnosis: string;
  secondaryDiagnosis?: string;
  treatmentGiven: string;
  proceduresPerformed?: string;
  investigationSummary?: string;
  conditionAtAdmission?: string;
  conditionAtDischarge: string;
  dischargeType?: string;
  followUpInstructions?: string;
  followUpDate?: string;
  medicationsOnDischarge?: string;
  dietaryInstructions?: string;
  activityRestrictions?: string;
  warningSigns?: string;
  emergencyInstructions?: string;
}

// Exit Summary (Outpatient)
export interface ExitSummary {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  summaryNumber: string;
  consultationDate: string;
  diagnosis: string;
  secondaryDiagnosis?: string;
  treatmentGiven: string;
  prescriptionSummary?: string;
  labOrdersSummary?: string;
  followUpDate?: string;
  followUpInstructions?: string;
  advice?: string;
  clinicalNotes?: string;
  isFinalized: boolean;
  finalizedAt?: string;
  finalizedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExitSummaryRequest {
  patientId: string;
  appointmentId?: string;
  consultationDate?: string;
  diagnosis: string;
  secondaryDiagnosis?: string;
  treatmentGiven: string;
  prescriptionSummary?: string;
  labOrdersSummary?: string;
  followUpDate?: string;
  followUpInstructions?: string;
  advice?: string;
  clinicalNotes?: string;
}

// Case Completion
export interface CaseCompletionResponse {
  appointmentId: string;
  exitSummaryId: string;
  exitSummaryNumber: string;
  paymentId?: string;
  paymentTransactionId?: string;
  totalAmount: number;
  billItems: { description: string; amount: number; type: string }[];
  completedAt: string;
}

export interface CompleteCaseRequest {
  exitSummaryId: string;
  generateBill?: boolean;
  paymentMethod?: string;
}

// Department Treatment Template
export interface DepartmentTreatmentTemplate {
  id: string;
  departmentId: string;
  departmentName?: string;
  templateName: string;
  diagnosisPattern?: string;
  treatmentApproach: string;
  treatmentGoals?: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  defaultMilestones?: { name: string; description?: string; targetDays?: number; sequenceOrder?: number }[];
  description?: string;
  isActive: boolean;
}

export interface AssignedDoctor {
  doctorId: string;
  doctorName: string;
  specialization: string;
  departmentId?: string;
  departmentName: string;
  assignmentType: string;
  assignedDate: string;
  lastVisitDate?: string;
}

export interface PatientFullProfile {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  age?: number;
  gender: string;
  bloodGroup?: string;
  medicalRecordNumber: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  allergies?: string;
  chronicConditions?: string;
  totalAppointments: number;
  totalPrescriptions: number;
  totalLabOrders: number;
  totalNotes: number;
  totalAttachments: number;
  totalTreatmentPlans: number;
  lastVisitDate?: string;
  recentAppointments: Appointment[];
  recentPrescriptions: Prescription[];
  recentLabOrders: LabOrder[];
  recentNotes: PatientNote[];
  recentAttachments: PatientAttachment[];
  activeTreatmentPlans: TreatmentPlan[];
  dischargeSummaries: DischargeSummary[];
  assignedDoctors: AssignedDoctor[];
  activeTreatmentStageSummary?: ActiveTreatmentStageSummary;
}
export interface ActiveTreatmentStageSummary {
  planId: string;
  planName: string;
  currentStageIndex: number;
  currentStageName: string;
  totalStages: number;
  planStatus: string;
}
export interface UpdateMilestoneRequest {
  milestoneName?: string;
  description?: string;
  targetDate?: string;
  notes?: string;
}