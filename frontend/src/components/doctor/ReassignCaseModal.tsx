import { useState, useEffect } from 'react';
import { XMarkIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { departmentService } from '../../services/departmentService';
import { doctorService } from '../../services/doctorService';
import { caseReassignmentService } from '../../services/caseReassignmentService';
import { Department, Doctor } from '../../types';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

interface ReassignCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  patientName?: string;
  currentStatus?: string;
  onSuccess?: () => void;
}

export default function ReassignCaseModal({
  isOpen,
  onClose,
  appointmentId,
  patientName,
  currentStatus,
  onSuccess,
}: ReassignCaseModalProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [toDoctorId, setToDoctorId] = useState('');
  const [reason, setReason] = useState('');
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDepartmentId('');
      setToDoctorId('');
      setReason('');
      setLoadingDepts(true);
      departmentService
        .getAllDepartments()
        .then(setDepartments)
        .catch(() => toast.error('Failed to load departments'))
        .finally(() => setLoadingDepts(false));
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !departmentId) {
      setDoctors([]);
      setToDoctorId('');
      return;
    }
    setLoadingDoctors(true);
    Promise.all([doctorService.getDoctorsByDepartment(departmentId), doctorService.getCurrentDoctor()])
      .then(([list, current]) => list.filter((d) => d.id !== current.id))
      .then(setDoctors)
      .catch(() => {
        toast.error('Failed to load doctors');
        setDoctors([]);
      })
      .finally(() => {
        setLoadingDoctors(false);
        setToDoctorId('');
      });
  }, [isOpen, departmentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toDoctorId || !reason.trim()) {
      toast.error('Please select a doctor and enter reason for reassignment');
      return;
    }
    setSubmitting(true);
    try {
      await caseReassignmentService.reassignCase({
        appointmentId,
        toDoctorId,
        reason: reason.trim(),
      });
      toast.success('Case reassigned successfully');
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to reassign case');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ArrowRightIcon className="h-5 w-5 text-primary-600" />
              Reassign case to another doctor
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
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {currentStatus && (
              <p className="text-sm text-gray-600">
                <strong>Current status:</strong> {currentStatus}
              </p>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {loadingDepts && <p className="text-xs text-gray-500 mt-1">Loading…</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reassign to doctor</label>
              <select
                value={toDoctorId}
                onChange={(e) => setToDoctorId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                required
                disabled={!departmentId || loadingDoctors}
              >
                <option value="">{departmentId ? (loadingDoctors ? 'Loading…' : 'Select doctor') : 'Select department first'}</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} – {d.specialization}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for reassignment <span className="text-red-500">*</span></label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows={3}
                placeholder="e.g. Specialist opinion required, patient request for second opinion"
                required
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !toDoctorId || !reason.trim()}>
                {submitting ? 'Reassigning…' : 'Reassign case'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
