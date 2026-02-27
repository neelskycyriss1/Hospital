import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { caseFileService, CaseFileDTO } from '../../services/caseFileService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  UserIcon,
  CalendarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  BeakerIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  CurrencyRupeeIcon,
  PrinterIcon,
  ExclamationTriangleIcon,
  HeartIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const SectionHeader = ({ icon: Icon, title, count }: { icon: any; title: string; count?: number }) => (
  <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
    <div className="flex items-center space-x-2">
      <Icon className="h-5 w-5 text-blue-600" />
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    </div>
    {count !== undefined && (
      <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
        {count} records
      </span>
    )}
  </div>
);

export default function CaseFileViewer() {
  const { token } = useParams<{ token: string }>();
  const [caseFile, setCaseFile] = useState<CaseFileDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCaseFile = async () => {
      if (!token) {
        setError('Invalid case file link');
        setLoading(false);
        return;
      }

      try {
        const data = await caseFileService.getCaseFileByToken(token);
        setCaseFile(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load case file. The link may be expired or invalid.');
      } finally {
        setLoading(false);
      }
    };

    fetchCaseFile();
  }, [token]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !caseFile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">{error || 'Unable to load case file'}</p>
          <p className="text-sm text-gray-400 mt-4">
            This link may have expired or been revoked. Please request a new link from your healthcare provider.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      {/* Header */}
      <div className="bg-blue-700 text-white py-6 print:bg-white print:text-black print:border-b-2 print:border-blue-700">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{caseFile.hospitalName}</h1>
              <p className="text-blue-100 print:text-gray-600">Digital Patient Case File</p>
            </div>
            <button
              onClick={handlePrint}
              className="bg-white text-blue-700 px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-50 print:hidden"
            >
              <PrinterIcon className="h-5 w-5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Patient Information */}
        <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:border-gray-200">
          <SectionHeader icon={UserIcon} title="Patient Information" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center">
                <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium text-gray-900">{caseFile.patientName}</p>
                </div>
              </div>
              <div className="flex items-center">
                <ClipboardDocumentListIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Medical Record Number</p>
                  <p className="font-medium text-gray-900">{caseFile.medicalRecordNumber}</p>
                </div>
              </div>
              <div className="flex items-center">
                <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="font-medium text-gray-900">
                    {caseFile.dateOfBirth ? new Date(caseFile.dateOfBirth).toLocaleDateString('en-IN') : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <HeartIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Blood Group</p>
                  <p className="font-medium text-gray-900">{caseFile.bloodGroup || 'Not specified'}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center">
                <PhoneIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{caseFile.phone}</p>
                </div>
              </div>
              <div className="flex items-center">
                <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{caseFile.email}</p>
                </div>
              </div>
              {caseFile.address && (
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Address</p>
                    <p className="font-medium text-gray-900">{caseFile.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Allergies & Chronic Conditions */}
          {(caseFile.allergies || caseFile.chronicConditions) && (
            <div className="mt-6 pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-4">
              {caseFile.allergies && (
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-red-800">Known Allergies</p>
                  <p className="text-red-700">{caseFile.allergies}</p>
                </div>
              )}
              {caseFile.chronicConditions && (
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-yellow-800">Chronic Conditions</p>
                  <p className="text-yellow-700">{caseFile.chronicConditions}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{caseFile.totalAppointments}</p>
            <p className="text-sm text-gray-500">Appointments</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{caseFile.totalPrescriptions}</p>
            <p className="text-sm text-gray-500">Prescriptions</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-purple-600">{caseFile.totalLabOrders}</p>
            <p className="text-sm text-gray-500">Lab Reports</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">{caseFile.totalTreatmentPlans}</p>
            <p className="text-sm text-gray-500">Treatment Plans</p>
          </div>
        </div>

        {/* Consultations */}
        {caseFile.exitSummaries.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:break-inside-avoid">
            <SectionHeader icon={DocumentTextIcon} title="Consultation Summaries" count={caseFile.exitSummaries.length} />
            <div className="space-y-4">
              {caseFile.exitSummaries.map((summary: any, index: number) => (
                <div key={summary.id || index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-gray-900">Dr. {summary.doctorName}</p>
                      <p className="text-sm text-gray-500">
                        {summary.consultationDate ? new Date(summary.consultationDate).toLocaleDateString('en-IN') : 'N/A'}
                      </p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">{summary.summaryNumber}</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div>
                      <p className="text-sm text-gray-500">Diagnosis</p>
                      <p className="text-gray-900">{summary.diagnosis}</p>
                    </div>
                    {summary.treatmentGiven && (
                      <div>
                        <p className="text-sm text-gray-500">Treatment Given</p>
                        <p className="text-gray-900">{summary.treatmentGiven}</p>
                      </div>
                    )}
                    {summary.advice && (
                      <div className="bg-blue-50 p-2 rounded">
                        <p className="text-sm text-blue-800"><strong>Advice:</strong> {summary.advice}</p>
                      </div>
                    )}
                    {summary.followUpDate && (
                      <div className="flex items-center text-sm text-green-700">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        Follow-up: {new Date(summary.followUpDate).toLocaleDateString('en-IN')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prescriptions */}
        {caseFile.prescriptions.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:break-inside-avoid">
            <SectionHeader icon={DocumentTextIcon} title="Prescriptions" count={caseFile.prescriptions.length} />
            <div className="space-y-4">
              {caseFile.prescriptions.map((rx: any, index: number) => (
                <div key={rx.id || index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-gray-900">#{rx.prescriptionNumber}</p>
                      <p className="text-sm text-gray-500">Dr. {rx.doctorName}</p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {rx.prescriptionDate ? new Date(rx.prescriptionDate).toLocaleDateString('en-IN') : 'N/A'}
                    </span>
                  </div>
                  {rx.diagnosis && (
                    <p className="text-sm mb-3"><strong>Diagnosis:</strong> {rx.diagnosis}</p>
                  )}
                  {rx.items && rx.items.length > 0 && (
                    <div className="bg-gray-50 rounded p-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">Medications:</p>
                      <ul className="space-y-2">
                        {rx.items.map((med: any, i: number) => (
                          <li key={i} className="text-sm">
                            <span className="font-medium">{med.medicineName}</span>
                            <span className="text-gray-600"> - {med.dosage}, {med.frequency}, {med.duration}</span>
                            {med.instructions && <p className="text-xs text-gray-500 ml-4">{med.instructions}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lab Reports */}
        {caseFile.labOrders.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:break-inside-avoid">
            <SectionHeader icon={BeakerIcon} title="Lab Reports" count={caseFile.labOrders.length} />
            <div className="space-y-4">
              {caseFile.labOrders.map((order: any, index: number) => (
                <div key={order.id || index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">Dr. {order.doctorName}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  {order.items && order.items.length > 0 && (
                    <div className="space-y-2">
                      {order.items.map((item: any, i: number) => (
                        <div key={i} className="bg-gray-50 rounded p-2">
                          <div className="flex justify-between">
                            <span className="font-medium text-sm">{item.testName}</span>
                            <span className="text-xs text-gray-500">{item.category}</span>
                          </div>
                          {item.result && (
                            <div className={`mt-1 text-sm ${item.result.isAbnormal ? 'text-red-600' : 'text-green-600'}`}>
                              <span className="font-medium">{item.result.resultValue} {item.result.resultUnit}</span>
                              <span className="text-gray-500 text-xs ml-2">(Ref: {item.result.referenceRange})</span>
                              {item.result.isAbnormal && (
                                <span className="ml-2 bg-red-100 text-red-800 text-xs px-1 rounded">Abnormal</span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Treatment Plans */}
        {caseFile.treatmentPlans.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:break-inside-avoid">
            <SectionHeader icon={ClipboardDocumentListIcon} title="Treatment Plans" count={caseFile.treatmentPlans.length} />
            <div className="space-y-4">
              {caseFile.treatmentPlans.map((plan: any, index: number) => (
                <div key={plan.id || index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{plan.planName}</p>
                      <p className="text-sm text-gray-500">Dr. {plan.doctorName}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      plan.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 
                      plan.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {plan.status}
                    </span>
                  </div>
                  <p className="text-sm mb-2"><strong>Diagnosis:</strong> {plan.diagnosis}</p>
                  {plan.treatmentGoals && <p className="text-sm text-gray-600"><strong>Goals:</strong> {plan.treatmentGoals}</p>}
                  {plan.milestones && plan.milestones.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">Stages:</p>
                      <div className="space-y-1">
                        {plan.milestones.map((ms: any, i: number) => (
                          <div key={i} className="flex items-center text-sm">
                            {ms.status === 'COMPLETED' ? (
                              <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-gray-300 mr-2" />
                            )}
                            <span className={ms.status === 'COMPLETED' ? 'text-gray-500 line-through' : ''}>
                              {ms.milestoneName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payments */}
        {caseFile.payments.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 print:shadow-none print:border print:break-inside-avoid">
            <SectionHeader icon={CurrencyRupeeIcon} title="Payment History" count={caseFile.payments.length} />
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {caseFile.payments.map((payment: any, index: number) => (
                    <tr key={payment.id || index}>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-IN') : 
                          payment.createdAt ? new Date(payment.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">{payment.description || 'Medical Services'}</td>
                      <td className="px-4 py-2 text-sm font-medium text-gray-900">
                        {payment.currency === 'INR' ? '₹' : payment.currency} {payment.amount?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-2">
                        <span className={`text-xs px-2 py-1 rounded ${
                          payment.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-8 border-t">
          <p>This digital case file was generated on {new Date(caseFile.generatedAt).toLocaleString('en-IN')}</p>
          <p className="text-xs mt-1">Valid until: {new Date(caseFile.validUntil).toLocaleString('en-IN')}</p>
          <p className="mt-4 text-xs">{caseFile.hospitalName}</p>
        </div>
      </div>
    </div>
  );
}
