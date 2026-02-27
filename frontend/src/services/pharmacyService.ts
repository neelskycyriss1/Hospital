import api from './api';

export interface PharmacyOrderItem {
  id: string;
  medicineName: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PharmacyOrder {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  status: string;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  items: PharmacyOrderItem[];
}

const pharmacyService = {
  getPendingOrders: () => api.get('/pharmacy/orders/pending'),
  getPatientOrders: (patientId: string) => api.get(`/pharmacy/orders/patient/${patientId}`),
  getOrder: (id: string) => api.get(`/pharmacy/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    api.put(`/pharmacy/orders/${id}/status`, null, { params: { status } }),
  cancelOrder: (id: string) => api.delete(`/pharmacy/orders/${id}`),
};

export default pharmacyService;
