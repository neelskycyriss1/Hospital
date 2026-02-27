import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { patientService } from '../../services/patientService';
import { Prescription, PrescriptionItem } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ClipboardDocumentListIcon,
  CalendarIcon,
  UserIcon,
  PrinterIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  BeakerIcon,
  HeartIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const MedicationCard = ({ item }: { item: PrescriptionItem }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-medium text-gray-900">{item.medicineName}</h4>
          {item.genericName && (
            <p className="text-xs text-gray-500">{item.genericName}</p>
          )}
        </div>
        {item.quantity && (
          <Badge variant="gray" size="sm">Qty: {item.quantity}</Badge>
        )}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-gray-500 text-xs">Dosage</p>
          <p className="font-medium text-gray-900">{item.dosage}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Frequency</p>
          <p className="font-medium text-gray-900">{item.frequency}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Duration</p>
          <p className="font-medium text-gray-900">{item.duration}</p>
        </div>
      </div>
      {item.route && (
        <div className="mt-2">
          <p className="text-gray-500 text-xs">Route</p>
          <p className="text-sm text-gray-900">{item.route}</p>
        </div>
      )}
      {item.instructions && (
        <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-800">
          <span className="font-medium">Instructions:</span> {item.instructions}
        </div>
      )}
    </div>
  );
};

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [expandedPrescription, setExpandedPrescription] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      setLoading(true);
      try {
        const data = await patientService.getMyPrescriptions(page, 20);
        setPrescriptions(data.content);
        setTotalPages(data.totalPages);
      } catch (error) {
        toast.error('Failed to load prescriptions');
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [page]);

  const handlePrint = (prescription: Prescription) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Prescription - ${prescription.prescriptionNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
              .patient-info { margin-bottom: 20px; }
              .vitals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0; padding: 10px; background: #f5f5f5; }
              .diagnosis { margin: 20px 0; padding: 10px; border-left: 4px solid #3B82F6; background: #EFF6FF; }
              .medications { margin: 20px 0; }
              .medication { margin: 10px 0; padding: 10px; border: 1px solid #ddd; }
              .advice { margin: 20px 0; padding: 10px; background: #FEF3C7; border-left: 4px solid #F59E0B; }
              .follow-up { margin: 20px 0; padding: 10px; background: #D1FAE5; border-left: 4px solid #10B981; }
              .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
              .rx-symbol { font-size: 24px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Hospital Prescription</h1>
              <p>Prescription #: ${prescription.prescriptionNumber}</p>
              <p>Date: ${new Date(prescription.prescriptionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            
            <div class="patient-info">
              <p><strong>Patient:</strong> ${prescription.patientName}</p>
              <p><strong>MRN:</strong> ${prescription.patientMrn}</p>
              <p><strong>Doctor:</strong> Dr. ${prescription.doctorName} (${prescription.doctorSpecialization})</p>
            </div>

            ${prescription.bloodPressure || prescription.pulseRate || prescription.temperature || prescription.weight ? `
            <div class="vitals">
              ${prescription.bloodPressure ? `<div><strong>BP:</strong> ${prescription.bloodPressure}</div>` : ''}
              ${prescription.pulseRate ? `<div><strong>Pulse:</strong> ${prescription.pulseRate} bpm</div>` : ''}
              ${prescription.temperature ? `<div><strong>Temp:</strong> ${prescription.temperature}°F</div>` : ''}
              ${prescription.weight ? `<div><strong>Weight:</strong> ${prescription.weight} kg</div>` : ''}
              ${prescription.height ? `<div><strong>Height:</strong> ${prescription.height} cm</div>` : ''}
              ${prescription.spo2 ? `<div><strong>SpO2:</strong> ${prescription.spo2}%</div>` : ''}
            </div>
            ` : ''}

            ${prescription.chiefComplaint ? `<p><strong>Chief Complaint:</strong> ${prescription.chiefComplaint}</p>` : ''}

            ${prescription.diagnosis ? `
            <div class="diagnosis">
              <strong>Diagnosis:</strong> ${prescription.diagnosis}
            </div>
            ` : ''}

            <div class="medications">
              <p class="rx-symbol">℞</p>
              ${prescription.items.map((item, index) => `
                <div class="medication">
                  <p><strong>${index + 1}. ${item.medicineName}</strong> ${item.genericName ? `(${item.genericName})` : ''}</p>
                  <p>Dosage: ${item.dosage} | Frequency: ${item.frequency} | Duration: ${item.duration}</p>
                  ${item.route ? `<p>Route: ${item.route}</p>` : ''}
                  ${item.instructions ? `<p><em>Instructions: ${item.instructions}</em></p>` : ''}
                  ${item.quantity ? `<p>Quantity: ${item.quantity}</p>` : ''}
                </div>
              `).join('')}
            </div>

            ${prescription.advice ? `
            <div class="advice">
              <strong>Advice:</strong> ${prescription.advice}
            </div>
            ` : ''}

            ${prescription.followUpDate ? `
            <div class="follow-up">
              <strong>Follow-up:</strong> ${new Date(prescription.followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              ${prescription.followUpInstructions ? `<br/><em>${prescription.followUpInstructions}</em>` : ''}
            </div>
            ` : ''}

            <div class="footer">
              <p>This is a computer-generated prescription.</p>
              <p>For emergency, contact hospital helpline.</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Prescriptions</h1>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center">
            <div className="p-3 bg-blue-200 rounded-lg">
              <ClipboardDocumentListIcon className="h-6 w-6 text-blue-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-blue-700">Total Prescriptions</p>
              <p className="text-2xl font-bold text-blue-800">{prescriptions.length}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="flex items-center">
            <div className="p-3 bg-purple-200 rounded-lg">
              <BeakerIcon className="h-6 w-6 text-purple-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-purple-700">Total Medications</p>
              <p className="text-2xl font-bold text-purple-800">
                {prescriptions.reduce((sum, p) => sum + p.items.length, 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Prescriptions List */}
      {prescriptions.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No prescriptions yet</p>
            <p className="text-sm text-gray-400 mt-2">
              Prescriptions from your doctor visits will appear here.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <Card key={prescription.id}>
              <div
                className="cursor-pointer"
                onClick={() => setExpandedPrescription(
                  expandedPrescription === prescription.id ? null : prescription.id
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-gray-900">
                        Prescription #{prescription.prescriptionNumber}
                      </h3>
                      <Badge variant="info">{prescription.items.length} medications</Badge>
                    </div>
                    {prescription.diagnosis && (
                      <p className="mt-1 text-sm text-gray-600">
                        <strong>Diagnosis:</strong> {prescription.diagnosis}
                      </p>
                    )}
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <UserIcon className="h-4 w-4 mr-1" />
                        Dr. {prescription.doctorName}
                      </span>
                      <span className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        {new Date(prescription.prescriptionDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrint(prescription);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                      title="Print prescription"
                    >
                      <PrinterIcon className="h-5 w-5" />
                    </button>
                    {expandedPrescription === prescription.id ? (
                      <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedPrescription === prescription.id && (
                <div className="mt-4 pt-4 border-t">
                  {/* Vitals */}
                  {(prescription.bloodPressure || prescription.pulseRate || prescription.temperature || prescription.weight) && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                        <HeartIcon className="h-4 w-4 mr-1" />
                        Vitals
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {prescription.bloodPressure && (
                          <div className="bg-red-50 p-2 rounded-lg">
                            <p className="text-xs text-red-600">Blood Pressure</p>
                            <p className="font-medium text-red-800">{prescription.bloodPressure}</p>
                          </div>
                        )}
                        {prescription.pulseRate && (
                          <div className="bg-pink-50 p-2 rounded-lg">
                            <p className="text-xs text-pink-600">Pulse Rate</p>
                            <p className="font-medium text-pink-800">{prescription.pulseRate} bpm</p>
                          </div>
                        )}
                        {prescription.temperature && (
                          <div className="bg-orange-50 p-2 rounded-lg">
                            <p className="text-xs text-orange-600">Temperature</p>
                            <p className="font-medium text-orange-800">{prescription.temperature}°F</p>
                          </div>
                        )}
                        {prescription.weight && (
                          <div className="bg-blue-50 p-2 rounded-lg">
                            <p className="text-xs text-blue-600">Weight</p>
                            <p className="font-medium text-blue-800">{prescription.weight} kg</p>
                          </div>
                        )}
                        {prescription.spo2 && (
                          <div className="bg-cyan-50 p-2 rounded-lg">
                            <p className="text-xs text-cyan-600">SpO2</p>
                            <p className="font-medium text-cyan-800">{prescription.spo2}%</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Chief Complaint */}
                  {prescription.chiefComplaint && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-500">Chief Complaint</h4>
                      <p className="mt-1 text-sm text-gray-900">{prescription.chiefComplaint}</p>
                    </div>
                  )}

                  {/* Medications */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Medications</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {prescription.items.map((item) => (
                        <MedicationCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>

                  {/* Clinical Notes */}
                  {prescription.clinicalNotes && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-500">Clinical Notes</h4>
                      <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                        {prescription.clinicalNotes}
                      </p>
                    </div>
                  )}

                  {/* Advice */}
                  {prescription.advice && (
                    <div className="mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                      <h4 className="text-sm font-medium text-yellow-800">Advice</h4>
                      <p className="mt-1 text-sm text-yellow-700">{prescription.advice}</p>
                    </div>
                  )}

                  {/* Follow-up */}
                  {prescription.followUpDate && (
                    <div className="p-3 bg-green-50 border-l-4 border-green-400 rounded-r-lg">
                      <div className="flex items-center">
                        <ClockIcon className="h-5 w-5 text-green-600 mr-2" />
                        <div>
                          <h4 className="text-sm font-medium text-green-800">Follow-up Appointment</h4>
                          <p className="text-sm text-green-700">
                            {new Date(prescription.followUpDate).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                          {prescription.followUpInstructions && (
                            <p className="text-xs text-green-600 mt-1">{prescription.followUpInstructions}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-gray-700">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
