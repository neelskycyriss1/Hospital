import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';
import { PHARMACY_ORDERS } from '../../utils/pharmacyConstants';

const ORDER_STATUS = {
  pending:    { label:'Pending',    bg:'#FEF3C7', color:'#D97706', next:'processing', nextLabel:'Start Processing' },
  processing: { label:'Processing', bg:'#CFFAFE', color:'#0891B2', next:'ready',      nextLabel:'Mark Ready'       },
  ready:      { label:'Ready',      bg:'#D1FAE5', color:'#059669', next:'dispensed',  nextLabel:'Dispense'         },
  dispensed:  { label:'Dispensed',  bg:'#EEF2FF', color:'#6366F1', next:null,         nextLabel:null               },
};

function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || ORDER_STATUS.pending;
  return (
    <span style={{ padding:'3px 10px', borderRadius:20, fontSize:10, fontWeight:700, background:s.bg, color:s.color, display:'inline-block', whiteSpace:'nowrap' }}>
      {s.label}
    </span>
  );
}

function OrderDetailModal({ order, onClose, onAdvance }) {
  const [note, setNote] = useState('');
  const st = ORDER_STATUS[order.status];
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,.55)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:16, backdropFilter:'blur(4px)' }}>
      <div style={{ background:'#fff', borderRadius:20, width:'100%', maxWidth:500, maxHeight:'calc(100vh - 32px)', overflowY:'auto', boxShadow:'0 24px 60px rgba(0,0,0,.2)' }}>
        <div style={{ padding:'18px 20px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, background:'#fff', borderRadius:'20px 20px 0 0' }}>
          <div>
            <h3 style={{ margin:0, fontSize:16, fontWeight:800, color:C.text }}>{order.id}</h3>
            <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{order.time} · {order.doctor}</p>
          </div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:'none', background:'#F1F5F9', cursor:'pointer', fontSize:16, display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
        </div>
        <div style={{ padding:20 }}>
          {order.priority === 'urgent' && (
            <div style={{ background:'#FFF1F2', border:'1.5px solid #FCA5A5', borderRadius:10, padding:'10px 14px', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:18 }}>🚨</span>
              <p style={{ margin:0, fontSize:13, fontWeight:700, color:'#DC2626' }}>Urgent Order — Priority Processing Required</p>
            </div>
          )}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
            {[['Patient',order.patient],['MRN',order.mrn],['Doctor',order.doctor],['Order Time',order.time],['Payment',order.payment==='paid'?'✅ Paid':'⏳ Pending'],['Total','₹'+order.total]].map(([l,v]) => (
              <div key={l} style={{ padding:'9px 12px', background:'#F8FAFC', borderRadius:9 }}>
                <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase' }}>{l}</p>
                <p style={{ margin:'3px 0 0', fontSize:13, fontWeight:700, color:C.text }}>{v}</p>
              </div>
            ))}
          </div>
          <div style={{ marginBottom:16 }}>
            <p style={{ margin:'0 0 8px', fontSize:12, fontWeight:700, color:C.text }}>Prescribed Medicines</p>
            {order.items.map((item, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px', background:'#F8FAFC', borderRadius:8, marginBottom:6 }}>
                <span style={{ fontSize:14 }}>💊</span>
                <p style={{ margin:0, fontSize:12, fontWeight:600, color:C.text }}>{item}</p>
              </div>
            ))}
          </div>
          <div style={{ marginBottom:16 }}>
            <p style={{ margin:'0 0 5px', fontSize:11, fontWeight:700, color:C.textMuted }}>Pharmacist Notes (Optional)</p>
            <textarea value={note} onChange={e=>setNote(e.target.value)} rows={2} placeholder="Add dispensing notes..."
              style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', resize:'none', outline:'none', boxSizing:'border-box' }} />
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
            <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>Status:</p>
            <StatusBadge status={order.status} />
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button onClick={onClose} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Close</button>
            {st.next && (
              <button onClick={() => onAdvance(order.id, st.next)} style={{ padding:'9px 18px', borderRadius:9, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(5,150,105,.3)' }}>
                {st.nextLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PharmacyOrders() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [orders, setOrders] = useState(PHARMACY_ORDERS);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const STATUS_TABS = [
    { key:'all',       label:'All',        count:orders.length },
    { key:'pending',   label:'Pending',    count:orders.filter(o=>o.status==='pending').length },
    { key:'processing',label:'Processing', count:orders.filter(o=>o.status==='processing').length },
    { key:'ready',     label:'Ready',      count:orders.filter(o=>o.status==='ready').length },
    { key:'dispensed', label:'Dispensed',  count:orders.filter(o=>o.status==='dispensed').length },
  ];

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const ms = !q || o.patient.toLowerCase().includes(q) || o.id.toLowerCase().includes(q) || o.mrn.toLowerCase().includes(q) || o.doctor.toLowerCase().includes(q);
    const mf = statusFilter === 'all' || o.status === statusFilter;
    return ms && mf;
  });

  const handleAdvance = (id, nextStatus) => {
    setOrders(prev => prev.map(o => o.id===id ? {...o, status:nextStatus} : o));
    const labels = { processing:'Processing', ready:'Ready for collection', dispensed:'Dispensed ✅' };
    showToast(`Order ${labels[nextStatus]}`, 'success');
    setSelected(null);
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Pharmacy Orders</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>{orders.filter(o=>o.status!=='dispensed').length} active orders to process</p>
        </div>
        <div style={{ padding:'6px 14px', background:'#ECFDF5', borderRadius:20, fontSize:13, fontWeight:700, color:'#059669' }}>
          {orders.length} Total Today
        </div>
      </div>

      {/* Search */}
      <div style={{ position:'relative', marginBottom:14 }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by patient name, order ID, doctor..."
          style={{ width:'100%', padding:'12px 14px 12px 40px', border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:13, fontFamily:'inherit', background:'#fff', boxSizing:'border-box', outline:'none' }} />
        <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:16 }}>🔍</span>
      </div>

      {/* Status Tabs */}
      <div style={{ display:'flex', gap:0, marginBottom:18, background:'#fff', border:`1px solid ${C.border}`, borderRadius:10, width:'fit-content', overflow:'hidden', flexWrap:'wrap' }}>
        {STATUS_TABS.map(t => (
          <button key={t.key} onClick={() => setStatusFilter(t.key)} style={{
            padding: isMobile ? '8px 12px' : '9px 18px',
            background: statusFilter===t.key ? '#059669' : 'transparent',
            color: statusFilter===t.key ? '#fff' : C.textMuted,
            border:'none', cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:isMobile?11:13, transition:'all .15s',
            display:'flex', alignItems:'center', gap:6,
          }}>
            {t.label}
            <span style={{ padding:'1px 7px', borderRadius:20, fontSize:10, background:statusFilter===t.key?'rgba(255,255,255,.25)':'#F1F5F9', color:statusFilter===t.key?'#fff':C.textMuted, fontWeight:800 }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Orders */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {filtered.length === 0 && (
          <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, padding:'40px', textAlign:'center', color:C.textMuted }}>
            <p style={{ margin:'0 0 4px', fontSize:16 }}>📭</p>
            <p style={{ margin:0, fontSize:13, fontWeight:600 }}>No orders found</p>
          </div>
        )}
        {filtered.map(o => {
          const st = ORDER_STATUS[o.status];
          return (
            <div key={o.id} onClick={() => setSelected(o)} style={{
              background:'#fff', borderRadius:14, border:`1.5px solid ${o.priority==='urgent'?'#FCA5A5':C.border}`,
              padding:isMobile?'12px 14px':'14px 18px', cursor:'pointer', transition:'all .18s',
              boxShadow: o.priority==='urgent' ? '0 4px 16px rgba(220,38,38,.1)' : '0 2px 8px rgba(0,0,0,.04)',
              display:'flex', alignItems:'center', gap:14, flexWrap:'wrap',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.1)'; e.currentTarget.style.transform='translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow=o.priority==='urgent'?'0 4px 16px rgba(220,38,38,.1)':'0 2px 8px rgba(0,0,0,.04)'; e.currentTarget.style.transform='none'; }}
            >
              <div style={{ width:42, height:42, borderRadius:12, background:st.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>💊</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:3 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>{o.patient}</p>
                  {o.priority==='urgent' && <span style={{ fontSize:9, padding:'2px 7px', borderRadius:20, background:'#FFF1F2', color:'#DC2626', fontWeight:700 }}>🚨 URGENT</span>}
                  <p style={{ margin:0, fontSize:11, color:C.textMuted }}>{o.id} · {o.time}</p>
                </div>
                <p style={{ margin:0, fontSize:11, color:C.textMuted, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {o.items[0]}{o.items.length>1?` + ${o.items.length-1} more item${o.items.length>2?'s':''}`:''}</p>
                <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{o.doctor}</p>
              </div>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6, flexShrink:0 }}>
                <StatusBadge status={o.status} />
                <p style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>₹{o.total}</p>
                <span style={{ fontSize:10, fontWeight:600, color:o.payment==='paid'?'#059669':'#D97706' }}>{o.payment==='paid'?'✅ Paid':'⏳ Pending'}</span>
              </div>
              {!isMobile && st.next && (
                <button onClick={e => { e.stopPropagation(); handleAdvance(o.id, st.next); }} style={{
                  padding:'8px 14px', borderRadius:9, border:`1.5px solid #059669`, background:'#ECFDF5',
                  color:'#059669', fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer', whiteSpace:'nowrap', flexShrink:0,
                }}>
                  {st.nextLabel}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {selected && (
        <OrderDetailModal
          order={selected}
          onClose={() => setSelected(null)}
          onAdvance={handleAdvance}
        />
      )}
    </div>
  );
}
