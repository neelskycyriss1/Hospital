import { useState, useEffect } from 'react';
import pharmacyService, { PharmacyOrder } from '../../services/pharmacyService';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  DISPENSED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const nextStatus: Record<string, string> = {
  PENDING: 'PROCESSING',
  PROCESSING: 'READY',
  READY: 'DISPENSED',
};

export default function PharmacyManagement() {
  const [orders, setOrders] = useState<PharmacyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchOrders = async () => {
    try {
      const res = await pharmacyService.getPendingOrders();
      setOrders(res.data?.data || []);
    } catch {
      toast.error('Failed to load pharmacy orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await pharmacyService.updateStatus(orderId, status);
      toast.success(`Order updated to ${status}`);
      fetchOrders();
    } catch {
      toast.error('Failed to update order status');
    }
  };

  const filtered = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pharmacy Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="mt-2 sm:mt-0 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
        >
          <option value="ALL">All</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="READY">Ready</option>
          <option value="DISPENSED">Dispensed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No orders found</td></tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{order.orderNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{order.patientName}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{order.doctorName}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{order.items?.length || 0} items</td>
                  <td className="px-4 py-3 text-sm text-gray-700">₹{order.totalAmount?.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {nextStatus[order.status] && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, nextStatus[order.status])}
                        className="text-xs bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
                      >
                        Move to {nextStatus[order.status]}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
