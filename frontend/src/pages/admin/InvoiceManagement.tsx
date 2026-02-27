import { useState, useEffect } from 'react';
import billingService, { ArrearsReport } from '../../services/billingService';
import toast from 'react-hot-toast';


export default function InvoiceManagement() {
  const [arrears, setArrears] = useState<ArrearsReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reminderMessage, setReminderMessage] = useState('');

  useEffect(() => {
    const fetchArrears = async () => {
      try {
        const res = await billingService.getArrearsReport();
        setArrears(res.data?.data || []);
      } catch {
        toast.error('Failed to load arrears report');
      } finally {
        setLoading(false);
      }
    };
    fetchArrears();
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSendReminders = async () => {
    if (selectedIds.length === 0) {
      toast.error('Select at least one patient');
      return;
    }
    if (!reminderMessage.trim()) {
      toast.error('Enter a reminder message');
      return;
    }
    try {
      await billingService.sendReminders({ patientIds: selectedIds, message: reminderMessage });
      toast.success(`Reminders sent to ${selectedIds.length} patient(s)`);
      setSelectedIds([]);
      setReminderMessage('');
    } catch {
      toast.error('Failed to send reminders');
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Invoices & Arrears</h1>

      <div className="bg-white shadow rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Outstanding Arrears</h2>
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === arrears.length && arrears.length > 0}
                    onChange={() => setSelectedIds(selectedIds.length === arrears.length ? [] : arrears.map((a) => a.patientId))}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Outstanding</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoices</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Invoice</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Reminder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {arrears.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No outstanding arrears</td></tr>
              ) : (
                arrears.map((a) => (
                  <tr key={a.patientId}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(a.patientId)}
                        onChange={() => toggleSelect(a.patientId)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{a.patientName}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-red-600">₹{a.totalOutstanding?.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{a.invoiceCount}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{a.lastInvoiceDate || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{a.lastReminderSent ? new Date(a.lastReminderSent).toLocaleDateString() : 'Never'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="bg-white shadow rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Send Bulk Reminder ({selectedIds.length} selected)</h3>
          <textarea
            value={reminderMessage}
            onChange={(e) => setReminderMessage(e.target.value)}
            placeholder="Enter reminder message..."
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
            rows={3}
          />
          <button
            onClick={handleSendReminders}
            className="mt-2 bg-primary-600 text-white px-4 py-2 rounded-md text-sm hover:bg-primary-700"
          >
            Send Reminders
          </button>
        </div>
      )}
    </div>
  );
}
