import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useResponsive } from '../../utils/responsive';
import { PHARMACY_ORDERS, MEDICINE_INVENTORY, MOCK_PHARMACY_STAFF } from '../../utils/pharmacyConstants';

const SK = {
  indigo:'#6366F1', indigoLight:'#EEF2FF',
  cyan:'#06B6D4',   cyanLight:'#CFFAFE',
  emerald:'#059669',emeraldLight:'#ECFDF5',
  amber:'#D97706',  amberLight:'#FFFBEB',
  rose:'#E11D48',   roseLight:'#FFF1F2',
  purple:'#7C3AED', purpleLight:'#F5F3FF',
};

const ORDER_STATUS = {
  pending:    { label:'Pending',    bg:'#FEF3C7', color:'#D97706', dot:'#F59E0B' },
  processing: { label:'Processing', bg:'#CFFAFE', color:'#0891B2', dot:'#06B6D4' },
  ready:      { label:'Ready',      bg:'#D1FAE5', color:'#059669', dot:'#10B981' },
  dispensed:  { label:'Dispensed',  bg:'#EEF2FF', color:'#6366F1', dot:'#818CF8' },
};

function StatCard({ icon, label, value, trend, color, bg, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background:'#fff', borderRadius:14, border:`1.5px solid ${hov ? color : C.border}`,
        padding:'14px 16px', display:'flex', alignItems:'center', gap:12,
        cursor: onClick ? 'pointer' : 'default', transition:'all .2s',
        boxShadow: hov ? `0 8px 24px ${color}22` : '0 2px 8px rgba(0,0,0,.04)',
        transform: hov ? 'translateY(-2px)' : 'none',
      }}>
      <div style={{ width:46,height:46,borderRadius:13,background:bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:22 }}>{icon}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{label}</p>
        <p style={{ margin:'3px 0 1px', fontSize:'clamp(20px,2.5vw,26px)', fontWeight:900, color:C.text, lineHeight:1 }}>{value}</p>
        {trend && <p style={{ margin:0, fontSize:10, color, fontWeight:600 }}>{trend}</p>}
      </div>
    </div>
  );
}

export default function PharmacyDashboard({ setPage }) {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = today.toLocaleDateString('en-IN', { weekday: isMobile?'short':'long', year:'numeric', month:isMobile?'short':'long', day:'numeric' });
  const staffName = user?.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : MOCK_PHARMACY_STAFF.name;
  const initials = staffName.split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const pending    = PHARMACY_ORDERS.filter(o => o.status === 'pending').length;
  const processing = PHARMACY_ORDERS.filter(o => o.status === 'processing').length;
  const ready      = PHARMACY_ORDERS.filter(o => o.status === 'ready').length;
  const dispensed  = PHARMACY_ORDERS.filter(o => o.status === 'dispensed').length;
  const lowStock   = MEDICINE_INVENTORY.filter(m => m.status === 'low' || m.status === 'expiring').length;
  const todayRev   = PHARMACY_ORDERS.filter(o => o.payment === 'paid').reduce((s,o) => s+o.total, 0);

  const recentOrders = PHARMACY_ORDERS.slice(0, isMobile ? 4 : 6);
  const alertItems   = MEDICINE_INVENTORY.filter(m => m.status !== 'ok').slice(0, 4);

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>

      {/* Welcome Banner */}
      <div style={{
        background:'linear-gradient(120deg, #059669 0%, #10B981 50%, #06B6D4 100%)',
        borderRadius: isMobile?14:18, padding: isMobile?'14px 16px':'18px 22px',
        marginBottom: isMobile?14:18, position:'relative', overflow:'hidden',
        boxShadow:'0 8px 28px rgba(5,150,105,.25)',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10,
      }}>
        <div style={{ position:'absolute',right:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.07)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',right:100,bottom:-50,width:120,height:120,borderRadius:'50%',background:'rgba(255,255,255,.05)',pointerEvents:'none' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <p style={{ margin:'0 0 2px', color:'rgba(255,255,255,.65)', fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:1 }}>{greeting}</p>
          <h2 style={{ margin:'0 0 3px', color:'#fff', fontSize:isMobile?17:'clamp(17px,2.5vw,23px)', fontWeight:900, letterSpacing:-.3 }}>
            {staffName} 💊
          </h2>
          <p style={{ margin:0, color:'rgba(255,255,255,.55)', fontSize:11 }}>
            Pharmacy Staff{!isMobile ? ` · ${dateStr}` : ''}
          </p>
        </div>
        <div style={{ display:'flex', gap:8, position:'relative', zIndex:1, flexWrap:'wrap' }}>
          <button onClick={() => setPage('ph-orders')} style={{ padding:isMobile?'7px 12px':'8px 14px', background:'rgba(255,255,255,.15)', color:'#fff', border:'1px solid rgba(255,255,255,.25)', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:isMobile?11:12 }}>
            📋 {isMobile ? 'Orders' : 'View Orders'}
          </button>
          {!isMobile && (
            <button onClick={() => setPage('ph-inventory')} style={{ padding:'8px 14px', background:'rgba(255,255,255,.9)', color:'#059669', border:'none', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:800, fontSize:12 }}>
              📦 Inventory
            </button>
          )}
        </div>
      </div>

      {/* Staff Card */}
      <div style={{
        background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`,
        boxShadow:'0 2px 10px rgba(5,150,105,.07)', padding:isMobile?'12px 14px':'14px 18px',
        marginBottom:isMobile?14:18, display:'flex', alignItems:'center', gap:14, flexWrap:'wrap',
      }}>
        <div style={{ width:isMobile?44:52, height:isMobile?44:52, borderRadius:isMobile?13:16, flexShrink:0, background:'linear-gradient(135deg,#059669,#06B6D4)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:900, fontSize:isMobile?16:20, boxShadow:'0 4px 14px rgba(5,150,105,.35)' }}>{initials}</div>
        <div style={{ flex:1, minWidth:120 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <h3 style={{ margin:0, fontSize:isMobile?15:17, fontWeight:900, color:C.text }}>{staffName}</h3>
            <span style={{ padding:'2px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:'#ECFDF5', color:'#059669', border:'1px solid #05966933' }}>💊 Pharmacist</span>
          </div>
          <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>Pharmacy Department · Dispensary</p>
        </div>
        {!isMobile && (
          <div style={{ display:'flex', gap:18 }}>
            {[{label:"Today's Revenue", value:'₹'+todayRev.toLocaleString(), color:SK.emerald},{label:'Low Stock', value:lowStock+' Items', color:SK.amber}].map(s => (
              <div key={s.label} style={{ textAlign:'center' }}>
                <p style={{ margin:0, fontSize:17, fontWeight:900, color:s.color }}>{s.value}</p>
                <p style={{ margin:'2px 0 0', fontSize:10, color:C.textMuted, fontWeight:600 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':isTablet?'repeat(2,1fr)':'repeat(6,1fr)', gap:isMobile?10:12, marginBottom:isMobile?14:18 }}>
        <StatCard icon="⏳" label="Pending"    value={pending}    trend="Awaiting process"  color={SK.amber}   bg={SK.amberLight}   onClick={() => setPage('ph-orders')} />
        <StatCard icon="⚙️" label="Processing" value={processing}  trend="Being prepared"   color={SK.cyan}    bg={SK.cyanLight}    onClick={() => setPage('ph-orders')} />
        <StatCard icon="✅" label="Ready"      value={ready}      trend="For collection"    color={SK.emerald} bg={SK.emeraldLight} onClick={() => setPage('ph-orders')} />
        <StatCard icon="📦" label="Dispensed"  value={dispensed}  trend="Completed today"   color={SK.indigo}  bg={SK.indigoLight}  onClick={() => setPage('ph-orders')} />
        <StatCard icon="⚠️" label="Low Stock"  value={lowStock}   trend="Need reorder"      color={SK.rose}    bg={SK.roseLight}    onClick={() => setPage('ph-inventory')} />
        <StatCard icon="💰" label="Revenue"    value={'₹'+todayRev.toLocaleString()} trend="Today total" color={SK.purple} bg={SK.purpleLight} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 340px', gap:isMobile?14:18, alignItems:'start' }}>

        {/* Recent Orders */}
        <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
            <h3 style={{ margin:0, fontSize:14, fontWeight:800, color:C.text }}>Recent Orders</h3>
            <button onClick={() => setPage('ph-orders')} style={{ padding:'5px 12px', background:'#059669', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12 }}>View All</button>
          </div>
          <div style={{ overflowX:'auto' }}>
            {!isMobile && (
              <div style={{ display:'grid', gridTemplateColumns:'80px 1fr 1fr 80px 100px', gap:10, padding:'8px 16px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}`, minWidth:480 }}>
                {['Time','Patient','Medicine(s)','Total','Status'].map(h => (
                  <p key={h} style={{ margin:0, fontSize:10, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{h}</p>
                ))}
              </div>
            )}
            <div style={{ padding:'0 16px', minWidth:isMobile?0:480 }}>
              {recentOrders.map((o, i, arr) => {
                const st = ORDER_STATUS[o.status];
                return isMobile ? (
                  <div key={o.id} style={{ padding:'10px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{o.patient}</p>
                          {o.priority==='urgent' && <span style={{ fontSize:9, padding:'1px 6px', borderRadius:20, background:'#FFF1F2', color:'#E11D48', fontWeight:700 }}>URGENT</span>}
                        </div>
                        <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{o.items[0]}{o.items.length>1?` +${o.items.length-1} more`:''}</p>
                        <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{o.id} · {o.time}</p>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <span style={{ display:'block', padding:'3px 8px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.color }}>{st.label}</span>
                        <p style={{ margin:'4px 0 0', fontSize:12, fontWeight:800, color:C.text }}>₹{o.total}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={o.id} style={{ display:'grid', gridTemplateColumns:'80px 1fr 1fr 80px 100px', alignItems:'center', gap:10, padding:'11px 0', borderBottom:i===arr.length-1?'none':`1px solid ${C.borderLight}` }}>
                    <span style={{ fontSize:12, fontWeight:700, color:SK.emerald }}>{o.time}</span>
                    <div>
                      <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>{o.patient}</p>
                      <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{o.mrn}</p>
                    </div>
                    <p style={{ margin:0, fontSize:11, color:C.textMuted, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {o.items[0]}{o.items.length>1?` +${o.items.length-1}`:''}</p>
                    <p style={{ margin:0, fontSize:12, fontWeight:800, color:C.text }}>₹{o.total}</p>
                    <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.color }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Order Summary */}
          <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
            <div style={{ padding:'12px 16px', borderBottom:`1px solid ${C.border}` }}>
              <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:C.text }}>Order Summary</h3>
            </div>
            <div style={{ padding:'4px 16px' }}>
              {[
                { label:'Total Orders Today', value:PHARMACY_ORDERS.length, color:C.text },
                { label:'Pending',    value:pending,    color:SK.amber   },
                { label:'Processing', value:processing, color:SK.cyan    },
                { label:'Ready',      value:ready,      color:SK.emerald },
                { label:'Dispensed',  value:dispensed,  color:SK.indigo  },
              ].map(s => (
                <div key={s.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:`1px solid ${C.borderLight}` }}>
                  <span style={{ fontSize:12, color:C.textMuted, fontWeight:500 }}>{s.label}</span>
                  <span style={{ fontSize:17, fontWeight:900, color:s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stock Alerts */}
          {alertItems.length > 0 && (
            <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid #FDE68A`, boxShadow:'0 2px 10px rgba(0,0,0,.05)', overflow:'hidden' }}>
              <div style={{ padding:'12px 16px', borderBottom:`1px solid #FDE68A`, background:'#FFFBEB', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <h3 style={{ margin:0, fontSize:13, fontWeight:800, color:'#92400E' }}>⚠️ Stock Alerts</h3>
                <button onClick={() => setPage('ph-inventory')} style={{ fontSize:11, fontWeight:700, color:'#D97706', background:'none', border:'none', cursor:'pointer', padding:0 }}>View All →</button>
              </div>
              <div style={{ padding:'4px 16px' }}>
                {alertItems.map((m, i) => (
                  <div key={m.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:i<alertItems.length-1?`1px solid ${C.borderLight}`:'none' }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.name}</p>
                      <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{m.stock} {m.unit} remaining</p>
                    </div>
                    <span style={{
                      padding:'2px 8px', borderRadius:20, fontSize:10, fontWeight:700, flexShrink:0, marginLeft:8,
                      background: m.status==='low' ? '#FFF1F2' : '#FFFBEB',
                      color: m.status==='low' ? '#E11D48' : '#D97706',
                    }}>{m.status==='low' ? 'Low Stock' : 'Expiring'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => setPage('ph-orders')} style={{ padding:'11px', background:'#059669', color:'#fff', border:'none', borderRadius:12, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13, width:'100%', boxShadow:'0 4px 12px rgba(5,150,105,.3)' }}>
            📋 Process Next Order
          </button>
        </div>
      </div>
    </div>
  );
}
