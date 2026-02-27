import { useEffect, useMemo, useState } from 'react';
import { XMarkIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabResult } from '../../types';
import LoadingSpinner from '../common/LoadingSpinner';
import Button from '../common/Button';
import toast from 'react-hot-toast';

interface LabResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName?: string;
}

export default function LabResultsModal({ isOpen, onClose, patientId, patientName }: LabResultsModalProps) {
  const [results, setResults] = useState<LabResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    labService
      .getPatientLabResults(patientId)
      .then(setResults)
      .catch((e: unknown) => {
        const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(msg || 'Failed to load lab reports');
      })
      .finally(() => setLoading(false));
  }, [isOpen, patientId]);

  const abnormalCount = useMemo(() => results.filter((r) => r.isAbnormal).length, [results]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <DocumentTextIcon className="h-5 w-5 text-primary-600" />
              Lab Reports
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

          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="flex justify-center py-10">
                <LoadingSpinner />
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-600 font-medium">No lab reports found</p>
                <p className="text-gray-500 text-sm mt-1">Once lab results are submitted, they will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Total: <span className="font-semibold text-gray-900">{results.length}</span>
                    {abnormalCount > 0 && (
                      <>
                        {' '}
                        • Abnormal: <span className="font-semibold text-red-600">{abnormalCount}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Result
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Range
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Notes
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Attachment
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {results.map((r) => (
                        <tr key={r.id} className={r.isAbnormal ? 'bg-red-50/40' : undefined}>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-gray-900">
                              {r.resultValue ?? '-'} {r.resultUnit ?? ''}
                            </div>
                            {r.isAbnormal && <div className="text-xs text-red-700 font-semibold mt-0.5">Abnormal</div>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-700">{r.referenceRange ?? '-'}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-700">{r.interpretation ?? '-'}</div>
                          </td>
                          <td className="px-4 py-3">
                            {r.fileUrl ? (
                              <a
                                href={r.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm text-primary-600 hover:text-primary-800 underline"
                              >
                                View file
                              </a>
                            ) : (
                              <span className="text-sm text-gray-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
