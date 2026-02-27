import api from './api';

export interface InvoiceLine {
  id: string;
  lineType: string;
  description: string;
  amount: number;
  quantity: number;
  discountPercent: number;
  netAmount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName?: string;
  invoiceDate: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  discountAmount: number;
  taxAmount: number;
  status: string;
  notes?: string;
  lines: InvoiceLine[];
}

export interface ArrearsReport {
  patientId: string;
  patientName: string;
  totalOutstanding: number;
  invoiceCount: number;
  lastInvoiceDate?: string;
  lastReminderSent?: string;
}

const billingService = {
  generateInvoice: (data: { patientId: string; appointmentId?: string }) =>
    api.post('/billing/generate', data),
  getInvoice: (id: string) => api.get(`/billing/invoice/${id}`),
  getPatientInvoices: (patientId: string) => api.get(`/billing/patient/${patientId}`),
  recordPayment: (invoiceId: string, amount: number, paymentMethod: string) =>
    api.post(`/billing/invoice/${invoiceId}/pay`, null, { params: { amount, paymentMethod } }),
  getArrearsReport: () => api.get('/billing/arrears'),
  sendReminders: (data: { patientIds: string[]; message: string }) =>
    api.post('/billing/arrears/remind', data),
};

export default billingService;
