import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { paymentService } from '../../services/paymentService';
import { Payment, PaymentStatus, PaymentMethod } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  CurrencyRupeeIcon,
  DocumentTextIcon,
  CalendarIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ArrowPathIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';

const getStatusBadge = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return <Badge variant="warning">Pending</Badge>;
    case PaymentStatus.COMPLETED:
      return <Badge variant="success">Paid</Badge>;
    case PaymentStatus.FAILED:
      return <Badge variant="danger">Failed</Badge>;
    case PaymentStatus.REFUNDED:
      return <Badge variant="info">Refunded</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

const getPaymentMethodLabel = (method: PaymentMethod) => {
  switch (method) {
    case PaymentMethod.CASH:
      return 'Cash';
    case PaymentMethod.CARD:
      return 'Card';
    case PaymentMethod.UPI:
      return 'UPI';
    case PaymentMethod.NET_BANKING:
      return 'Net Banking';
    case PaymentMethod.WALLET:
      return 'Wallet';
    default:
      return method;
  }
};

const getStatusIcon = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return <ClockIcon className="h-5 w-5 text-yellow-500" />;
    case PaymentStatus.COMPLETED:
      return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
    case PaymentStatus.FAILED:
      return <XCircleIcon className="h-5 w-5 text-red-500" />;
    case PaymentStatus.REFUNDED:
      return <ArrowPathIcon className="h-5 w-5 text-blue-500" />;
    default:
      return null;
  }
};

export default function MyPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [expandedPayment, setExpandedPayment] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      try {
        if (filter === 'pending') {
          const data = await paymentService.getMyPendingPayments();
          setPayments(data);
          setTotalPages(1);
        } else {
          const data = await paymentService.getMyPayments(page, 20);
          if (filter === 'completed') {
            setPayments(data.content.filter(p => p.status === PaymentStatus.COMPLETED));
          } else {
            setPayments(data.content);
          }
          setTotalPages(data.totalPages);
        }
      } catch (error) {
        toast.error('Failed to load payments');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [page, filter]);

  const pendingTotal = payments
    .filter(p => p.status === PaymentStatus.PENDING)
    .reduce((sum, p) => sum + p.amount, 0);

  const completedTotal = payments
    .filter(p => p.status === PaymentStatus.COMPLETED)
    .reduce((sum, p) => sum + p.amount, 0);

  const handlePrint = (payment: Payment) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Invoice - ${payment.transactionId || payment.id}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .invoice-details { margin-bottom: 20px; }
              .invoice-details p { margin: 5px 0; }
              .amount { font-size: 24px; font-weight: bold; margin: 20px 0; }
              .status { padding: 5px 10px; border-radius: 4px; display: inline-block; }
              .paid { background: #D1FAE5; color: #065F46; }
              .pending { background: #FEF3C7; color: #92400E; }
              .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Hospital Invoice</h1>
              <p>Transaction ID: ${payment.transactionId || 'N/A'}</p>
            </div>
            <div class="invoice-details">
              <p><strong>Date:</strong> ${payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : new Date(payment.createdAt).toLocaleDateString()}</p>
              <p><strong>Patient:</strong> ${payment.patientName}</p>
              <p><strong>Description:</strong> ${payment.description || 'Medical Services'}</p>
              <p><strong>Payment Method:</strong> ${getPaymentMethodLabel(payment.paymentMethod)}</p>
            </div>
            <div class="amount">
              Amount: ₹${payment.amount.toLocaleString('en-IN')}
            </div>
            <p>
              <span class="status ${payment.status === PaymentStatus.COMPLETED ? 'paid' : 'pending'}">
                ${payment.status === PaymentStatus.COMPLETED ? 'PAID' : 'PENDING'}
              </span>
            </p>
            <div class="footer">
              <p>Thank you for choosing our hospital.</p>
              <p>This is a computer-generated invoice.</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Payments</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-200 rounded-lg">
              <ClockIcon className="h-6 w-6 text-yellow-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-yellow-700">Pending</p>
              <p className="text-2xl font-bold text-yellow-800">₹{pendingTotal.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center">
            <div className="p-3 bg-green-200 rounded-lg">
              <CheckCircleIcon className="h-6 w-6 text-green-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-green-700">Paid</p>
              <p className="text-2xl font-bold text-green-800">₹{completedTotal.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center">
            <div className="p-3 bg-blue-200 rounded-lg">
              <DocumentTextIcon className="h-6 w-6 text-blue-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-blue-700">Total Invoices</p>
              <p className="text-2xl font-bold text-blue-800">{payments.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => { setFilter('all'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'all'
              ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => { setFilter('pending'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'pending'
              ? 'bg-yellow-100 text-yellow-700 border-b-2 border-yellow-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => { setFilter('completed'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'completed'
              ? 'bg-green-100 text-green-700 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Paid
        </button>
      </div>

      {/* Payments List */}
      {payments.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <CurrencyRupeeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No payments found</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {payments.map((payment) => (
            <Card key={payment.id}>
              <div
                className="cursor-pointer"
                onClick={() => setExpandedPayment(expandedPayment === payment.id ? null : payment.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    {getStatusIcon(payment.status)}
                    <div>
                      <p className="font-medium text-gray-900">
                        {payment.description || 'Medical Services'}
                      </p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        {payment.paidAt
                          ? new Date(payment.paidAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : new Date(payment.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                      </div>
                      {payment.transactionId && (
                        <p className="text-xs text-gray-400 mt-1">
                          Txn: {payment.transactionId}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ₹{payment.amount.toLocaleString('en-IN')}
                    </p>
                    <div className="mt-1">{getStatusBadge(payment.status)}</div>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedPayment === payment.id && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Payment Method</p>
                      <div className="flex items-center mt-1">
                        <CreditCardIcon className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="font-medium">{getPaymentMethodLabel(payment.paymentMethod)}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-gray-500">Currency</p>
                      <p className="font-medium">{payment.currency}</p>
                    </div>
                    {payment.appointmentId && (
                      <div>
                        <p className="text-gray-500">Related To</p>
                        <p className="font-medium">Consultation</p>
                      </div>
                    )}
                    {payment.labOrderId && (
                      <div>
                        <p className="text-gray-500">Related To</p>
                        <p className="font-medium">Lab Tests</p>
                      </div>
                    )}
                  </div>

                  {/* Print Button */}
                  {payment.status === PaymentStatus.COMPLETED && (
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrint(payment);
                        }}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                      >
                        <PrinterIcon className="h-4 w-4 mr-2" />
                        Print Invoice
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && filter === 'all' && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-gray-700">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
