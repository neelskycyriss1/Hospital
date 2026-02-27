import { XMarkIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { ExitSummary } from '../../types';
import Button from '../common/Button';
import { format } from 'date-fns';

interface ExitSummaryViewerProps {
  summary: ExitSummary;
  onClose: () => void;
  onPrint?: () => void;
}

export default function ExitSummaryViewer({ summary, onClose, onPrint }: ExitSummaryViewerProps) {
  const handlePrint = () => {
    if (onPrint) onPrint();
    else window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto print:static print:z-0">
      <div className="flex min-h-full items-center justify-center p-4 print:p-0">
        <div className="fixed inset-0 bg-black/40 print:hidden" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:rounded-none">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between print:border-b">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <DocumentTextIcon className="h-5 w-5 text-primary-600" />
              Exit Summary – {summary.summaryNumber}
            </h3>
            <div className="flex items-center gap-2 print:hidden">
              <Button variant="outline" onClick={handlePrint}>
                Print
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="p-6 space-y-4 print:p-6">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Patient:</span>{' '}
                <span className="font-medium">{summary.patientName}</span>
                {summary.patientMrn && (
                  <span className="text-gray-500 ml-1">(MRN: {summary.patientMrn})</span>
                )}
              </div>
              <div>
                <span className="text-gray-500">Doctor:</span>{' '}
                <span className="font-medium">{summary.doctorName}</span>
              </div>
              <div>
                <span className="text-gray-500">Consultation date:</span>{' '}
                {summary.consultationDate && format(new Date(summary.consultationDate), 'dd MMM yyyy')}
              </div>
              <div>
                <span className="text-gray-500">Summary #:</span> {summary.summaryNumber}
              </div>
            </div>
            <hr className="border-gray-200" />
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Diagnosis</h4>
              <p className="text-gray-900 whitespace-pre-wrap">{summary.diagnosis}</p>
              {summary.secondaryDiagnosis && (
                <>
                  <h4 className="text-sm font-medium text-gray-700 mt-2 mb-1">Secondary diagnosis</h4>
                  <p className="text-gray-900 whitespace-pre-wrap">{summary.secondaryDiagnosis}</p>
                </>
              )}
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Treatment given</h4>
              <p className="text-gray-900 whitespace-pre-wrap">{summary.treatmentGiven}</p>
            </div>
            {summary.prescriptionSummary && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Prescription summary</h4>
                <p className="text-gray-900 whitespace-pre-wrap">{summary.prescriptionSummary}</p>
              </div>
            )}
            {summary.labOrdersSummary && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Lab orders summary</h4>
                <p className="text-gray-900 whitespace-pre-wrap">{summary.labOrdersSummary}</p>
              </div>
            )}
            {summary.followUpInstructions && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Follow-up instructions</h4>
                <p className="text-gray-900 whitespace-pre-wrap">{summary.followUpInstructions}</p>
              </div>
            )}
            {summary.followUpDate && (
              <div>
                <span className="text-sm font-medium text-gray-700">Follow-up date: </span>
                <span>{format(new Date(summary.followUpDate), 'dd MMM yyyy')}</span>
              </div>
            )}
            {summary.advice && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Advice</h4>
                <p className="text-gray-900 whitespace-pre-wrap">{summary.advice}</p>
              </div>
            )}
            {summary.clinicalNotes && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Clinical notes</h4>
                <p className="text-gray-900 whitespace-pre-wrap text-sm text-gray-600">{summary.clinicalNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
