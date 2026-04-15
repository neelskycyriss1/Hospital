import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  DocumentArrowDownIcon,
} from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus, PatientAttachment } from '../../types';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function LabResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState<LabOrder[]>([]);
  const [pendingOrders, setPendingOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'critical' | 'pending'>('all');
  const [viewModal, setViewModal] = useState<LabOrder | null>(null);
  const [attachments, setAttachments] = useState<Record<string, PatientAttachment[]>>({});

  const fetchData = useCallback(async () => {
    try {
      const [completedData, pendingData] = await Promise.all([
        labService.getCompletedOrders(0, 50),
        labService.getPendingOrders(0, 50),
      ]);
      setResults(completedData.content);

      const awaiting = pendingData.content.filter(o =>
        o.status === LabOrderStatus.SAMPLE_COLLECTED || o.status === LabOrderStatus.PROCESSING
      );
      setPendingOrders(awaiting);
    } catch {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const fetchAttachments = async (orderId: string) => {
    try {
      const atts = await labService.getOrderAttachments(orderId);
      setAttachments(prev => ({ ...prev, [orderId]: atts }));
    } catch {
      // silently fail
    }
  };

  const handleViewOrder = (order: LabOrder) => {
    setViewModal(order);
    if (!attachments[order.id]) {
      fetchAttachments(order.id);
    }
  };

  const handleDownload = async (att: PatientAttachment) => {
    try {
      await patientMedicalRecordService.downloadAttachment(att.id, att.originalFileName || att.fileName);
    } catch {
      toast.error('Download failed');
    }
  };

  const hasCriticalResult = (order: LabOrder) =>
    order.items.some(i => i.result?.isAbnormal);

  const filteredResults = results.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      r.patientName?.toLowerCase().includes(q) ||
      r.orderNumber?.toLowerCase().includes(q) ||
      r.items.some(i => i.testName?.toLowerCase().includes(q));
    const matchTab = tab === 'all' ||
      (tab === 'critical' && hasCriticalResult(r));
    return matchSearch && matchTab;
  });

  if (loading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900">Lab Results</h1>
          <p className="text-xs text-gray-500 mt-0.5">Upload and manage test results</p>
        </div>
      </div>

      {/* Pending Upload Banner */}
      {pendingOrders.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 px-4 py-3">
          <p className="text-sm font-extrabold text-amber-800 mb-2.5">
            <ClockIcon className="h-4 w-4 inline mr-1" />
            {pendingOrders.length} Test{pendingOrders.length > 1 ? 's' : ''} Awaiting Result Upload
          </p>
          <div className="space-y-2">
            {pendingOrders.slice(0, 5).map(o => (
              <div key={o.id} className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <span className="text-xs font-bold text-amber-800">{o.patientName}</span>
                  <span className="text-xs text-amber-600 ml-2">
                    · {o.items.map(i => i.testName).join(', ')} ({o.orderNumber})
                  </span>
                </div>
                <button
                  onClick={() => navigate('/lab/pending')}
                  className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors"
                >
                  Enter Results
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search + Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-2.5 flex items-center gap-3">
        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by patient, test, or order ID..."
          className="flex-1 border-none outline-none text-sm bg-transparent"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all' as const, label: 'All Results', count: results.length },
          { key: 'critical' as const, label: 'Critical', count: results.filter(r => hasCriticalResult(r)).length },
          { key: 'pending' as const, label: 'Pending Upload', count: pendingOrders.length },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              if (t.key === 'pending') navigate('/lab/pending');
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all ${
              tab === t.key
                ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {t.key === 'critical' && <ExclamationTriangleIcon className="h-3.5 w-3.5" />}
            {t.label}
            <span className={`px-1.5 rounded-full text-[10px] font-extrabold ${
              tab === t.key ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="hidden md:grid grid-cols-[80px_2fr_1fr_80px_1fr_80px] gap-3 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          {['Order ID', 'Patient / Test', 'Doctor', 'Time', 'Result', 'Actions'].map(h => (
            <p key={h} className="text-[9px] font-extrabold text-gray-400 uppercase tracking-wider m-0">{h}</p>
          ))}
        </div>

        {filteredResults.length === 0 && (
          <div className="py-10 text-center text-gray-400 text-sm">No results found</div>
        )}

        {filteredResults.map((r, i) => {
          const isCritical = hasCriticalResult(r);
          return (
            <div
              key={r.id}
              className={`grid grid-cols-1 md:grid-cols-[80px_2fr_1fr_80px_1fr_80px] items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                i < filteredResults.length - 1 ? 'border-b border-gray-100' : ''
              }`}
              onClick={() => handleViewOrder(r)}
            >
              <p className="hidden md:block text-[11px] font-bold text-gray-400 font-mono">{r.orderNumber}</p>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-gray-900 truncate">{r.patientName}</p>
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {r.items.map(i => i.testName).join(', ')}
                </p>
              </div>
              <p className="hidden md:block text-xs text-gray-500 truncate">{r.doctorName}</p>
              <p className="hidden md:block text-xs text-gray-500">
                {r.completedAt ? new Date(r.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
              </p>
              <div className="min-w-0">
                {r.items.some(it => it.result) ? (
                  <p className={`text-xs font-bold truncate ${isCritical ? 'text-red-600' : 'text-emerald-600'}`}>
                    {isCritical && <ExclamationTriangleIcon className="h-3.5 w-3.5 inline mr-0.5" />}
                    {r.items.filter(it => it.result).map(it => it.result?.resultValue || '').join(', ') || 'Results Available'}
                  </p>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Pending Upload
                  </span>
                )}
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={e => { e.stopPropagation(); handleViewOrder(r); }}
                  className="w-7 h-7 rounded-lg border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50 transition-colors"
                  title="View"
                >
                  <EyeIcon className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Result Modal */}
      {viewModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setViewModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="text-base font-extrabold text-gray-900">Result - {viewModal.orderNumber}</h3>
              <button onClick={() => setViewModal(null)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                <XMarkIcon className="h-4 w-4 text-gray-500" />
              </button>
            </div>
            <div className="p-5">
              {hasCriticalResult(viewModal) && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-center gap-2">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-500 flex-shrink-0" />
                  <p className="text-sm font-bold text-red-700">Critical Value - Doctor has been notified</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                {[
                  ['Patient', viewModal.patientName],
                  ['MRN', viewModal.patientMrn || '-'],
                  ['Doctor', viewModal.doctorName],
                  ['Completed', viewModal.completedAt ? new Date(viewModal.completedAt).toLocaleString() : '-'],
                ].map(([l, v]) => (
                  <div key={l as string} className="p-2.5 bg-gray-50 rounded-lg">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">{l}</p>
                    <p className="text-xs font-bold text-gray-900 mt-0.5">{v}</p>
                  </div>
                ))}
              </div>

              {/* Results per item */}
              <div className="space-y-2 mb-4">
                <p className="text-xs font-bold text-gray-400 uppercase">Test Results</p>
                {viewModal.items.map(item => (
                  <div key={item.id} className={`p-3 rounded-lg border ${
                    item.result?.isAbnormal ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'
                  }`}>
                    <p className="text-xs font-bold text-gray-700">{item.testName}</p>
                    {item.result ? (
                      <p className={`text-sm font-extrabold mt-1 ${item.result.isAbnormal ? 'text-red-600' : 'text-emerald-600'}`}>
                        {item.result.resultValue}
                        {item.result.resultUnit && <span className="text-xs font-normal ml-1">{item.result.resultUnit}</span>}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-400 mt-1">No result uploaded</p>
                    )}
                    {item.result?.referenceRange && (
                      <p className="text-[10px] text-gray-500 mt-0.5">Ref: {item.result.referenceRange}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Attachments */}
              {attachments[viewModal.id] && attachments[viewModal.id].length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Attachments</p>
                  <div className="space-y-1.5">
                    {attachments[viewModal.id].map(att => (
                      <button
                        key={att.id}
                        onClick={() => handleDownload(att)}
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <DocumentArrowDownIcon className="h-4 w-4" />
                        <span className="truncate">{att.originalFileName || att.fileName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button onClick={() => setViewModal(null)} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ClockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}
