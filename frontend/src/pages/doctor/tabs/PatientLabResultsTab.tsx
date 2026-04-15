import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import {
  BeakerIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  PaperClipIcon,
} from '@heroicons/react/24/outline';
import { labService } from '../../../services/labService';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { LabOrder, LabOrderStatus, PatientAttachment } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface Props {
  patientId: string;
}

const getStatusBadge = (status: LabOrderStatus) => {
  switch (status) {
    case LabOrderStatus.ORDERED:
      return <Badge variant="info">Ordered</Badge>;
    case LabOrderStatus.SAMPLE_COLLECTED:
      return <Badge variant="warning">Sample Collected</Badge>;
    case LabOrderStatus.PROCESSING:
      return <Badge variant="primary">Processing</Badge>;
    case LabOrderStatus.COMPLETED:
      return <Badge variant="success">Completed</Badge>;
    case LabOrderStatus.CANCELLED:
      return <Badge variant="danger">Cancelled</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

export default function PatientLabResultsTab({ patientId }: Props) {
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [labAttachments, setLabAttachments] = useState<PatientAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [ordersRes, attachments] = await Promise.all([
        labService.getPatientLabOrders(patientId),
        patientMedicalRecordService.getPatientAttachmentsByType(patientId, 'LAB_REPORT'),
      ]);
      setLabOrders(ordersRes.content);
      setLabAttachments(attachments);
    } catch (error) {
      console.error('Error fetching lab data:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const completedOrders = labOrders.filter(o => o.status === LabOrderStatus.COMPLETED);
  const pendingOrders = labOrders.filter(o => o.status !== LabOrderStatus.COMPLETED && o.status !== LabOrderStatus.CANCELLED);

  const getAttachmentsForOrder = (orderId: string): PatientAttachment[] => {
    return labAttachments.filter(a => a.labOrderId === orderId);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end text-sm text-gray-500">
        {completedOrders.length} completed, {pendingOrders.length} pending
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : labOrders.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <BeakerIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No lab orders yet</h3>
            <p className="mt-1 text-sm text-gray-500">Lab orders will appear here when created during consultations</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingOrders.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Pending Orders</h4>
              <div className="space-y-3">
                {pendingOrders.map((order) => (
                  <LabOrderCard
                    key={order.id}
                    order={order}
                    attachments={getAttachmentsForOrder(order.id)}
                    expanded={expandedId === order.id}
                    onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {completedOrders.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Completed Results</h4>
              <div className="space-y-3">
                {completedOrders.map((order) => (
                  <LabOrderCard
                    key={order.id}
                    order={order}
                    attachments={getAttachmentsForOrder(order.id)}
                    expanded={expandedId === order.id}
                    onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LabOrderCard({
  order,
  attachments,
  expanded,
  onToggle,
}: {
  order: LabOrder;
  attachments: PatientAttachment[];
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasAbnormalResults = order.items.some(item => item.result?.isAbnormal);

  const handleDownload = async (att: PatientAttachment) => {
    try {
      await patientMedicalRecordService.downloadAttachment(att.id, att.originalFileName);
    } catch (error) {
      console.error('Error downloading attachment:', error);
    }
  };

  return (
    <Card className={hasAbnormalResults ? 'border-l-4 border-l-red-500' : ''}>
      <div className="flex items-center justify-between cursor-pointer" onClick={onToggle}>
        <div className="flex items-center gap-4">
          <BeakerIcon className="h-6 w-6 text-indigo-500" />
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900">{order.orderNumber}</h4>
              {hasAbnormalResults && (
                <span className="flex items-center text-red-600 text-xs font-medium">
                  <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                  Abnormal
                </span>
              )}
              {attachments.length > 0 && (
                <span className="flex items-center text-blue-600 text-xs font-medium">
                  <PaperClipIcon className="h-3.5 w-3.5 mr-0.5" />
                  {attachments.length} report{attachments.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {format(new Date(order.orderedAt), 'MMM dd, yyyy HH:mm')} • {order.items.length} test(s)
            </p>
            <p className="text-xs text-gray-400">Ordered by: Dr. {order.doctorName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(order.status)}
          {expanded ? (
            <ChevronUpIcon className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t">
          {order.clinicalNotes && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <h5 className="text-sm font-medium text-gray-700 mb-1">Clinical Notes</h5>
              <p className="text-sm text-gray-600">{order.clinicalNotes}</p>
            </div>
          )}

          {/* Lab Report Attachments */}
          {attachments.length > 0 && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <h5 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-1.5">
                <PaperClipIcon className="h-4 w-4" />
                Lab Reports ({attachments.length})
              </h5>
              <div className="space-y-1.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-3 p-2 bg-white rounded-lg border border-blue-100"
                  >
                    <DocumentArrowDownIcon className="h-4 w-4 text-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 truncate">
                        {att.originalFileName || att.fileName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {att.reportDate
                          ? format(new Date(att.reportDate), 'MMM dd, yyyy')
                          : format(new Date(att.createdAt), 'MMM dd, yyyy HH:mm')}
                        {att.uploadedByLabTechName && ` • By ${att.uploadedByLabTechName}`}
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownload(att); }}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Test Items & Results Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Test</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Result</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Attachment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {order.items.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={item.result?.isAbnormal ? 'bg-red-50' : ''}
                  >
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{item.testName}</div>
                      <div className="text-xs text-gray-500">{item.testCode}</div>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-4 py-3">
                      {item.result ? (
                        <div className="flex items-center gap-1">
                          <span className={`text-sm font-medium ${item.result.isAbnormal ? 'text-red-700' : 'text-gray-900'}`}>
                            {item.result.resultValue ?? '-'} {item.result.resultUnit ?? ''}
                          </span>
                          {item.result.isAbnormal && (
                            <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">
                        {item.result?.referenceRange ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">
                        {item.result?.interpretation ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {idx === 0 && attachments.length > 0 ? (
                        <div className="space-y-1">
                          {attachments.map((att) => (
                            <button
                              key={att.id}
                              onClick={(e) => { e.stopPropagation(); handleDownload(att); }}
                              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                            >
                              <DocumentArrowDownIcon className="h-4 w-4" />
                              <span className="truncate max-w-[120px]">{att.originalFileName || att.fileName}</span>
                            </button>
                          ))}
                        </div>
                      ) : idx === 0 ? (
                        <span className="text-sm text-gray-400">-</span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer info */}
          <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
            <span>Total: ₹{order.totalAmount}</span>
            {order.completedAt && (
              <span>Completed: {format(new Date(order.completedAt), 'MMM dd, yyyy HH:mm')}</span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
