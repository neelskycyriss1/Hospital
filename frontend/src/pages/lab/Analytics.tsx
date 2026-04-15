import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { labService, LabStats } from '../../services/labService';
import { LabOrder, LabOrderStatus } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const PERIOD_OPTIONS = ['Today', 'Last 7 Days', 'This Month'] as const;

const CATEGORY_COLORS: Record<string, string> = {
  Biochemistry: '#6366F1',
  Haematology: '#E11D48',
  Endocrine: '#7C3AED',
  Urinalysis: '#06B6D4',
  Imaging: '#D97706',
  Microbiology: '#059669',
  Other: '#64748B',
};

export default function LabAnalytics() {
  const [period, setPeriod] = useState<typeof PERIOD_OPTIONS[number]>('Last 7 Days');
  const [stats, setStats] = useState<LabStats | null>(null);
  const [allOrders, setAllOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsData, ordersData] = await Promise.all([
        labService.getLabStats(),
        labService.getAllOrders(0, 200),
      ]);
      setStats(statsData);
      setAllOrders(ordersData.content);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading || !stats) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  const completedOrders = allOrders.filter(o =>
    o.status === LabOrderStatus.COMPLETED || o.status === ('REPORT_READY' as LabOrderStatus)
  );
  const totalOrders = allOrders.length;

  const categoryMap: Record<string, number> = {};
  const testMap: Record<string, { count: number; category: string }> = {};

  allOrders.forEach(order => {
    order.items.forEach(item => {
      const cat = item.category || 'Other';
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
      const key = item.testName;
      if (!testMap[key]) testMap[key] = { count: 0, category: cat };
      testMap[key].count++;
    });
  });

  const categories = Object.entries(categoryMap)
    .map(([cat, count]) => ({
      cat,
      count,
      pct: totalOrders > 0 ? Math.round((count / Object.values(categoryMap).reduce((a, b) => a + b, 0)) * 100) : 0,
      color: CATEGORY_COLORS[cat] || CATEGORY_COLORS.Other,
    }))
    .sort((a, b) => b.count - a.count);

  const topTests = Object.entries(testMap)
    .map(([test, data]) => ({ test, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7);

  const maxTestCount = Math.max(...topTests.map(t => t.count), 1);

  const summaryStats = [
    { label: 'Tests Today', value: String(stats.completedTodayCount), trend: 'Completed today', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: '🧪' },
    { label: 'Total Orders', value: String(totalOrders), trend: `${completedOrders.length} completed`, color: 'text-purple-600', bg: 'bg-purple-50', icon: '📋' },
    { label: 'Active Orders', value: String(stats.totalPendingCount), trend: 'In progress', color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' },
    { label: 'Completion Rate', value: totalOrders > 0 ? Math.round((completedOrders.length / totalOrders) * 100) + '%' : '0%', trend: 'All time', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '✅' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900">Lab Analytics</h1>
          <p className="text-xs text-gray-500 mt-0.5">Performance metrics and test volumes</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {PERIOD_OPTIONS.map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                period === p
                  ? 'border-purple-400 bg-purple-50 text-purple-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >{p}</button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryStats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
            <span className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center text-lg flex-shrink-0`}>{s.icon}</span>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">{s.label}</p>
              <p className={`text-xl font-black ${s.color} mt-0.5`}>{s.value}</p>
              <p className="text-[10px] text-gray-500 font-semibold">{s.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Tests by Category */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h3 className="text-sm font-extrabold text-gray-900 mb-4">Tests by Category</h3>
          {categories.length === 0 ? (
            <p className="text-sm text-gray-400">No data available</p>
          ) : (
            <div className="space-y-3">
              {categories.map(c => (
                <div key={c.cat} className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                  <p className="text-xs font-bold text-gray-700 w-28 flex-shrink-0 truncate">{c.cat}</p>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: c.pct + '%', background: c.color }} />
                  </div>
                  <p className="text-xs font-bold min-w-[50px] text-right" style={{ color: c.color }}>
                    {c.count} ({c.pct}%)
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h3 className="text-sm font-extrabold text-gray-900 mb-4">Order Status Distribution</h3>
          <div className="space-y-3">
            {[
              { label: 'Pending', count: stats.pendingCount, color: '#D97706', total: totalOrders },
              { label: 'Sample Collected', count: stats.sampleCollectedCount, color: '#6366F1', total: totalOrders },
              { label: 'Processing', count: stats.processingCount, color: '#06B6D4', total: totalOrders },
              { label: 'Completed', count: completedOrders.length, color: '#059669', total: totalOrders },
            ].map(s => (
              <div key={s.label}>
                <div className="flex justify-between mb-1">
                  <p className="text-xs font-bold text-gray-700">{s.label}</p>
                  <p className="text-xs font-extrabold" style={{ color: s.color }}>
                    {s.count}
                    <span className="text-gray-400 font-normal ml-1">
                      ({s.total > 0 ? Math.round((s.count / s.total) * 100) : 0}%)
                    </span>
                  </p>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: (s.total > 0 ? (s.count / s.total) * 100 : 0) + '%', background: s.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Most Requested Tests */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-sm font-extrabold text-gray-900">Most Requested Tests</h3>
          </div>
          <div>
            {topTests.length === 0 ? (
              <p className="p-4 text-sm text-gray-400">No data available</p>
            ) : (
              topTests.map((t, i) => (
                <div key={t.test} className={`flex items-center gap-3 px-4 py-2.5 ${i < topTests.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <span className="w-6 h-6 rounded-md bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600 flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{t.test}</p>
                    <p className="text-[10px] text-gray-400">{t.category}</p>
                  </div>
                  <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden flex-shrink-0">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: (t.count / maxTestCount * 100) + '%' }} />
                  </div>
                  <p className="text-sm font-extrabold text-indigo-600 min-w-[24px] text-right">{t.count}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Completed */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-sm font-extrabold text-gray-900">Recently Completed</h3>
          </div>
          <div>
            {completedOrders.length === 0 ? (
              <p className="p-4 text-sm text-gray-400">No completed orders</p>
            ) : (
              completedOrders.slice(0, 7).map((o, i) => (
                <div key={o.id} className={`flex items-center gap-3 px-4 py-2.5 ${i < Math.min(completedOrders.length, 7) - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{o.patientName}</p>
                    <p className="text-[10px] text-gray-400 truncate">{o.items.map(it => it.testName).join(', ')}</p>
                  </div>
                  <p className="text-[10px] text-gray-400 flex-shrink-0">
                    {o.completedAt ? new Date(o.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </p>
                  <span className="text-xs font-bold text-emerald-600">✓</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
