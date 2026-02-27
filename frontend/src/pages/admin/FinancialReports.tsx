import { useState } from 'react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import {
  CurrencyRupeeIcon,
  BanknotesIcon,
  CreditCardIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { adminService, FinancialReport } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function FinancialReports() {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await adminService.getFinancialReport(startDate, endDate);
      setReport(data);
    } catch (error) {
      console.error('Failed to fetch financial report:', error);
    } finally {
      setLoading(false);
    }
  };

  const setQuickRange = (range: 'today' | 'week' | 'month' | 'lastMonth') => {
    const today = new Date();
    switch (range) {
      case 'today':
        setStartDate(format(today, 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
      case 'week':
        setStartDate(format(subDays(today, 7), 'yyyy-MM-dd'));
        setEndDate(format(today, 'yyyy-MM-dd'));
        break;
      case 'month':
        setStartDate(format(startOfMonth(today), 'yyyy-MM-dd'));
        setEndDate(format(endOfMonth(today), 'yyyy-MM-dd'));
        break;
      case 'lastMonth':
        const lastMonth = subDays(startOfMonth(today), 1);
        setStartDate(format(startOfMonth(lastMonth), 'yyyy-MM-dd'));
        setEndDate(format(endOfMonth(lastMonth), 'yyyy-MM-dd'));
        break;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
      </div>

      {/* Date Range Selection */}
      <Card title="Report Period">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <Button onClick={fetchReport} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Generate Report'}
          </Button>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setQuickRange('today')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full"
          >
            Today
          </button>
          <button
            onClick={() => setQuickRange('week')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full"
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setQuickRange('month')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full"
          >
            This Month
          </button>
          <button
            onClick={() => setQuickRange('lastMonth')}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full"
          >
            Last Month
          </button>
        </div>
      </Card>

      {report && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <div className="flex items-center">
                <div className="bg-green-500 p-3 rounded-lg text-white">
                  <CurrencyRupeeIcon className="h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(report.totalRevenue)}</p>
                </div>
              </div>
            </Card>
            <Card>
              <div className="flex items-center">
                <div className="bg-blue-500 p-3 rounded-lg text-white">
                  <DocumentTextIcon className="h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Consultation Revenue</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(report.consultationRevenue)}</p>
                </div>
              </div>
            </Card>
            <Card>
              <div className="flex items-center">
                <div className="bg-purple-500 p-3 rounded-lg text-white">
                  <BanknotesIcon className="h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Lab Test Revenue</p>
                  <p className="text-2xl font-bold text-purple-600">{formatCurrency(report.labTestRevenue)}</p>
                </div>
              </div>
            </Card>
            <Card>
              <div className="flex items-center">
                <div className="bg-orange-500 p-3 rounded-lg text-white">
                  <CreditCardIcon className="h-8 w-8" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">Total Transactions</p>
                  <p className="text-2xl font-bold text-orange-600">{report.totalTransactions}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Payment Method Breakdown */}
          <Card title="Payment Method Breakdown">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="p-4 bg-green-50 rounded-lg text-center">
                <p className="text-xl font-bold text-green-600">{formatCurrency(report.cashPayments)}</p>
                <p className="text-sm text-gray-500">Cash</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg text-center">
                <p className="text-xl font-bold text-blue-600">{formatCurrency(report.cardPayments)}</p>
                <p className="text-sm text-gray-500">Card</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg text-center">
                <p className="text-xl font-bold text-purple-600">{formatCurrency(report.upiPayments)}</p>
                <p className="text-sm text-gray-500">UPI</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg text-center">
                <p className="text-xl font-bold text-orange-600">{formatCurrency(report.netBankingPayments)}</p>
                <p className="text-sm text-gray-500">Net Banking</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg text-center">
                <p className="text-xl font-bold text-pink-600">{formatCurrency(report.walletPayments)}</p>
                <p className="text-sm text-gray-500">Wallet</p>
              </div>
            </div>
          </Card>

          {/* Payment Status */}
          <Card title="Payment Status">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-xl font-bold text-green-600">{formatCurrency(report.completedPayments)}</p>
                <p className="text-sm text-gray-500">Completed ({report.completedTransactions} txns)</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-xl font-bold text-yellow-600">{formatCurrency(report.pendingPayments)}</p>
                <p className="text-sm text-gray-500">Pending ({report.pendingTransactions} txns)</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-xl font-bold text-red-600">{formatCurrency(report.refundedPayments)}</p>
                <p className="text-sm text-gray-500">Refunded ({report.refundedTransactions} txns)</p>
              </div>
            </div>
          </Card>

          {/* Department Revenue */}
          <Card title="Department Revenue">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Appointments
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {report.departmentRevenue.map((dept) => (
                    <tr key={dept.departmentId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {dept.departmentName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dept.totalAppointments}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                        {formatCurrency(dept.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Doctor Revenue */}
          <Card title="Doctor Revenue">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Doctor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Total Appts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Completed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {report.doctorRevenue.map((doc) => (
                    <tr key={doc.doctorId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        Dr. {doc.doctorName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doc.departmentName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doc.totalAppointments}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doc.completedAppointments}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                        {formatCurrency(doc.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Daily Revenue Trend */}
          <Card title="Daily Revenue Trend">
            <div className="space-y-2">
              {Object.entries(report.dailyRevenue).map(([date, amount]) => (
                <div key={date} className="flex items-center">
                  <span className="w-16 text-sm text-gray-500">{date}</span>
                  <div className="flex-1 mx-2">
                    <div
                      className="bg-green-500 h-6 rounded"
                      style={{
                        width: `${Math.max(5, (amount / Math.max(...Object.values(report.dailyRevenue), 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="w-24 text-sm text-gray-900 text-right">
                    {formatCurrency(amount)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {!report && !loading && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Select a date range and click "Generate Report" to view financial data.</p>
        </div>
      )}
    </div>
  );
}
