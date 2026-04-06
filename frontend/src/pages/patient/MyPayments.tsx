import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { paymentService } from '../../services/paymentService';
import { Payment, PaymentStatus, PaymentMethod } from '../../types';
import { C } from '../../utils/uiConstants';
import Icon from '../../components/ui/Icon';
import RichButton from '../../components/ui/RichButton';
import RichCard from '../../components/ui/RichCard';
import { Badge, StatCard, EmptyState } from '../../components/ui/SharedUI';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const getPaymentMethodLabel = (method: PaymentMethod) => {
  switch (method) {
    case PaymentMethod.CASH: return 'Cash';
    case PaymentMethod.CARD: return 'Card';
    case PaymentMethod.UPI: return 'UPI';
    case PaymentMethod.NET_BANKING: return 'Net Banking';
    case PaymentMethod.WALLET: return 'Wallet';
    default: return method;
  }
};

const statusConfig: Record<string, { label: string; bg: string; color: string; border: string; icon: string }> = {
  [PaymentStatus.PENDING]:   { label: 'Pending',  bg: '#FEF3C7', color: '#92400E', border: C.warning,  icon: 'clock' },
  [PaymentStatus.COMPLETED]: { label: 'Paid',     bg: '#D1FAE5', color: '#065F46', border: C.success,  icon: 'check' },
  [PaymentStatus.FAILED]:    { label: 'Failed',   bg: '#FEE2E2', color: '#991B1B', border: C.danger,   icon: 'x' },
  [PaymentStatus.REFUNDED]:  { label: 'Refunded', bg: '#DBEAFE', color: '#1E40AF', border: C.primaryMid, icon: 'clock' },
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
      printWindow.document.write(`<html><head><title>Invoice - ${payment.transactionId || payment.id}</title>
        <style>body{font-family:Arial,sans-serif;padding:20px}.header{text-align:center;margin-bottom:30px}.amount{font-size:24px;font-weight:bold;margin:20px 0}.status{padding:5px 10px;border-radius:4px;display:inline-block}.paid{background:#D1FAE5;color:#065F46}.pending{background:#FEF3C7;color:#92400E}.footer{margin-top:40px;text-align:center;font-size:12px;color:#666}</style>
        </head><body><div class="header"><h1>Hospital Invoice</h1><p>Transaction ID: ${payment.transactionId || 'N/A'}</p></div>
        <p><strong>Date:</strong> ${payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : new Date(payment.createdAt).toLocaleDateString()}</p>
        <p><strong>Patient:</strong> ${payment.patientName}</p><p><strong>Description:</strong> ${payment.description || 'Medical Services'}</p>
        <p><strong>Payment Method:</strong> ${getPaymentMethodLabel(payment.paymentMethod)}</p>
        <div class="amount">Amount: ₹${payment.amount.toLocaleString('en-IN')}</div>
        <p><span class="status ${payment.status === PaymentStatus.COMPLETED ? 'paid' : 'pending'}">${payment.status === PaymentStatus.COMPLETED ? 'PAID' : 'PENDING'}</span></p>
        <div class="footer"><p>Thank you for choosing our hospital.</p><p>This is a computer-generated invoice.</p></div></body></html>`);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const getTypeIcon = (payment: Payment): string => {
    if (payment.labOrderId) return 'lab';
    return 'stethoscope';
  };

  const filters: { key: 'all' | 'pending' | 'completed'; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'completed', label: 'Paid' },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, color: C.text }}>My Payments</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>
          Track your invoices, pending dues, and payment history
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard
          label="Pending Amount"
          value={`₹${pendingTotal.toLocaleString('en-IN')}`}
          iconName="clock"
          color={C.warning}
          bg="#FEF3C7"
        />
        <StatCard
          label="Paid Amount"
          value={`₹${completedTotal.toLocaleString('en-IN')}`}
          iconName="check"
          color={C.success}
          bg="#D1FAE5"
        />
        <StatCard
          label="Total Invoices"
          value={payments.length}
          iconName="fileText"
          color={C.primary}
          bg={C.primaryLight}
        />
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {filters.map(f => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); setPage(0); }}
              style={{
                padding: '8px 20px',
                borderRadius: 24,
                fontSize: 13,
                fontWeight: 700,
                border: active ? 'none' : `1.5px solid ${C.border}`,
                background: active
                  ? `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`
                  : '#fff',
                color: active ? '#fff' : C.textMuted,
                cursor: 'pointer',
                transition: 'all .2s',
                boxShadow: active ? '0 4px 12px rgba(30,64,175,.25)' : 'none',
                fontFamily: 'inherit',
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Payment List */}
      {payments.length === 0 ? (
        <RichCard style={{ padding: 24 }}>
          <EmptyState
            iconName="payment"
            title="No payments found"
            subtitle="Your payment history will appear here once transactions are made"
          />
        </RichCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {payments.map(payment => {
            const sc = statusConfig[payment.status] || statusConfig[PaymentStatus.PENDING];
            const isExpanded = expandedPayment === payment.id;
            const typeIcon = getTypeIcon(payment);

            return (
              <RichCard
                key={payment.id}
                style={{
                  borderLeft: `4px solid ${sc.border}`,
                  overflow: 'hidden',
                  transition: 'box-shadow .2s',
                }}
              >
                {/* Main Row */}
                <div
                  onClick={() => setExpandedPayment(isExpanded ? null : payment.id)}
                  style={{
                    padding: '16px 20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  {/* Type Icon */}
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: sc.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={typeIcon} size={20} color={sc.color} />
                  </div>

                  {/* Description & Date */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      {payment.description || 'Medical Services'}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <Icon name="calendar" size={13} color={C.textMuted} />
                      <span style={{ fontSize: 12, color: C.textMuted }}>
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </span>
                      {payment.transactionId && (
                        <span style={{ fontSize: 11, color: '#94A3B8', marginLeft: 6 }}>
                          Txn: {payment.transactionId}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Amount & Badge */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ margin: 0, fontSize: 18, fontWeight: 900, color: C.text }}>
                      ₹{payment.amount.toLocaleString('en-IN')}
                    </p>
                    <Badge bg={sc.bg} color={sc.color} style={{ marginTop: 6 }}>
                      {sc.label}
                    </Badge>
                  </div>

                  {/* Chevron */}
                  <div
                    style={{
                      marginLeft: 4,
                      transition: 'transform .2s',
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  >
                    <Icon name="chevronRight" size={16} color={C.textMuted} />
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div
                    style={{
                      padding: '0 20px 18px',
                      borderTop: `1px solid ${C.border}`,
                      marginTop: 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: 16,
                        paddingTop: 16,
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                          Payment Method
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                          <Icon name="creditCard" size={15} color={C.textMuted} />
                          <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>
                            {getPaymentMethodLabel(payment.paymentMethod)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                          Currency
                        </p>
                        <p style={{ margin: '6px 0 0', fontSize: 13, fontWeight: 700, color: C.text }}>
                          {payment.currency}
                        </p>
                      </div>
                      {payment.appointmentId && (
                        <div>
                          <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                            Related To
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                            <Icon name="stethoscope" size={15} color={C.accent} />
                            <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>Consultation</span>
                          </div>
                        </div>
                      )}
                      {payment.labOrderId && (
                        <div>
                          <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '.5px' }}>
                            Related To
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                            <Icon name="lab" size={15} color={C.purple} />
                            <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>Lab Tests</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Print Button for completed */}
                    {payment.status === PaymentStatus.COMPLETED && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                        <RichButton
                          variant="secondary"
                          size="sm"
                          iconLeft="print"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrint(payment);
                          }}
                        >
                          Print Invoice
                        </RichButton>
                      </div>
                    )}
                  </div>
                )}
              </RichCard>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginTop: 28,
          }}
        >
          <RichButton
            variant="ghost"
            size="sm"
            iconLeft="chevronLeft"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
          >
            Previous
          </RichButton>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textMuted }}>
            Page {page + 1} of {totalPages}
          </span>
          <RichButton
            variant="ghost"
            size="sm"
            iconRight="chevronRight"
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </RichButton>
        </div>
      )}
    </div>
  );
}
