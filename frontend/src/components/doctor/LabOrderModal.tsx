import { useEffect, useState } from 'react';
import { XMarkIcon, BeakerIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabTestType, CreateLabOrderRequest } from '../../types';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

interface LabOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName?: string;
  appointmentId?: string;
  onSuccess?: () => void;
}

export default function LabOrderModal({
  isOpen,
  onClose,
  patientId,
  patientName,
  appointmentId,
  onSuccess,
}: LabOrderModalProps) {
  const [testTypes, setTestTypes] = useState<LabTestType[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredTests = testTypes.filter((t) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return t.name.toLowerCase().includes(q) || (t.code || '').toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q);
  });

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      labService
        .getTestTypes()
        .then(setTestTypes)
        .catch(() => toast.error('Failed to load test types'))
        .finally(() => setLoading(false));
      setSelectedIds(new Set());
      setClinicalNotes('');
      setSearchTerm('');
    }
  }, [isOpen]);

  const toggleTest = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (selectedIds.size === 0) {
      toast.error('Select at least one test');
      return;
    }
    setSubmitting(true);
    try {
      const request: CreateLabOrderRequest = {
        patientId,
        appointmentId: appointmentId || undefined,
        testTypeIds: Array.from(selectedIds),
        clinicalNotes: clinicalNotes || undefined,
      };
      await labService.createLabOrder(request);
      toast.success('Lab order created');
      onSuccess?.();
      onClose();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create lab order');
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
              <BeakerIcon className="h-5 w-5 text-primary-600" />
              Order Lab Tests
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
            {loading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select tests</label>
                  <div className="relative mb-2">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search tests by name, code, or category..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div className="border border-gray-200 rounded-lg divide-y max-h-48 overflow-y-auto">
                    {filteredTests.map((t) => (
                      <label
                        key={t.id}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.has(t.id)}
                          onChange={() => toggleTest(t.id)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="font-medium text-gray-900">{t.name}</span>
                        <span className="text-sm text-gray-500">{t.code}</span>
                        <span className="ml-auto text-sm text-gray-600">₹{t.price}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Clinical notes (optional)</label>
                  <textarea
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Reason or instructions for lab..."
                  />
                </div>
              </>
            )}
          </div>
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting || selectedIds.size === 0}>
              {submitting ? 'Creating...' : `Create order (${selectedIds.size} test${selectedIds.size !== 1 ? 's' : ''})`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
