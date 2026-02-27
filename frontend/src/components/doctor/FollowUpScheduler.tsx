import { useState, useEffect } from 'react';
import { XMarkIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import { appointmentService } from '../../services/appointmentService';
import { doctorService } from '../../services/doctorService';
import { TimeSlot } from '../../types';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';

interface FollowUpSchedulerProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName?: string;
  currentAppointmentId?: string;
  onSuccess?: () => void;
}

export default function FollowUpScheduler({
  isOpen,
  onClose,
  patientId,
  patientName,
  currentAppointmentId,
  onSuccess,
}: FollowUpSchedulerProps) {
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [followUpDate, setFollowUpDate] = useState('');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const minDate = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  useEffect(() => {
    if (isOpen) {
      doctorService.getCurrentDoctor().then((d) => setDoctorId(d.id));
      setFollowUpDate('');
      setSelectedSlot(null);
      setSlots([]);
      setReason('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !doctorId || !followUpDate) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }
    setLoadingSlots(true);
    doctorService
      .getAvailableSlots(doctorId, followUpDate)
      .then(setSlots)
      .catch(() => {
        toast.error('Failed to load slots');
        setSlots([]);
      })
      .finally(() => setLoadingSlots(false));
    setSelectedSlot(null);
  }, [isOpen, doctorId, followUpDate]);

  const handleSubmit = async () => {
    if (!selectedSlot) {
      toast.error('Select a time slot');
      return;
    }
    setSubmitting(true);
    try {
      await appointmentService.scheduleFollowUp(
        patientId,
        followUpDate,
        selectedSlot,
        currentAppointmentId,
        reason || undefined
      );
      toast.success('Follow-up appointment scheduled');
      onSuccess?.();
      onClose();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to schedule follow-up');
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
              <CalendarDaysIcon className="h-5 w-5 text-primary-600" />
              Schedule Follow-up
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
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={followUpDate}
                min={minDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            {followUpDate && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time slot</label>
                {loadingSlots ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-gray-500">No slots available on this date.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlot(slot.startTime)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                          selectedSlot === slot.startTime
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {slot.startTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g. Review lab results"
              />
            </div>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting || !selectedSlot}>
              {submitting ? 'Scheduling...' : 'Schedule'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
