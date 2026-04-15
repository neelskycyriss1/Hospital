import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import Card   from '../../components/ui/Card';
import Icon   from '../../components/ui/Icon';
import Button from '../../components/ui/Button';
import { Badge, StatCard, EmptyState, Modal } from '../../components/ui/SharedUI';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLE = {
  Pending: { bg: '#FEF3C7', color: '#92400E' },
  Paid:    { bg: '#D1FAE5', color: '#065F46' },
};
const TYPE_STYLE = {
  consultation: { icon: 'stethoscope', color: '#6366F1', bg: '#EEF2FF' },
  lab:          { icon: 'lab',         color: '#7C3AED', bg: '#F5F3FF' },
};
const INITIAL_PAYMENTS = [
  { id: 1, desc: 'Consultation – Dr. Venkat Reddy', date: '2026-03-28', amount: 1000, status: 'Pending', type: 'consultation' },
  { id: 2, desc: 'Lab Tests – CBC & Lipid Profile',  date: '2026-03-10', amount: 750,  status: 'Paid',    type: 'lab'          },
  { id: 3, desc: 'Consultation – Dr. Amit Kumar',    date: '2026-03-05', amount: 800,  status: 'Paid',    type: 'consultation' },
  { id: 4, desc: 'HbA1c + TFT Lab Tests',            date: '2026-03-18', amount: 600,  status: 'Pending', type: 'lab'          },
];

export default function Payments() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const { showToast } = useToast();
  const [payments,  setPayments]  = useState(INITIAL_PAYMENTS);
  const [tab,       setTab]       = useState('All');
  const [payModal,  setPayModal]  = useState(null);
  const [payMethod, setPayMethod] = useState('card');

  const filtered = tab === 'All' ? payments : payments.filter(p => p.status === tab);
  const pending  = payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
  const paid     = payments.filter(p => p.status === 'Paid'   ).reduce((s, p) => s + p.amount, 0);

  const confirmPay = () => {
    setPayments(prev => prev.map(p => p.id === payModal.id ? { ...p, status: 'Paid' } : p));
    setPayModal(null);
    showToast('Payment successful! 🎉', 'success');
  };

  const TAB_COLORS = { All: C.primary, Pending: C.warning, Paid: C.success };

  return (
    <div style={{ padding: pad, width: '100%', boxSizing: 'border-box' }}>

      {/* Pay modal */}
      {payModal && (
        <Modal title="Complete Payment" onClose={() => setPayModal(null)}>
          <div style={{ textAlign: 'center', marginBottom: isMobile ? 14 : 22 }}>
            <div style={{
              width: 68, height: 68, borderRadius: '50%',
              background: 'linear-gradient(135deg, #EEF2FF, #C7D2FE)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 4px 16px rgba(30,64,175,.15)',
            }}>
              <Icon name="creditCard" color={C.primary} size={28} />
            </div>
            <p style={{ margin: 0, fontSize: 13, color: C.textMuted }}>{payModal.desc}</p>
            <p style={{ margin: '8px 0 0', fontSize: 'clamp(26px, 5vw, 38px)', fontWeight: 900, color: C.primary }}>
              ₹{payModal.amount.toLocaleString()}
            </p>
          </div>

          <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: 'uppercase', letterSpacing: .7 }}>
            Select Payment Method
          </p>
          <div style={{ display: 'flex', gap: 10, marginBottom: isMobile ? 14 : 22 }}>
            {[
              { k: 'card', lbl: 'Card',    icon: 'creditCard' },
              { k: 'upi',  lbl: 'UPI',     icon: 'phone'      },
              { k: 'cash', lbl: 'Counter', icon: 'payment'    },
            ].map(m => (
              <div
                key={m.k}
                onClick={() => setPayMethod(m.k)}
                style={{
                  flex: 1, padding: '14px 8px',
                  border: `2px solid ${payMethod === m.k ? C.primary : C.border}`,
                  borderRadius: 12, cursor: 'pointer', textAlign: 'center',
                  background: payMethod === m.k ? C.primaryLight : '#fff',
                  transition: 'all .15s',
                  boxShadow: payMethod === m.k ? '0 4px 12px rgba(30,64,175,.15)' : 'none',
                }}
              >
                <Icon name={m.icon} size={18} color={payMethod === m.k ? C.primary : C.textMuted} />
                <p style={{ margin: '6px 0 0', fontSize: 11, fontWeight: 700, color: payMethod === m.k ? C.primary : C.textMuted }}>
                  {m.lbl}
                </p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button variant="ghost" fullWidth onClick={() => setPayModal(null)}>Cancel</Button>
            <Button fullWidth iconLeft="check" onClick={confirmPay}>
              Pay ₹{payModal.amount.toLocaleString()}
            </Button>
          </div>
        </Modal>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: C.text }}>My Payments</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: C.textMuted }}>Manage and track your billing history</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))', gap: isMobile ? 10 : 14, marginBottom: isMobile ? 14 : 20 }}>
        <StatCard label="Pending Amount"  value={`₹${pending.toLocaleString()}`} iconName="clock"    color={C.warning} bg="#FFFBEB" trend={`${payments.filter(p=>p.status==='Pending').length} invoices`} />
        <StatCard label="Paid Amount"     value={`₹${paid.toLocaleString()}`}    iconName="check"    color={C.success} bg="#D1FAE5" trend="All cleared"  />
        <StatCard label="Total Invoices"  value={payments.length}                  iconName="fileText" color={C.accent}  bg="#ECFEFF" trend="This year" />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {['All', 'Pending', 'Paid'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 20px', borderRadius: 20,
              border: `1.5px solid ${tab === t ? TAB_COLORS[t] : C.border}`,
              background: tab === t ? TAB_COLORS[t] : '#fff',
              color: tab === t ? '#fff' : C.textMuted,
              fontWeight: 700, fontSize: 12, cursor: 'pointer',
              fontFamily: 'inherit', transition: 'all .15s',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0
          ? (
            <Card style={{ padding: 'clamp(14px,2vw,24px)' }}>
              <EmptyState iconName="payment" title="No payments found" />
            </Card>
          )
          : filtered.map(p => {
            const sc = STATUS_STYLE[p.status];
            const tc = TYPE_STYLE[p.type] || TYPE_STYLE.consultation;
            return (
              <div
                key={p.id}
                style={{
                  background: '#fff',
                  border: `1px solid ${C.border}`,
                  borderLeft: `4px solid ${p.status === 'Pending' ? C.warning : C.success}`,
                  borderRadius: 14, padding: 'clamp(14px, 2vw, 18px) clamp(14px, 2vw, 20px)',
                  display: 'flex', alignItems: 'center', gap: 16,
                  boxShadow: '0 2px 8px rgba(0,0,0,.04)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 13,
                  background: tc.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon name={tc.icon} color={tc.color} size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.text }}>{p.desc}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: C.textMuted }}>📅 {p.date}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                  <p style={{ margin: 0, fontWeight: 900, fontSize: 18, color: C.text }}>₹{p.amount.toLocaleString()}</p>
                  <Badge bg={sc.bg} color={sc.color}>{p.status}</Badge>
                  {p.status === 'Pending' && (
                    <Button size="sm" iconLeft="creditCard" onClick={() => setPayModal(p)}>Pay Now</Button>
                  )}
                  {p.status === 'Paid' && (
                    <Button size="sm" variant="secondary" iconLeft="download"
                      onClick={() => showToast('Invoice downloaded!', 'success')}>
                      Invoice
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
