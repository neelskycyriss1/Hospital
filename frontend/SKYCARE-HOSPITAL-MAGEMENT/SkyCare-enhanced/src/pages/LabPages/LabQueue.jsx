import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const INITIAL_ORDERS = [
  { id:'LO-2041', patient:'Arjun Sharma',   mrn:'MR2686286643', age:34, doctor:'Dr. Rajesh Sharma',   test:'Blood Glucose Fasting', category:'Biochemistry', priority:'urgent', ordered:'09:15', fasting:true,  status:'sample-collected', notes:'Patient is diabetic' },
  { id:'LO-2042', patient:'Priya Patel',    mrn:'MR3891024517', age:28, doctor:'Dr. Priya Patel',     test:'Complete Blood Count',  category:'Haematology',  priority:'normal', ordered:'09:30', fasting:false, status:'pending',           notes:'' },
  { id:'LO-2043', patient:'Rohan Mehta',    mrn:'MR5012839274', age:45, doctor:'Dr. Venkat Reddy',    test:'Liver Function Test',   category:'Biochemistry', priority:'normal', ordered:'09:45', fasting:true,  status:'in-progress',       notes:'Fasting confirmed' },
  { id:'LO-2044', patient:'Sunita Reddy',   mrn:'MR7823610059', age:52, doctor:'Dr. Amit Kumar',      test:'HbA1c',                 category:'Biochemistry', priority:'urgent', ordered:'10:00', fasting:false, status:'pending',           notes:'Follow-up diabetes check' },
  { id:'LO-2045', patient:'Vikram Singh',   mrn:'MR1029384756', age:39, doctor:'Dr. Rajesh Sharma',   test:'TSH',                   category:'Endocrine',    priority:'normal', ordered:'10:20', fasting:false, status:'sample-collected', notes:'' },
  { id:'LO-2046', patient:'Anita Nair',     mrn:'MR6574839201', age:31, doctor:'Dr. Harpreet Singh',  test:'Kidney Function Test',  category:'Biochemistry', priority:'normal', ordered:'10:35', fasting:false, status:'pending',           notes:'' },
  { id:'LO-2047', patient:'Kiran Bose',     mrn:'MR9087654321', age:55, doctor:'Dr. Neha Mehta',      test:'Chest X-Ray',           category:'Imaging',      priority:'normal', ordered:'11:00', fasting:false, status:'pending',           notes:'Pain on breathing' },
  { id:'LO-2048', patient:'Meena Rao',      mrn:'MR1122334455', age:42, doctor:'Dr. Anita Gupta',     test:'Free T4',               category:'Endocrine',    priority:'normal', ordered:'11:15', fasting:false, status:'pending',           notes:'' },
];

const STATUS_META = {
  'pending':          { label:'Pending',          color:'#D97706', bg:'#FFFBEB', next:'sample-collected' },
  'sample-collected': { label:'Sample Collected', color:'#6366F1', bg:'#EEF2FF', next:'in-progress'      },
  'in-progress':      { label:'In Progress',      color:'#06B6D4', bg:'#CFFAFE', next:'completed'        },
  'completed':        { label:'Completed',        color:'#059669', bg:'#ECFDF5', next:null               },
};

const NEXT_ACTION = {
  'pending':          'Mark Sample Collected',
  'sample-collected': 'Start Processing',
  'in-progress':      'Mark Completed',
};

function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META['pending'];
  return <span style={{ padding:'3px 10px',borderRadius:20,fontSize:10,fontWeight:700,background:m.bg,color:m.color,display:'inline-block',whiteSpace:'nowrap' }}>{m.label}</span>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:500,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function LabQueue({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const STATUS_FILTERS = [
    { key:'all',              label:'All Orders', count: orders.length },
    { key:'pending',          label:'Pending',    count: orders.filter(o=>o.status==='pending').length },
    { key:'sample-collected', label:'Collected',  count: orders.filter(o=>o.status==='sample-collected').length },
    { key:'in-progress',      label:'Processing', count: orders.filter(o=>o.status==='in-progress').length },
    { key:'completed',        label:'Completed',  count: orders.filter(o=>o.status==='completed').length },
  ];

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const ms = !q || o.patient.toLowerCase().includes(q) || o.mrn.toLowerCase().includes(q) || o.test.toLowerCase().includes(q) || o.id.toLowerCase().includes(q);
    const mf = statusFilter==='all' || o.status===statusFilter;
    return ms && mf;
  });

  const advanceStatus = (id) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const next = STATUS_META[o.status]?.next;
      if (!next) return o;
      return { ...o, status: next };
    }));
    const o = orders.find(x=>x.id===id);
    if (o) {
      const next = STATUS_META[o.status]?.next;
      if (next==='completed') {
        showToast('Test marked as completed. Please upload results.', 'success');
        setSelected(null);
        setPage('lab-results');
      } else {
        showToast('Status updated successfully', 'success');
        setSelected(null);
      }
    }
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Lab Order Queue</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>{orders.filter(o=>o.status!=='completed').length} active orders</p>
        </div>
        <button onClick={()=>setPage('lab-results')} style={{ padding:'9px 16px',borderRadius:9,border:'none',background:'#7C3AED',color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer',boxShadow:'0 4px 14px rgba(124,58,237,.35)' }}>
          📤 Upload Results
        </button>
      </div>

      {/* Search */}
      <div style={{ background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,marginBottom:12 }}>
        <span style={{ fontSize:16 }}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by patient name, MRN, test, or order ID..." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',background:'transparent' }} />
      </div>

      {/* Status filter tabs */}
      <div style={{ display:'flex',gap:6,marginBottom:16,flexWrap:'wrap' }}>
        {STATUS_FILTERS.map(f=>(
          <button key={f.key} onClick={()=>setStatusFilter(f.key)} style={{
            padding:'7px 14px',borderRadius:9,border:'1.5px solid '+(statusFilter===f.key?C.primary:C.border),
            background:statusFilter===f.key?C.primaryLight:'#fff',color:statusFilter===f.key?C.primary:C.text,
            fontFamily:'inherit',fontWeight:700,fontSize:11,cursor:'pointer',display:'flex',alignItems:'center',gap:5,
          }}>
            {f.label}
            <span style={{ padding:'0px 6px',borderRadius:20,fontSize:10,background:statusFilter===f.key?C.primary:'#E2E8F0',color:statusFilter===f.key?'#fff':C.textMuted,fontWeight:800 }}>{f.count}</span>
          </button>
        ))}
      </div>

      {/* Orders table */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'80px 2fr 1fr 110px 100px 110px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Order / Test','Status']:['Order ID','Patient / Test','Doctor','Priority','Status','Action']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
        </div>

        {filtered.length===0 && <div style={{ padding:'40px',textAlign:'center',color:C.textMuted,fontSize:13 }}>No orders found</div>}

        {filtered.map((o, i) => (
          <div key={o.id} style={{
            display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'80px 2fr 1fr 110px 100px 110px',
            alignItems:'center',gap:12,padding:'12px 16px',
            borderBottom:i<filtered.length-1?'1px solid '+C.borderLight:'none',
            cursor:'pointer',transition:'background .15s',
          }}
          onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          onClick={()=>setSelected(o)}
          >
            {!isMobile && (
              <div>
                <p style={{ margin:0,fontSize:11,fontWeight:700,color:C.textMuted,fontFamily:'monospace' }}>{o.id}</p>
                <p style={{ margin:'2px 0 0',fontSize:10,color:C.textMuted }}>{o.ordered}</p>
              </div>
            )}
            <div style={{ overflow:'hidden' }}>
              <div style={{ display:'flex',alignItems:'center',gap:6,flexWrap:'wrap' }}>
                <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.text }}>{o.patient}</p>
                {o.priority==='urgent' && <span style={{ fontSize:9,fontWeight:700,padding:'1px 7px',borderRadius:20,background:'#FFF1F2',color:'#E11D48' }}>🚨 URGENT</span>}
              </div>
              <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>{o.test}</p>
              {isMobile && <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{o.id} · {o.ordered}</p>}
            </div>
            {!isMobile && <p style={{ margin:0,fontSize:11,color:C.textMuted }}>{o.doctor}</p>}
            {!isMobile && (
              <div style={{ display:'flex',alignItems:'center',gap:6 }}>
                {o.fasting && <span style={{ fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:20,background:'#FFFBEB',color:'#D97706' }}>Fasting</span>}
              </div>
            )}
            <StatusBadge status={o.status} />
            {!isMobile && o.status!=='completed' && (
              <button onClick={e=>{ e.stopPropagation(); advanceStatus(o.id); }} style={{
                padding:'5px 10px',borderRadius:8,border:'1.5px solid '+C.primary,background:C.primaryLight,
                color:C.primary,fontFamily:'inherit',fontWeight:700,fontSize:10,cursor:'pointer',whiteSpace:'nowrap',
              }}>{NEXT_ACTION[o.status]}</button>
            )}
            {!isMobile && o.status==='completed' && (
              <span style={{ fontSize:11,color:'#059669',fontWeight:700 }}>✓ Done</span>
            )}
          </div>
        ))}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <Modal title={'Order: ' + selected.id} onClose={()=>setSelected(null)}>
          <div style={{ padding:'18px 20px' }}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16 }}>
              {[
                ['Patient',    selected.patient],
                ['MRN',        selected.mrn],
                ['Age',        selected.age + ' years'],
                ['Test',       selected.test],
                ['Category',   selected.category],
                ['Ordered by', selected.doctor],
                ['Time',       selected.ordered],
                ['Fasting',    selected.fasting ? 'Required ⚠️' : 'Not Required'],
              ].map(([l,v])=>(
                <div key={l} style={{ padding:'9px 12px',background:'#F8FAFC',borderRadius:9 }}>
                  <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{l}</p>
                  <p style={{ margin:'3px 0 0',fontSize:13,fontWeight:700,color:C.text }}>{v}</p>
                </div>
              ))}
            </div>
            {selected.notes && (
              <div style={{ padding:'10px 12px',background:'#FFFBEB',borderRadius:9,marginBottom:16,border:'1px solid #FDE68A' }}>
                <p style={{ margin:0,fontSize:11,fontWeight:700,color:'#92400E' }}>📝 Notes</p>
                <p style={{ margin:'3px 0 0',fontSize:12,color:'#92400E' }}>{selected.notes}</p>
              </div>
            )}
            <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:16 }}>
              <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text }}>Current Status:</p>
              <StatusBadge status={selected.status} />
            </div>
            <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
              <button onClick={()=>setSelected(null)} style={{ padding:'9px 18px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Close</button>
              {selected.status !== 'completed' && (
                <button onClick={()=>advanceStatus(selected.id)} style={{ padding:'9px 18px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>
                  {NEXT_ACTION[selected.status]}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
