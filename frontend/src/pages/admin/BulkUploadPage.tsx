import { useState, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { adminService, BulkUploadResult } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

export default function BulkUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File | null) => {
    if (selectedFile && !selectedFile.name.endsWith('.csv')) {
      toast.error('Only CSV files are accepted');
      return;
    }
    setFile(selectedFile);
    setResult(null);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    handleFileChange(droppedFile);
  }, []);

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a CSV file first');
      return;
    }
    setUploading(true);
    setResult(null);
    try {
      const data = await adminService.bulkUploadPatients(file);
      setResult(data);
      if (data.failedCount === 0) {
        toast.success(`Successfully uploaded ${data.successCount} patients`);
      } else {
        toast('Upload completed with some errors', { icon: '⚠️' });
      }
    } catch {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await adminService.downloadBulkTemplate();
      toast.success('Template downloaded');
    } catch {
      toast.error('Failed to download template');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Bulk Patient Upload</h1>
      </div>

      {/* Instructions */}
      <Card title="Instructions">
        <div className="space-y-3 text-sm text-gray-600">
          <p>
            Upload a CSV file to create multiple patient records at once. The CSV must follow the
            required template format.
          </p>
          <div>
            <p className="font-medium text-gray-700 mb-1">Required columns:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">firstName</span> — Patient first name</li>
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">lastName</span> — Patient last name</li>
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">email</span> — Valid email address</li>
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">phone</span> — Phone number</li>
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">dateOfBirth</span> — Format: YYYY-MM-DD</li>
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">gender</span> — MALE, FEMALE, or OTHER</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">Optional columns:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li><span className="font-mono text-xs bg-gray-100 px-1 rounded">bloodGroup</span>, <span className="font-mono text-xs bg-gray-100 px-1 rounded">address</span>, <span className="font-mono text-xs bg-gray-100 px-1 rounded">city</span>, <span className="font-mono text-xs bg-gray-100 px-1 rounded">state</span>, <span className="font-mono text-xs bg-gray-100 px-1 rounded">postalCode</span></li>
            </ul>
          </div>
          <div className="pt-2">
            <Button variant="outline" onClick={handleDownloadTemplate}>
              <DocumentArrowDownIcon className="h-5 w-5 mr-2 inline" />
              Download Template
            </Button>
          </div>
        </div>
      </Card>

      {/* Upload Area */}
      <Card title="Upload CSV">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${dragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}
          `}
        >
          <ArrowUpTrayIcon className="h-10 w-10 mx-auto text-gray-400 mb-3" />
          {file ? (
            <div>
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-gray-700">
                Drag & drop a CSV file here, or click to browse
              </p>
              <p className="text-xs text-gray-500 mt-1">Only .csv files are accepted</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="flex items-center gap-3 mt-4">
          <Button onClick={handleUpload} disabled={!file || uploading}>
            {uploading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <ArrowUpTrayIcon className="h-5 w-5 mr-1 inline" />
                Upload
              </>
            )}
          </Button>
          {file && (
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setResult(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Remove file
            </button>
          )}
        </div>
      </Card>

      {/* Results */}
      {result && (
        <Card title="Upload Results">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-gray-900">{result.totalRows}</p>
              <p className="text-sm text-gray-500">Total Rows</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <CheckCircleIcon className="h-5 w-5 text-green-600" />
                <p className="text-2xl font-bold text-green-600">{result.successCount}</p>
              </div>
              <p className="text-sm text-gray-500">Succeeded</p>
            </div>
            <div className={`p-4 rounded-lg text-center ${result.failedCount > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-center gap-2 mb-1">
                {result.failedCount > 0 ? (
                  <XCircleIcon className="h-5 w-5 text-red-600" />
                ) : (
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                )}
                <p className={`text-2xl font-bold ${result.failedCount > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                  {result.failedCount}
                </p>
              </div>
              <p className="text-sm text-gray-500">Failed</p>
            </div>
          </div>

          {result.errors && result.errors.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <ExclamationTriangleIcon className="h-5 w-5 text-amber-500" />
                <h3 className="text-sm font-medium text-gray-700">Errors ({result.errors.length})</h3>
              </div>
              <div className="max-h-64 overflow-y-auto border border-red-200 rounded-lg">
                <ul className="divide-y divide-red-100">
                  {result.errors.map((err, idx) => (
                    <li key={idx} className="px-4 py-2 text-sm text-red-700 bg-red-50">
                      {err}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
