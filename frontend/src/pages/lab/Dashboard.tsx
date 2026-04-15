import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardDocumentListIcon,
  BeakerIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { labService, LabStats } from '../../services/labService';
import { LabOrder } from '../../types';
import { useUser } from '../../context/authStore';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  ORDERED: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  SAMPLE_COLLECTED: { label: 'Collected', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  IN_PROGRESS: { label: 'In Progress', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  PROCESSING: { label: 'Processing', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REPORT_READY: { label: 'Report Ready', cls: 'bg-green-50 text-green-700 border-green-200' },
};

export default function LabDashboard() {
  const user = useUser();
  const [stats, setStats] = useState<LabStats | null>(null);
  const [pendingOrders, setPendingOrders] = useState<LabOrder[]>([]);
  const [completedOrders, setCompletedOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsData, pendingData, completedData] = await Promise.all([
        labService.getLabStats(),
        labService.getPendingOrders(0, 6),
        labService.getCompletedOrders(0, 4),
      ]);
      setStats(statsData);
      setPendingOrders(pendingData.content);
      setCompletedOrders(completedData.content);
    } catch (error) {
      console.error('Failed to fetch lab data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Lab Technician';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const statCards = [
    { icon: <ClipboardDocumentListIcon className="h-6 w-6" />, label: 'Pending Tests', value: stats?.pendingCount || 0, sub: 'Awaiting sample', iconBg: 'bg-amber-50 text-amber-600', border: 'hover:border-amber-400' },
    { icon: <BeakerIcon className="h-6 w-6" />, label: 'In Progress', value: (stats?.sampleCollectedCount || 0) + (stats?.processingCount || 0), sub: 'Being processed', iconBg: 'bg-indigo-50 text-indigo-600', border: 'hover:border-indigo-400' },
    { icon: <CheckCircleIcon className="h-6 w-6" />, label: 'Completed Today', value: stats?.completedTodayCount || 0, sub: 'Results uploaded', iconBg: 'bg-emerald-50 text-emerald-600', border: 'hover:border-emerald-400' },
    { icon: <ExclamationTriangleIcon className="h-6 w-6" />, label: 'Total Active', value: stats?.totalPendingCount || 0, sub: 'Needs attention', iconBg: 'bg-rose-50 text-rose-600', border: 'hover:border-rose-400' },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-6 py-5 shadow-lg shadow-purple-200/50">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -right-16 -bottom-16 w-56 h-56 rounded-full bg-white/5 pointer-events-none" />
        <div className="relative z-10">
          <p className="text-white/50 text-[10px] font-semibold uppercase tracking-widest">{greeting}</p>
          <h2 className="text-white text-xl font-black mt-0.5">{fullName} 🔬</h2>
          <p className="text-white/40 text-xs mt-1">Lab Technician · {dateStr}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map(s => (
          <div
            key={s.label}
            className={`bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5 ${s.border}`}
          >
            <div className={`w-12 h-12 rounded-xl ${s.iconBg} flex items-center justify-center flex-shrink-0`}>
              {s.icon}
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{s.label}</p>
              <p className="text-2xl font-black text-gray-900 leading-none mt-1">{s.value}</p>
              <p className="text-[10px] font-semibold text-gray-400 mt-0.5">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Pending Orders */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-gray-900">Pending Orders</h3>
            <Link to="/lab/pending" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All <ArrowRightIcon className="h-3 w-3" />
            </Link>
          </div>
          {pendingOrders.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No pending orders</div>
          ) : (
            <div>
              {pendingOrders.map((order, i) => {
                const badge = STATUS_BADGE[order.status] || STATUS_BADGE.ORDERED;
                return (
                  <Link
                    key={order.id}
                    to="/lab/pending"
                    className={`flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors ${
                      i < pendingOrders.length - 1 ? 'border-b border-gray-50' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-gray-900 truncate">{order.patientName}</p>
                        {order.priority > 1 && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                            URGENT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {order.items.map(it => it.testName).join(', ')}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-1">
                        {new Date(order.orderedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Completed */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-gray-900">Recent Results</h3>
            <Link to="/lab/results" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All <ArrowRightIcon className="h-3 w-3" />
            </Link>
          </div>
          {completedOrders.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No completed orders</div>
          ) : (
            <div>
              {completedOrders.map((order, i) => (
                <Link
                  key={order.id}
                  to="/lab/results"
                  className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                    i < completedOrders.length - 1 ? 'border-b border-gray-50' : ''
                  }`}
                >
                  <CheckCircleIcon className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{order.patientName}</p>
                    <p className="text-[10px] text-gray-400 truncate">
                      {order.items.map(it => it.testName).join(', ')}
                    </p>
                  </div>
                  <p className="text-[10px] text-gray-400 flex-shrink-0">
                    {order.completedAt ? new Date(order.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
