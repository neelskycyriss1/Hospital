import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { labService } from '../../services/labService';
import { LabOrder, LabOrderStatus } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_META: Record<string, { label: string; color: string; bg: string; text: string }> = {
  ORDERED: { label: 'Pending', color: 'border-amber-300', bg: 'bg-amber-50', text: 'text-amber-700' },
  SAMPLE_COLLECTED: { label: 'Sample Collected', color: 'border-indigo-300', bg: 'bg-indigo-50', text: 'text-indigo-700' },
  IN_PROGRESS: { label: 'In Progress', color: 'border-cyan-300', bg: 'bg-cyan-50', text: 'text-cyan-700' },
  PROCESSING: { label: 'Processing', color: 'border-cyan-300', bg: 'bg-cyan-50', text: 'text-cyan-700' },
  COMPLETED: { label: 'Completed', color: 'border-emerald-300', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  REPORT_READY: { label: 'Report Ready', color: 'border-green-300', bg: 'bg-green-50', text: 'text-green-700' },
};

const NEXT_ACTION: Record<string, string> = {
  ORDERED: 'Collect Sample',
  SAMPLE_COLLECTED: 'Start Processing',
};

function StatusBadge({ status }: { status: string }) {
  const m = STATUS_META[status] || STATUS_META.ORDERED;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${m.bg} ${m.text} border ${m.color}`}>
      {m.label}
    </span>
  );
}

export default function OrderQueue() {
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<LabOrder | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await labService.getAllOrders(0, 100);
      setOrders(data.content);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleCollectSample = async (orderId: string) => {
    setActionLoading(orderId);
    try {
      await labService.collectSample(orderId);
      toast.success('Sample collected successfully');
      setSelected(null);
      fetchOrders();
    } catch {
      toast.error('Failed to collect sample');
    } finally {
      setActionLoading(null);
    }
  };

  const statusFilters = [
    { key: 'all', label: 'All Orders', count: orders.length },
    { key: 'ORDERED', label: 'Pending', count: orders.filter(o => o.status === LabOrderStatus.ORDERED).length },
    { key: 'SAMPLE_COLLECTED', label: 'Collected', count: orders.filter(o => o.status === LabOrderStatus.SAMPLE_COLLECTED).length },
    { key: 'PROCESSING', label: 'Processing', count: orders.filter(o => o.status === LabOrderStatus.PROCESSING).length },
    { key: 'COMPLETED', label: 'Completed', count: orders.filter(o => o.status === (LabOrderStatus.COMPLETED as string) || o.status === ('REPORT_READY' as LabOrderStatus)).length },
  ];

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      o.patientName?.toLowerCase().includes(q) ||
      o.patientMrn?.toLowerCase().includes(q) ||
      o.orderNumber?.toLowerCase().includes(q) ||
      o.items.some(i => i.testName?.toLowerCase().includes(q));
    const matchStatus = statusFilter === 'all' ||
      o.status === statusFilter ||
      (statusFilter === 'COMPLETED' && (o.status === LabOrderStatus.COMPLETED || o.status === ('REPORT_READY' as LabOrderStatus)));
    return matchSearch && matchStatus;
  });

  const activeCount = orders.filter(o => o.status !== LabOrderStatus.COMPLETED && o.status !== ('REPORT_READY' as LabOrderStatus)).length;

  if (loading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900">Lab Order Queue</h1>
          <p className="text-xs text-gray-500 mt-0.5">{activeCount} active orders</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-2.5 flex items-center gap-3">
        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by patient name, MRN, test, or order ID..."
          className="flex-1 border-none outline-none text-sm bg-transparent"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusFilters.map(f => (
          <button
            key={f.key}
            onClick={() => setStatusFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all ${
              statusFilter === f.key
                ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {f.label}
            <span className={`px-1.5 rounded-full text-[10px] font-extrabold ${
              statusFilter === f.key ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>{f.count}</span>
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="hidden md:grid grid-cols-[80px_2fr_1fr_100px_100px_120px] gap-3 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          {['Order ID', 'Patient / Test', 'Doctor', 'Priority', 'Status', 'Action'].map(h => (
            <p key={h} className="text-[9px] font-extrabold text-gray-400 uppercase tracking-wider m-0">{h}</p>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-10 text-center text-gray-400 text-sm">
            <FunnelIcon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            No orders found
          </div>
        )}

        {filtered.map((o, i) => (
          <div
            key={o.id}
            className={`grid grid-cols-1 md:grid-cols-[80px_2fr_1fr_100px_100px_120px] items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
              i < filtered.length - 1 ? 'border-b border-gray-100' : ''
            }`}
            onClick={() => setSelected(o)}
          >
            <div className="hidden md:block">
              <p className="text-[11px] font-bold text-gray-400 font-mono">{o.orderNumber}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {new Date(o.orderedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-extrabold text-gray-900 truncate">{o.patientName}</p>
                {o.priority > 1 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-0.5">
                    <ExclamationTriangleIcon className="h-3 w-3" /> URGENT
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {o.items.map(i => i.testName).join(', ')}
              </p>
              <p className="text-[10px] text-gray-400 md:hidden mt-0.5">{o.orderNumber} · {o.patientMrn}</p>
            </div>
            <p className="hidden md:block text-xs text-gray-500 truncate">{o.doctorName}</p>
            <div className="hidden md:flex items-center gap-1.5">
              {o.priority > 1 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  High
                </span>
              )}
            </div>
            <StatusBadge status={o.status} />
            <div className="hidden md:block">
              {o.status === LabOrderStatus.ORDERED && (
                <button
                  onClick={e => { e.stopPropagation(); handleCollectSample(o.id); }}
                  disabled={actionLoading === o.id}
                  className="px-2.5 py-1 rounded-lg border border-indigo-400 bg-indigo-50 text-indigo-700 text-[10px] font-bold hover:bg-indigo-100 transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {actionLoading === o.id ? 'Processing...' : NEXT_ACTION[o.status]}
                </button>
              )}
              {(o.status === LabOrderStatus.COMPLETED || o.status === ('REPORT_READY' as LabOrderStatus)) && (
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircleIcon className="h-4 w-4" /> Done
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-gray-900">Order: {selected.orderNumber}</h3>
              <button onClick={() => setSelected(null)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <XMarkIcon className="h-4 w-4 text-gray-500" />
              </button>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                {[
                  ['Patient', selected.patientName],
                  ['MRN', selected.patientMrn || '-'],
                  ['Test(s)', selected.items.map(i => i.testName).join(', ')],
                  ['Doctor', selected.doctorName],
                  ['Ordered', new Date(selected.orderedAt).toLocaleString()],
                  ['Priority', selected.priority > 1 ? 'Urgent' : 'Normal'],
                ].map(([l, v]) => (
                  <div key={l as string} className="p-2.5 bg-gray-50 rounded-lg">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">{l}</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
              {selected.clinicalNotes && (
                <div className="p-3 bg-amber-50 rounded-lg mb-4 border border-amber-200">
                  <p className="text-xs font-bold text-amber-800">Clinical Notes</p>
                  <p className="text-xs text-amber-700 mt-1">{selected.clinicalNotes}</p>
                </div>
              )}
              <div className="flex items-center gap-2.5 mb-4">
                <p className="text-xs font-bold text-gray-700">Current Status:</p>
                <StatusBadge status={selected.status} />
              </div>
              <div className="flex gap-2.5 justify-end">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                  Close
                </button>
                {selected.status === LabOrderStatus.ORDERED && (
                  <button
                    onClick={() => handleCollectSample(selected.id)}
                    disabled={actionLoading === selected.id}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {actionLoading === selected.id ? 'Processing...' : 'Collect Sample'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
