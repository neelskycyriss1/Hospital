import { useState, useEffect, useCallback, useRef } from 'react';
import { format } from 'date-fns';
import {
  TrashIcon,
  PaperClipIcon,
  ArrowDownTrayIcon,
  DocumentIcon,
  PhotoIcon,
  XMarkIcon,
  EyeIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { PatientAttachment, PageResponse } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface Props {
  patientId: string;
  triggerOpenUpload?: boolean;
  onUploadOpened?: () => void;
}

const ATTACHMENT_TYPES = [
  { value: 'SCAN_REPORT', label: 'Scan Report' },
  { value: 'XRAY', label: 'X-Ray' },
  { value: 'BLOOD_TEST', label: 'Blood Test' },
  { value: 'MRI', label: 'MRI' },
  { value: 'CT_SCAN', label: 'CT Scan' },
  { value: 'PRESCRIPTION', label: 'Prescription' },
  { value: 'DISCHARGE_SUMMARY', label: 'Discharge Summary' },
  { value: 'OTHER', label: 'Other' },
];

export default function PatientAttachmentsTab({ patientId, triggerOpenUpload, onUploadOpened }: Props) {
  const [attachments, setAttachments] = useState<PatientAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    attachmentType: 'SCAN_REPORT',
    title: '',
    description: '',
    category: '',
    reportDate: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [viewingAttachment, setViewingAttachment] = useState<PatientAttachment | null>(null);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [viewerRotation, setViewerRotation] = useState(0);
  const [viewerBrightness, setViewerBrightness] = useState(100);
  const [viewerContrast, setViewerContrast] = useState(100);
  const [viewerInvert, setViewerInvert] = useState(false);

  const fetchAttachments = useCallback(async () => {
    try {
      setLoading(true);
      const response: PageResponse<PatientAttachment> = await patientMedicalRecordService.getPatientAttachments(patientId);
      setAttachments(response.content);
    } catch (error) {
      console.error('Error fetching attachments:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  useEffect(() => {
    if (triggerOpenUpload) {
      fileInputRef.current?.click();
      onUploadOpened?.();
    }
  }, [triggerOpenUpload, onUploadOpened]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowUpload(true);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    try {
      setUploading(true);
      await patientMedicalRecordService.uploadAttachment(
        patientId,
        selectedFile,
        formData.attachmentType,
        formData.title || undefined,
        formData.description || undefined,
        formData.category || undefined,
        formData.reportDate || undefined
      );
      await fetchAttachments();
      resetForm();
    } catch (error) {
      console.error('Error uploading attachment:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (attachmentId: string) => {
    if (!confirm('Are you sure you want to delete this attachment?')) return;
    try {
      await patientMedicalRecordService.deleteAttachment(attachmentId);
      await fetchAttachments();
    } catch (error) {
      console.error('Error deleting attachment:', error);
    }
  };

  const handleDownload = async (attachment: PatientAttachment) => {
    try {
      await patientMedicalRecordService.downloadAttachment(attachment.id, attachment.originalFileName);
    } catch (error) {
      console.error('Error downloading attachment:', error);
    }
  };

  const resetForm = () => {
    setShowUpload(false);
    setSelectedFile(null);
    setFormData({
      attachmentType: 'SCAN_REPORT',
      title: '',
      description: '',
      category: '',
      reportDate: '',
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getPreviewUrl = (attachment: PatientAttachment) => {
    if (attachment.fileType?.startsWith('image/')) {
      return `/api/doctor/patients/attachments/${attachment.id}/download`;
    }
    return null;
  };

  const resetViewer = () => {
    setViewerZoom(1);
    setViewerRotation(0);
    setViewerBrightness(100);
    setViewerContrast(100);
    setViewerInvert(false);
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <PhotoIcon className="h-8 w-8 text-blue-500" />;
    }
    return <DocumentIcon className="h-8 w-8 text-gray-500" />;
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx"
      />

      {/* Upload Form */}
      {showUpload && selectedFile && (
        <Card className="border-2 border-blue-200">
          <form onSubmit={handleUpload}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">Upload Attachment</h4>
              <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 p-3 bg-gray-50 rounded-lg flex items-center gap-3">
              {getFileIcon(selectedFile.type)}
              <div>
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                  <select
                    value={formData.attachmentType}
                    onChange={(e) => setFormData({ ...formData, attachmentType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {ATTACHMENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Date</label>
                  <input
                    type="date"
                    value={formData.reportDate}
                    onChange={(e) => setFormData({ ...formData, reportDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Blood Test Report - Jan 2026"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Cardiology, Neurology"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Additional notes about this file..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Attachments List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : attachments.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <PaperClipIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No attachments yet</h3>
            <p className="mt-1 text-sm text-gray-500">Upload scan reports, X-rays, and other documents</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {attachments.map((attachment) => {
            const isImage = attachment.fileType?.startsWith('image/');
            const previewUrl = getPreviewUrl(attachment);
            return (
              <div
                key={attachment.id}
                className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer"
                onClick={() => { setViewingAttachment(attachment); resetViewer(); }}
              >
                <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                  {isImage && previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={attachment.title || attachment.originalFileName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <DocumentIcon className="h-16 w-16" />
                      <span className="text-xs font-medium uppercase">{attachment.originalFileName?.split('.').pop()}</span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {attachment.title || attachment.originalFileName}
                  </h4>
                  <div className="flex items-center justify-between mt-1">
                    <Badge variant="info" size="sm">
                      {ATTACHMENT_TYPES.find(t => t.value === attachment.attachmentType)?.label || attachment.attachmentType}
                    </Badge>
                    <span className="text-xs text-gray-400">{formatFileSize(attachment.fileSize)}</span>
                  </div>
                  {attachment.reportDate && (
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(attachment.reportDate), 'MMM dd, yyyy')}
                    </p>
                  )}
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDownload(attachment); }}
                    className="p-1.5 bg-white/90 rounded-lg shadow hover:bg-blue-50 text-gray-600 hover:text-blue-600"
                    title="Download"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDelete(attachment.id); }}
                    className="p-1.5 bg-white/90 rounded-lg shadow hover:bg-red-50 text-gray-600 hover:text-red-600"
                    title="Delete"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewingAttachment && (
        <div className="fixed inset-0 bg-black/90 flex flex-col z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-3 bg-black/50 text-white">
            <div>
              <h3 className="font-semibold">{viewingAttachment.title || viewingAttachment.originalFileName}</h3>
              <p className="text-sm text-gray-300">
                {ATTACHMENT_TYPES.find(t => t.value === viewingAttachment.attachmentType)?.label}
                {viewingAttachment.reportDate && ` • ${format(new Date(viewingAttachment.reportDate), 'MMM dd, yyyy')}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handleDownload(viewingAttachment)} className="p-2 hover:bg-white/20 rounded-lg" title="Download">
                <ArrowDownTrayIcon className="h-5 w-5" />
              </button>
              <button onClick={() => { setViewingAttachment(null); resetViewer(); }} className="p-2 hover:bg-white/20 rounded-lg">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          {/* Image area */}
          <div className="flex-1 flex items-center justify-center overflow-hidden p-4">
            {viewingAttachment.fileType?.startsWith('image/') ? (
              <img
                src={`/api/doctor/patients/attachments/${viewingAttachment.id}/download`}
                alt={viewingAttachment.title || ''}
                className="max-w-full max-h-full object-contain transition-all duration-200"
                style={{
                  transform: `scale(${viewerZoom}) rotate(${viewerRotation}deg)`,
                  filter: `brightness(${viewerBrightness}%) contrast(${viewerContrast}%) ${viewerInvert ? 'invert(1)' : ''}`,
                }}
              />
            ) : (
              <div className="text-center text-white">
                <DocumentIcon className="h-24 w-24 mx-auto text-gray-400 mb-4" />
                <p className="text-lg">Preview not available for this file type</p>
                <button
                  onClick={() => handleDownload(viewingAttachment)}
                  className="mt-4 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Download to view
                </button>
              </div>
            )}
          </div>
          {/* Controls toolbar */}
          {viewingAttachment.fileType?.startsWith('image/') && (
            <div className="bg-black/50 px-6 py-3 flex items-center justify-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <button onClick={() => setViewerZoom(Math.max(0.25, viewerZoom - 0.25))} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white" title="Zoom out">
                  <MagnifyingGlassMinusIcon className="h-5 w-5" />
                </button>
                <span className="text-white text-sm w-16 text-center">{Math.round(viewerZoom * 100)}%</span>
                <button onClick={() => setViewerZoom(Math.min(4, viewerZoom + 0.25))} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white" title="Zoom in">
                  <MagnifyingGlassPlusIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="h-6 w-px bg-white/20" />
              <button onClick={() => setViewerRotation(viewerRotation + 90)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white" title="Rotate">
                <ArrowPathIcon className="h-5 w-5" />
              </button>
              <div className="h-6 w-px bg-white/20" />
              <div className="flex items-center gap-2 text-white text-sm">
                <span>Brightness</span>
                <input type="range" min="20" max="200" value={viewerBrightness} onChange={(e) => setViewerBrightness(Number(e.target.value))} className="w-20" />
              </div>
              <div className="flex items-center gap-2 text-white text-sm">
                <span>Contrast</span>
                <input type="range" min="20" max="200" value={viewerContrast} onChange={(e) => setViewerContrast(Number(e.target.value))} className="w-20" />
              </div>
              <div className="h-6 w-px bg-white/20" />
              <button
                onClick={() => setViewerInvert(!viewerInvert)}
                className={`px-3 py-1.5 rounded-lg text-sm ${viewerInvert ? 'bg-blue-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                Invert
              </button>
              <button
                onClick={resetViewer}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
