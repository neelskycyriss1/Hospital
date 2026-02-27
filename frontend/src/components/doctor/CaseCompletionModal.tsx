import { useState } from 'react';
import { XMarkIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import { caseCompletionService } from '../../services/caseCompletionService';
import { CreateExitSummaryRequest, PaymentMethod } from '../../types';
import Button from '../common/Button';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface CaseCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  patientId: string;
  patientName?: string;
  onSuccess?: () => void;
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: PaymentMethod.CASH, label: 'Cash' },
  { value: PaymentMethod.CARD, label: 'Card' },
  { value: PaymentMethod.UPI, label: 'UPI' },
  { value: PaymentMethod.NET_BANKING, label: 'Net Banking' },
  { value: PaymentMethod.WALLET, label: 'Wallet' },
];

export default function CaseCompletionModal({
  isOpen,
  onClose,
  appointmentId,
  patientId,
  patientName,
  onSuccess,
}: CaseCompletionModalProps) {
  const [step, setStep] = useState<'form' | 'confirm'>('form');
  const [submitting, setSubmitting] = useState(false);
  const [exitSummaryId, setExitSummaryId] = useState<string | null>(null);
  const [form, setForm] = useState<CreateExitSummaryRequest>({
    patientId,
    appointmentId,
    consultationDate: format(new Date(), 'yyyy-MM-dd'),
    diagnosis: '',
    treatmentGiven: '',
    prescriptionSummary: '',
    labOrdersSummary: '',
    followUpInstructions: '',
    advice: '',
    clinicalNotes: '',
  });
  const [generateBill, setGenerateBill] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);

  const handleChange = (field: keyof CreateExitSummaryRequest, value: string | undefined) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateExitSummary = async () => {
    if (!form.diagnosis?.trim() || !form.treatmentGiven?.trim()) {
      toast.error('Diagnosis and treatment given are required');
      return;
    }
    setSubmitting(true);
    try {
      const summary = await patientMedicalRecordService.createExitSummary({
        ...form,
        patientId,
        appointmentId,
      });
      setExitSummaryId(summary.id);
      setStep('confirm');
      toast.success('Exit summary created');
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create exit summary');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteCase = async () => {
    if (!exitSummaryId) return;
    setSubmitting(true);
    try {
      await caseCompletionService.completeCase(appointmentId, {
        exitSummaryId,
        generateBill,
        paymentMethod,
      });
      toast.success('Case completed successfully');
      onSuccess?.();
      onClose();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to complete case');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <DocumentCheckIcon className="h-5 w-5 text-primary-600" />
              Complete Case
              {patientName && <span className="text-gray-500 font-normal">– {patientName}</span>}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {step === 'form' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
                  <textarea
                    value={form.diagnosis}
                    onChange={(e) => handleChange('diagnosis', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Primary diagnosis"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Treatment given *</label>
                  <textarea
                    value={form.treatmentGiven}
                    onChange={(e) => handleChange('treatmentGiven', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Summary of treatment"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prescription summary (optional)</label>
                  <textarea
                    value={form.prescriptionSummary ?? ''}
                    onChange={(e) => handleChange('prescriptionSummary', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Medications prescribed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lab orders summary (optional)</label>
                  <input
                    type="text"
                    value={form.labOrdersSummary ?? ''}
                    onChange={(e) => handleChange('labOrdersSummary', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Tests ordered"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up instructions (optional)</label>
                  <textarea
                    value={form.followUpInstructions ?? ''}
                    onChange={(e) => handleChange('followUpInstructions', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="When to return, what to watch"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Advice (optional)</label>
                  <textarea
                    value={form.advice ?? ''}
                    onChange={(e) => handleChange('advice', e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="General advice"
                  />
                </div>
              </>
            )}
            {step === 'confirm' && (
              <>
                <p className="text-sm text-gray-600">Exit summary has been created. Complete the case and optionally generate a bill.</p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={generateBill}
                    onChange={(e) => setGenerateBill(e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Generate bill (consultation + lab orders)</span>
                </label>
                {generateBill && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {PAYMENT_METHODS.map((pm) => (
                        <option key={pm.value} value={pm.value}>
                          {pm.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
            {step === 'form' ? (
              <>
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button onClick={handleCreateExitSummary} disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create exit summary & continue'}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setStep('form')}>
                  Back
                </Button>
                <Button onClick={handleCompleteCase} disabled={submitting}>
                  {submitting ? 'Completing...' : 'Complete case'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
