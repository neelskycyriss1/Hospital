import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const INITIAL_TESTS = [
  { id:1, code:'BGF',   name:'Blood Glucose Fasting',  category:'Biochemistry', range:'70-100',  unit:'mg/dL', price:100,  tat:2,  fasting:true  },
  { id:2, code:'BGPP',  name:'Blood Glucose PP',        category:'Biochemistry', range:'<140',    unit:'mg/dL', price:100,  tat:2,  fasting:false },
  { id:3, code:'HBA1C', name:'HbA1c',                   category:'Biochemistry', range:'<5.7%',   unit:'%',     price:450,  tat:24, fasting:false },
  { id:4, code:'KFT',   name:'Kidney Function Test',    category:'Biochemistry', range:'Various', unit:'—',     price:500,  tat:6,  fasting:false },
  { id:5, code:'LFT',   name:'Liver Function Test',     category:'Biochemistry', range:'Various', unit:'—',     price:550,  tat:6,  fasting:true  },
  { id:6, code:'CBC',   name:'Complete Blood Count',    category:'Haematology',  range:'Various', unit:'—',     price:250,  tat:2,  fasting:false },
  { id:7, code:'TSH',   name:'TSH',                     category:'Endocrine',    range:'0.4-4',   unit:'µIU/mL',price:350,  tat:12, fasting:false },
  { id:8, code:'FT4',   name:'Free T4',                 category:'Endocrine',    range:'0.8-1.8', unit:'ng/dL', price:400,  tat:12, fasting:false },
  { id:9, code:'URINE', name:'Urine Routine',           category:'Urinalysis',   range:'Normal',  unit:'—',     price:120,  tat:2,  fasting:false },
  { id:10,code:'CHEST', name:'Chest X-Ray',             category:'Imaging',      range:'Clear',   unit:'—',     price:800,  tat:1,  fasting:false },
];

const CATEGORIES = ['All','Biochemistry','Haematology','Endocrine','Urinalysis','Imaging','Microbiology'];

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:520,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TestForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { code:'',name:'',category:'Biochemistry',range:'',unit:'',price:'',tat:'',fasting:false });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div style={{ padding:'18px 20px' }}>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12 }}>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Code *</label>
          <input value={form.code} onChange={e=>set('code',e.target.value)} placeholder="e.g., CBC" style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Name *</label>
          <input value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g., Complete Blood Count (CBC)" style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Category</label>
          <select value={form.category} onChange={e=>set('category',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',background:'#fff',boxSizing:'border-box' }}>
            {CATEGORIES.slice(1).map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Normal Range</label>
          <input value={form.range} onChange={e=>set('range',e.target.value)} placeholder="e.g., 70-100" style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Unit</label>
          <input value={form.unit} onChange={e=>set('unit',e.target.value)} placeholder="e.g., mg/dL" style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Price (₹) *</label>
          <input type="number" value={form.price} onChange={e=>set('price',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:4 }}>Turnaround Time (Hours)</label>
          <input type="number" value={form.tat} onChange={e=>set('tat',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
      </div>
      <label style={{ display:'flex',alignItems:'center',gap:8,cursor:'pointer',marginBottom:16 }}>
        <input type="checkbox" checked={form.fasting} onChange={e=>set('fasting',e.target.checked)} />
        <span style={{ fontSize:13,fontWeight:600,color:C.text }}>Requires Fasting</span>
      </label>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
        <button onClick={onCancel} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer',color:C.text }}>Cancel</button>
        <button onClick={()=>form.code.trim()&&form.name.trim()&&onSave(form)} style={{ padding:'9px 20px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Save</button>
      </div>
    </div>
  );
}

const CAT_COLORS = { Biochemistry:'#6366F1',Haematology:'#E11D48',Endocrine:'#7C3AED',Urinalysis:'#06B6D4',Imaging:'#D97706',Microbiology:'#059669' };

export default function AdmLabTests() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [tests, setTests] = useState(INITIAL_TESTS);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const filtered = tests.filter(t => {
    const q = search.toLowerCase();
    const ms = !q || t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    const mc = catFilter==='All' || t.category===catFilter;
    return ms && mc;
  });

  const handleSave = (form) => {
    if (modal==='add') {
      setTests(prev=>[...prev,{...form,id:Date.now(),price:Number(form.price),tat:Number(form.tat)}]);
      showToast('Lab test added','success');
    } else {
      setTests(prev=>prev.map(t=>t.id===modal.id?{...t,...form,price:Number(form.price),tat:Number(form.tat)}:t));
      showToast('Lab test updated','success');
    }
    setModal(null);
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Lab Test Types Management</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>{tests.length} test types configured</p>
        </div>
        <button onClick={()=>setModal('add')} style={{ padding:'9px 18px',borderRadius:10,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:800,fontSize:13,cursor:'pointer',boxShadow:'0 4px 14px rgba(99,102,241,.35)' }}>+ Add Test Type</button>
      </div>

      <div style={{ background:C.accentLight,borderRadius:11,padding:'10px 14px',marginBottom:16,fontSize:12,color:C.accentDark,fontWeight:600 }}>
        🧪 Lab test types define the available laboratory tests that doctors can order for patients. Configure pricing, turnaround time, and fasting requirements here.
      </div>

      <div style={{ display:'flex',gap:10,marginBottom:14,flexWrap:'wrap' }}>
        <div style={{ flex:1,minWidth:200,background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10 }}>
          <span>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search lab tests by name, code, or description." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',background:'transparent' }} />
        </div>
        {CATEGORIES.slice(0,isMobile?3:CATEGORIES.length).map(c=>(
          <button key={c} onClick={()=>setCatFilter(c)} style={{
            padding:'8px 12px',borderRadius:9,border:'1.5px solid '+(catFilter===c?C.primary:C.border),
            background:catFilter===c?C.primaryLight:'#fff',color:catFilter===c?C.primary:C.text,
            fontFamily:'inherit',fontWeight:700,fontSize:11,cursor:'pointer',whiteSpace:'nowrap',
          }}>{c}</button>
        ))}
      </div>

      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'60px 1fr 70px':'60px 2fr 120px 90px 70px 70px 80px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Code','Name','Price']:['Code','Name','Category','Range','Price','TAT','Fasting']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
          {!isMobile && <p style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>Actions</p>}
        </div>

        {filtered.length===0 && <div style={{ padding:'40px',textAlign:'center',color:C.textMuted }}>No lab tests found</div>}

        {filtered.map((t, i) => (
          <div key={t.id} style={{
            display:'grid',gridTemplateColumns:isMobile?'60px 1fr 70px':'60px 2fr 120px 90px 70px 70px 80px',
            alignItems:'center',gap:12,padding:'11px 16px',
            borderBottom:i<filtered.length-1?'1px solid '+C.borderLight:'none',
            transition:'background .15s',
          }}
          onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          >
            <span style={{ fontSize:11,fontWeight:800,color:C.textMuted,fontFamily:'monospace' }}>{t.code}</span>
            <p style={{ margin:0,fontSize:13,fontWeight:700,color:C.text }}>{t.name}</p>
            {!isMobile && (
              <span style={{ padding:'2px 8px',borderRadius:20,fontSize:10,fontWeight:700,background:(CAT_COLORS[t.category]||C.primary)+'15',color:CAT_COLORS[t.category]||C.primary,display:'inline-block',whiteSpace:'nowrap' }}>{t.category}</span>
            )}
            {!isMobile && <p style={{ margin:0,fontSize:11,color:C.textMuted }}>{t.range} {t.unit!=='—'?t.unit:''}</p>}
            <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.text }}>{'₹'+t.price}</p>
            {!isMobile && <p style={{ margin:0,fontSize:12,color:C.textMuted,fontWeight:600 }}>{t.tat+'h'}</p>}
            {!isMobile && (
              <span style={{ fontSize:10,fontWeight:700,color:t.fasting?'#D97706':'#64748B',padding:'2px 8px',borderRadius:20,background:t.fasting?'#FFFBEB':'#F1F5F9',display:'inline-block' }}>
                {t.fasting?'Required':'Not Req.'}
              </span>
            )}
            {!isMobile && (
              <div style={{ display:'flex',gap:5 }}>
                <button onClick={()=>setModal(t)} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }}>✏️</button>
                <button onClick={()=>{ setTests(prev=>prev.filter(x=>x.id!==t.id)); showToast('Test removed','success'); }} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #FEE2E2',background:'#FFF5F5',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }}>🗑️</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={modal==='add'?'Add Lab Test Type':'Edit Lab Test Type'} onClose={()=>setModal(null)}>
          <TestForm initial={modal==='add'?null:modal} onSave={handleSave} onCancel={()=>setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
