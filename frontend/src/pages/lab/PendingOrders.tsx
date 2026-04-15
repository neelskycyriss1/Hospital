import { useEffect, useState, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  PaperClipIcon,
  DocumentIcon,
  PhotoIcon,
  XMarkIcon,
  TrashIcon,
  ArrowUpTrayIcon,
} from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus, PatientAttachment } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getStatusBadge = (status: LabOrderStatus) => {
  switch (status) {
    case LabOrderStatus.ORDERED:
      return <Badge variant="info">Awaiting Sample</Badge>;
    case LabOrderStatus.SAMPLE_COLLECTED:
      return <Badge variant="warning">Sample Collected</Badge>;
    case LabOrderStatus.PROCESSING:
      return <Badge variant="warning">Processing</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export default function PendingOrders() {
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [submittingOrderId, setSubmittingOrderId] = useState<string | null>(null);

  // per-order local files (not yet uploaded to server)
  const [pendingFiles, setPendingFiles] = useState<Record<string, File[]>>({});
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null);

  // per-order server attachments (already uploaded)
  const [serverAttachments, setServerAttachments] = useState<Record<string, PatientAttachment[]>>({});
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // per-order result values (typed but not yet submitted)
  const [resultValues, setResultValues] = useState<Record<string, Record<string, string>>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetOrderRef = useRef<string | null>(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const data = await labService.getPendingOrders(0, 50);
      setOrders(data.content);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttachments = useCallback(async (orderId: string) => {
    try {
      const data = await labService.getOrderAttachments(orderId);
      setServerAttachments((prev) => ({ ...prev, [orderId]: data }));
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    if (expandedOrder) fetchAttachments(expandedOrder);
  }, [expandedOrder, fetchAttachments]);

  // ─── Collect Sample ───
  const handleCollectSample = async (orderId: string) => {
    setCollectingId(orderId);
    try {
      await labService.collectSample(orderId);
      toast.success('Sample collected');
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to collect sample');
    } finally {
      setCollectingId(null);
    }
  };

  // ─── File selection (local only, NO server call) ───
  const openFilePicker = (orderId: string) => {
    targetOrderRef.current = orderId;
    fileInputRef.current?.click();
  };

  const onFilesChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files;
    const orderId = targetOrderRef.current;
    if (!chosen || chosen.length === 0 || !orderId) return;

    const newFiles = Array.from(chosen);
    setPendingFiles((prev) => ({
      ...prev,
      [orderId]: [...(prev[orderId] || []), ...newFiles],
    }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeLocalFile = (orderId: string, idx: number) => {
    setPendingFiles((prev) => ({
      ...prev,
      [orderId]: (prev[orderId] || []).filter((_, i) => i !== idx),
    }));
  };

  // ─── Upload files to server (attach only, NO submit/complete) ───
  const handleUploadFiles = async (orderId: string) => {
    const files = pendingFiles[orderId] || [];
    if (files.length === 0) return;

    setUploadingOrderId(orderId);
    try {
      await labService.attachFiles(orderId, files);
      toast.success(`${files.length} file(s) attached successfully`);
      setPendingFiles((prev) => ({ ...prev, [orderId]: [] }));
      fetchAttachments(orderId);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload files');
    } finally {
      setUploadingOrderId(null);
    }
  };

  // ─── Delete server attachment ───
  const handleDeleteAttachment = async (attachmentId: string, orderId: string) => {
    if (!confirm('Remove this attachment?')) return;
    setDeletingId(attachmentId);
    try {
      await labService.deleteOrderAttachment(attachmentId);
      toast.success('Attachment removed');
      fetchAttachments(orderId);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove');
    } finally {
      setDeletingId(null);
    }
  };

  // ─── Result value input ───
  const setResult = (orderId: string, itemId: string, value: string) => {
    setResultValues((prev) => ({
      ...prev,
      [orderId]: { ...(prev[orderId] || {}), [itemId]: value },
    }));
  };

  // ─── Submit results (values only, files already uploaded separately) ───
  const handleSubmitResults = async (order: LabOrder) => {
    const values = resultValues[order.id] || {};
    const pendingItems = order.items.filter(
      (i) => i.status !== LabOrderStatus.COMPLETED
    );
    const filled = pendingItems.filter(
      (i) => (values[i.id] || '').trim().length > 0
    );

    if (filled.length === 0) {
      toast.error('Please enter result values before submitting');
      return;
    }

    setSubmittingOrderId(order.id);
    try {
      for (const item of filled) {
        await labService.submitResult({
          labOrderItemId: item.id,
          resultValue: values[item.id],
          isAbnormal: false,
        });
      }
      toast.success('Results submitted successfully');
      setResultValues((prev) => {
        const next = { ...prev };
        delete next[order.id];
        return next;
      });
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit results');
    } finally {
      setSubmittingOrderId(null);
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
      <h1 className="text-2xl font-bold text-gray-900">Pending Lab Orders</h1>

      <input
        type="file"
        ref={fileInputRef}
        onChange={onFilesChosen}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx"
        multiple
      />

      {orders.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">No pending orders</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            const localFiles = pendingFiles[order.id] || [];
            const uploaded = serverAttachments[order.id] || [];
            const values = resultValues[order.id] || {};
            const canEnterResults =
              order.status === LabOrderStatus.SAMPLE_COLLECTED ||
              order.status === LabOrderStatus.PROCESSING;
            const pendingItems = order.items.filter(
              (i) => i.status !== LabOrderStatus.COMPLETED
            );
            const hasFilledResults = pendingItems.some(
              (i) => (values[i.id] || '').trim().length > 0
            );

            return (
              <Card key={order.id}>
                {/* Header (click to expand/collapse) */}
                <div
                  className="cursor-pointer"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{order.orderNumber}</p>
                      <p className="text-gray-600">{order.patientName}</p>
                      <p className="text-sm text-gray-500">MRN: {order.patientMrn}</p>
                      <p className="text-sm text-gray-500">Ordered by Dr. {order.doctorName}</p>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(order.status)}
                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(order.orderedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t space-y-4">
                    {/* Clinical Notes */}
                    {order.clinicalNotes && (
                      <div className="p-3 bg-yellow-50 rounded-lg">
                        <p className="text-sm font-medium text-yellow-800">Clinical Notes</p>
                        <p className="text-yellow-700">{order.clinicalNotes}</p>
                      </div>
                    )}

                    {/* Collect Sample (only when ORDERED) */}
                    {order.status === LabOrderStatus.ORDERED && (
                      <Button
                        onClick={() => handleCollectSample(order.id)}
                        loading={collectingId === order.id}
                      >
                        Collect Sample
                      </Button>
                    )}

                    {/* ═══ ATTACHMENTS SECTION ═══ */}
                    <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/50">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <PaperClipIcon className="h-5 w-5" />
                        Lab Report Attachments
                      </h4>

                      {/* Already uploaded (server) */}
                      {uploaded.length > 0 && (
                        <div className="mb-3 space-y-1.5">
                          {uploaded.map((att) => (
                            <div
                              key={att.id}
                              className="flex items-center gap-3 p-2 bg-green-50 rounded-lg border border-green-200"
                            >
                              {att.fileType?.startsWith('image/')
                                ? <PhotoIcon className="h-4 w-4 text-blue-500 flex-shrink-0" />
                                : <DocumentIcon className="h-4 w-4 text-gray-500 flex-shrink-0" />
                              }
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900 truncate">{att.originalFileName || att.fileName}</p>
                                <p className="text-xs text-gray-500">{formatFileSize(att.fileSize)} • Uploaded</p>
                              </div>
                              <button
                                onClick={() => handleDeleteAttachment(att.id, order.id)}
                                disabled={deletingId === att.id}
                                className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-50"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Locally selected files (not yet uploaded) */}
                      {localFiles.length > 0 && (
                        <div className="mb-3 space-y-1.5">
                          {localFiles.map((file, idx) => (
                            <div
                              key={`${file.name}-${file.size}-${idx}`}
                              className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg border border-blue-200"
                            >
                              {file.type.startsWith('image/')
                                ? <PhotoIcon className="h-4 w-4 text-blue-500 flex-shrink-0" />
                                : <DocumentIcon className="h-4 w-4 text-gray-500 flex-shrink-0" />
                              }
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900 truncate">{file.name}</p>
                                <p className="text-xs text-orange-600 font-medium">Not uploaded yet • {formatFileSize(file.size)}</p>
                              </div>
                              <button
                                onClick={() => removeLocalFile(order.id, idx)}
                                className="p-1 text-gray-400 hover:text-red-500"
                              >
                                <XMarkIcon className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Buttons: Attach + Upload */}
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); openFilePicker(order.id); }}
                        >
                          <PaperClipIcon className="h-4 w-4 mr-1.5 inline-block" />
                          {localFiles.length > 0 ? 'Add More Files' : 'Select Files'}
                        </Button>

                        {localFiles.length > 0 && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleUploadFiles(order.id)}
                            loading={uploadingOrderId === order.id}
                          >
                            <ArrowUpTrayIcon className="h-4 w-4 mr-1.5 inline-block" />
                            Upload {localFiles.length} File{localFiles.length > 1 ? 's' : ''}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* ═══ TEST ITEMS + RESULT ENTRY ═══ */}
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-medium">{item.testName}</p>
                              <p className="text-sm text-gray-500">{item.testCode} - {item.category}</p>
                            </div>
                            {getStatusBadge(item.status)}
                          </div>

                          {canEnterResults && item.status !== LabOrderStatus.COMPLETED && (
                            <div className="mt-3">
                              <input
                                type="text"
                                placeholder="Enter result value"
                                className="input w-full"
                                value={values[item.id] || ''}
                                onChange={(e) => setResult(order.id, item.id, e.target.value)}
                              />
                            </div>
                          )}

                          {item.result && (
                            <div className="mt-2 p-2 bg-green-50 rounded">
                              <p className="text-sm text-green-800">
                                Result: {item.result.resultValue} {item.result.resultUnit}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* ═══ SUBMIT RESULTS BUTTON ═══ */}
                    {canEnterResults && pendingItems.length > 0 && (
                      <div className="pt-4 border-t flex justify-end">
                        <Button
                          onClick={() => handleSubmitResults(order)}
                          loading={submittingOrderId === order.id}
                          disabled={!hasFilledResults}
                        >
                          Submit Results
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
