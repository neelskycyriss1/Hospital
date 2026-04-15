import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';
import { MEDICINE_INVENTORY, DRUG_CATEGORIES } from '../../utils/pharmacyConstants';

const STATUS_META = {
  ok:       { label:'In Stock',  bg:'#D1FAE5', color:'#059669' },
  low:      { label:'Low Stock', bg:'#FFF1F2', color:'#DC2626' },
  expiring: { label:'Expiring',  bg:'#FEF3C7', color:'#D97706' },
  out:      { label:'Out of Stock', bg:'#F3F4F6', color:'#6B7280' },
};

function EditModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({ ...item });
  const set = (k,v) => setForm(f => ({...f,[k]:v}));
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,.55)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:16, backdropFilter:'blur(4px)' }}>
      <div style={{ background:'#fff', borderRadius:20, width:'100%', maxWidth:480, maxHeight:'calc(100vh - 32px)', overflowY:'auto', boxShadow:'0 24px 60px rgba(0,0,0,.2)' }}>
        <div style={{ padding:'18px 20px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, background:'#fff', borderRadius:'20px 20px 0 0' }}>
          <h3 style={{ margin:0, fontSize:16, fontWeight:800, color:C.text }}>Update Stock — {item.name}</h3>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:'none', background:'#F1F5F9', cursor:'pointer', fontSize:16 }}>×</button>
        </div>
        <div style={{ padding:20 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
            {[['Current Stock','stock'],['Min Stock Level','minStock'],['Price per Unit (₹)','price']].map(([label, key]) => (
              <div key={key}>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>{label}</label>
                <input type="number" value={form[key]} onChange={e=>set(key,e.target.value)}
                  style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
              </div>
            ))}
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>Expiry Date</label>
              <input type="date" value={form.expiry} onChange={e=>set('expiry',e.target.value)}
                style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:'block', fontSize:11, fontWeight:700, color:C.textMuted, marginBottom:4 }}>Supplier</label>
            <input value={form.supplier} onChange={e=>set('supplier',e.target.value)}
              style={{ width:'100%', padding:'9px 12px', borderRadius:9, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button onClick={onClose} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${C.border}`, background:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Cancel</button>
            <button onClick={()=>onSave(form)} style={{ padding:'9px 18px', borderRadius:9, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer' }}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PharmacyInventory() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [inventory, setInventory] = useState(MEDICINE_INVENTORY);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editItem, setEditItem] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const CATS = ['All', ...DRUG_CATEGORIES.slice(0,6)];
  const STATUS_FILTERS = ['All','ok','low','expiring'];

  const filtered = inventory.filter(m => {
    const q = search.toLowerCase();
    const ms = !q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.supplier.toLowerCase().includes(q);
    const mc = catFilter==='All' || m.category===catFilter;
    const mf = statusFilter==='All' || m.status===statusFilter;
    return ms && mc && mf;
  });

  const handleSave = (form) => {
    const stock = Number(form.stock);
    const minStock = Number(form.minStock);
    const status = stock === 0 ? 'out' : stock < minStock ? 'low' : new Date(form.expiry) < new Date(Date.now() + 60*24*60*60*1000) ? 'expiring' : 'ok';
    setInventory(prev => prev.map(m => m.id===form.id ? {...form, stock, minStock, price:Number(form.price), status} : m));
    showToast('Stock updated successfully', 'success');
    setEditItem(null);
  };

  const alertCount = inventory.filter(m => m.status !== 'ok').length;

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Medicine Inventory</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>{inventory.length} medicines · {alertCount} need attention</p>
        </div>
        <button style={{ padding:'9px 18px', borderRadius:10, border:'none', background:'#059669', color:'#fff', fontFamily:'inherit', fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 12px rgba(5,150,105,.3)' }}>
          + Add Medicine
        </button>
      </div>

      {/* Alerts banner */}
      {alertCount > 0 && (
        <div style={{ background:'#FFFBEB', border:`1.5px solid #FDE68A`, borderRadius:12, padding:'12px 16px', marginBottom:16, display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:20 }}>⚠️</span>
          <div>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color:'#92400E' }}>{alertCount} medicines need attention</p>
            <p style={{ margin:'2px 0 0', fontSize:11, color:'#B45309' }}>
              {inventory.filter(m=>m.status==='low').length} low stock · {inventory.filter(m=>m.status==='expiring').length} expiring soon
            </p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        {[
          { label:'Total Medicines', value:inventory.length,                          color:'#6366F1', bg:'#EEF2FF', icon:'💊' },
          { label:'In Stock',        value:inventory.filter(m=>m.status==='ok').length, color:'#059669', bg:'#ECFDF5', icon:'✅' },
          { label:'Low Stock',       value:inventory.filter(m=>m.status==='low').length, color:'#DC2626', bg:'#FFF1F2', icon:'⚠️' },
          { label:'Expiring Soon',   value:inventory.filter(m=>m.status==='expiring').length, color:'#D97706', bg:'#FFFBEB', icon:'⏳' },
        ].map(s => (
          <div key={s.label} style={{ background:'#fff', borderRadius:13, border:`1.5px solid ${C.border}`, padding:'14px 16px', display:'flex', alignItems:'center', gap:12, boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
            <span style={{ width:40, height:40, borderRadius:11, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>{s.icon}</span>
            <div>
              <p style={{ margin:0, fontSize:10, fontWeight:700, color:C.textMuted, textTransform:'uppercase' }}>{s.label}</p>
              <p style={{ margin:'2px 0 0', fontSize:22, fontWeight:900, color:s.color }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search medicines, categories, suppliers..."
            style={{ width:'100%', padding:'11px 14px 11px 40px', border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:13, fontFamily:'inherit', background:'#fff', boxSizing:'border-box', outline:'none' }} />
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:15 }}>🔍</span>
        </div>
        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ padding:'11px 14px', borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:'inherit', background:'#fff', outline:'none', cursor:'pointer' }}>
          {STATUS_FILTERS.map(s => <option key={s} value={s}>{s==='All'?'All Status':STATUS_META[s]?.label||s}</option>)}
        </select>
      </div>

      {/* Category pills */}
      <div style={{ display:'flex', gap:6, marginBottom:16, flexWrap:'wrap' }}>
        {CATS.map(c => (
          <button key={c} onClick={() => setCatFilter(c)} style={{
            padding:'6px 14px', borderRadius:20, border:`1.5px solid ${catFilter===c?'#059669':C.border}`,
            background:catFilter===c?'#ECFDF5':'#fff', color:catFilter===c?'#059669':C.textMuted,
            fontFamily:'inherit', fontWeight:700, fontSize:11, cursor:'pointer', whiteSpace:'nowrap',
          }}>{c}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${C.border}`, overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        {!isMobile && (
          <div style={{ display:'grid', gridTemplateColumns:'2fr 120px 80px 80px 80px 100px 80px', gap:12, padding:'10px 16px', background:'#F8FAFC', borderBottom:`1px solid ${C.border}` }}>
            {['Medicine','Category','Stock','Min','Price','Expiry','Status'].map(h => (
              <p key={h} style={{ margin:0, fontSize:9, fontWeight:800, color:C.textMuted, textTransform:'uppercase', letterSpacing:.8 }}>{h}</p>
            ))}
          </div>
        )}
        {filtered.map((m, i) => {
          const sm = STATUS_META[m.status];
          return isMobile ? (
            <div key={m.id} onClick={() => setEditItem(m)} style={{ padding:'12px 16px', borderBottom:i<filtered.length-1?`1px solid ${C.borderLight}`:'none', cursor:'pointer' }}
              onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
            >
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{m.name}</p>
                  <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>{m.category} · {m.supplier}</p>
                  <p style={{ margin:'2px 0 0', fontSize:11, color:C.textMuted }}>Stock: {m.stock} {m.unit} · ₹{m.price.toFixed(2)}</p>
                </div>
                <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:sm.bg, color:sm.color, flexShrink:0 }}>{sm.label}</span>
              </div>
            </div>
          ) : (
            <div key={m.id} style={{ display:'grid', gridTemplateColumns:'2fr 120px 80px 80px 80px 100px 80px', alignItems:'center', gap:12, padding:'11px 16px', borderBottom:i<filtered.length-1?`1px solid ${C.borderLight}`:'none', cursor:'pointer', transition:'background .15s' }}
              onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
              onClick={() => setEditItem(m)}
            >
              <div>
                <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{m.name}</p>
                <p style={{ margin:'1px 0 0', fontSize:10, color:C.textMuted }}>{m.supplier}</p>
              </div>
              <span style={{ fontSize:11, color:C.textMuted, fontWeight:600 }}>{m.category}</span>
              <div>
                <p style={{ margin:0, fontSize:13, fontWeight:800, color:m.stock<=m.minStock?'#DC2626':C.text }}>{m.stock}</p>
                <p style={{ margin:0, fontSize:9, color:C.textMuted }}>{m.unit}</p>
              </div>
              <p style={{ margin:0, fontSize:12, color:C.textMuted, fontWeight:600 }}>{m.minStock}</p>
              <p style={{ margin:0, fontSize:12, fontWeight:700, color:C.text }}>₹{m.price.toFixed(2)}</p>
              <p style={{ margin:0, fontSize:11, color:m.status==='expiring'?'#D97706':C.textMuted }}>{m.expiry}</p>
              <span style={{ padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700, background:sm.bg, color:sm.color, display:'inline-block' }}>{sm.label}</span>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ padding:'40px', textAlign:'center', color:C.textMuted }}>
            <p style={{ margin:'0 0 4px', fontSize:20 }}>📦</p>
            <p style={{ margin:0, fontSize:13, fontWeight:600 }}>No medicines found</p>
          </div>
        )}
      </div>

      {editItem && <EditModal item={editItem} onClose={() => setEditItem(null)} onSave={handleSave} />}
    </div>
  );
}
