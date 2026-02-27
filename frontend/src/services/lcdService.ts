import api from './api';

export interface QueueEntry {
  queueId: string;
  queueNumber: number;
  patientName: string;
  status: string;
  estimatedWaitMinutes: number | null;
}

export interface LcdDisplay {
  departmentName: string;
  doctorName: string;
  waitingQueue: QueueEntry[];
  currentlyServing: QueueEntry | null;
  totalWaiting: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const lcdService = {
  getDepartmentDisplay: (departmentId: string) =>
    api.get<ApiResponse<LcdDisplay>>(`/lcd/department/${departmentId}`),
  getDoctorDisplay: (doctorId: string) =>
    api.get<ApiResponse<LcdDisplay>>(`/lcd/doctor/${doctorId}`),
  getAllDisplays: () =>
    api.get<ApiResponse<LcdDisplay[]>>('/lcd/all'),
};

export default lcdService;
