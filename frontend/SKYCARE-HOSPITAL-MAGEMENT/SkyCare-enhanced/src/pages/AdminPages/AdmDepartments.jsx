import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const INITIAL_DEPTS = [
  { id:1, name:'Cardiology',       description:'Heart and cardiovascular specialists', floor:'Floor 2', doctors:2, status:'active'   },
  { id:2, name:'Dental',           description:'Dental care and oral health',          floor:'Floor 1', doctors:2, status:'active'   },
  { id:3, name:'Dermatology',      description:'Skin specialists',                     floor:'Floor 3', doctors:1, status:'active'   },
  { id:4, name:'ENT',              description:'Ear, Nose, and Throat specialists',    floor:'Floor 2', doctors:2, status:'active'   },
  { id:5, name:'General Medicine', description:'General medical consultations',        floor:'Floor 1', doctors:2, status:'active'   },
  { id:6, name:'Laboratory',       description:'Diagnostic laboratory services',       floor:'Ground',  doctors:0, status:'active'   },
  { id:7, name:'Neurology',        description:'Brain and nervous system specialists', floor:'Floor 3', doctors:2, status:'active'   },
  { id:8, name:'Ophthalmology',    description:'Eye specialists',                      floor:'Floor 3', doctors:1, status:'active'   },
  { id:9, name:'Orthopedics',      description:'Bone, joint, and muscle specialists', floor:'Floor 2', doctors:3, status:'active'   },
  { id:10,name:'Pediatrics',       description:'Child healthcare specialists',         floor:'Floor 1', doctors:2, status:'inactive' },
  { id:11,name:'Pharmacy',         description:'Medicine dispensary',                  floor:'Ground',  doctors:0, status:'active'   },
];

const COLORS = ['#E11D48','#6366F1','#06B6D4','#D97706','#059669','#7C3AED','#0891B2','#DB2777','#D97706','#10B981','#F59E0B'];

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:480,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16,display:'flex',alignItems:'center',justifyContent:'center' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DeptForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name:'',description:'',floor:'',status:'active' });
  const set = (k,v) => setForm(f => ({ ...f, [k]:v }));
  return (
    <div style={{ padding:'18px 20px' }}>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12 }}>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Department Name *</label>
          <input value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Cardiology" style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
        </div>
        <div>
          <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Floor</label>
          <select value={form.floor} onChange={e=>set('floor',e.target.value)} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',background:'#fff',boxSizing:'border-box' }}>
            <option value="">Select floor</option>
            {['Ground','Floor 1','Floor 2','Floor 3','Floor 4'].map(f=><option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>
      <div style={{ marginBottom:12 }}>
        <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Description</label>
        <textarea value={form.description} onChange={e=>set('description',e.target.value)} rows={3} style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',resize:'none',outline:'none',boxSizing:'border-box' }} />
      </div>
      <div style={{ marginBottom:20 }}>
        <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Status</label>
        <div style={{ display:'flex',gap:10 }}>
          {['active','inactive'].map(s=>(
            <button key={s} onClick={()=>set('status',s)} style={{
              padding:'7px 18px',borderRadius:8,border:'1.5px solid '+(form.status===s?C.primary:C.border),
              background:form.status===s?C.primaryLight:'#fff',color:form.status===s?C.primary:C.textMuted,
              fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer',textTransform:'capitalize',
            }}>{s}</button>
          ))}
        </div>
      </div>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
        <button onClick={onCancel} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer',color:C.text }}>Cancel</button>
        <button onClick={()=>form.name.trim()&&onSave(form)} style={{ padding:'9px 20px',borderRadius:9,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Save</button>
      </div>
    </div>
  );
}

export default function AdmDepartments() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [depts, setDepts] = useState(INITIAL_DEPTS);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'add' | { id } edit
  const [expanded, setExpanded] = useState(null);
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const filtered = depts.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (form) => {
    if (modal === 'add') {
      setDepts(prev => [...prev, { ...form, id: Date.now(), doctors:0 }]);
      showToast('Department added successfully', 'success');
    } else {
      setDepts(prev => prev.map(d => d.id===modal.id ? { ...d, ...form } : d));
      showToast('Department updated', 'success');
    }
    setModal(null);
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Department Management</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>{depts.length} departments configured</p>
        </div>
        <button onClick={() => setModal('add')} style={{
          padding:'9px 18px',borderRadius:10,border:'none',background:C.primary,color:'#fff',
          fontFamily:'inherit',fontWeight:800,fontSize:13,cursor:'pointer',display:'flex',alignItems:'center',gap:7,
          boxShadow:'0 4px 14px rgba(99,102,241,.35)',
        }}>+ Add Department</button>
      </div>

      {/* Search */}
      <div style={{ background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,marginBottom:16 }}>
        <span style={{ fontSize:16 }}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search departments..." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',color:C.text,background:'transparent' }} />
        {search && <button onClick={()=>setSearch('')} style={{ border:'none',background:'none',cursor:'pointer',fontSize:14,color:C.textMuted }}>×</button>}
      </div>

      {/* Table Header */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 60px 70px':'2fr 1fr 80px 80px 80px 90px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Name','Docs','Status']:['Name','Description','Floor','Doctors','Status','Actions']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ padding:'40px',textAlign:'center',color:C.textMuted,fontSize:13 }}>No departments found</div>
        )}

        {filtered.map((d, i) => (
          <div key={d.id}>
            <div
              style={{
                display:'grid',gridTemplateColumns:isMobile?'1fr 60px 70px':'2fr 1fr 80px 80px 80px 90px',
                alignItems:'center',gap:12,padding:'12px 16px',
                borderBottom: expanded===d.id || i<filtered.length-1 ? '1px solid '+C.borderLight : 'none',
                cursor:'pointer',transition:'background .15s',
              }}
              onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}
              onClick={()=>setExpanded(expanded===d.id?null:d.id)}
            >
              <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                <div style={{ width:9,height:9,borderRadius:'50%',background:COLORS[i%COLORS.length],flexShrink:0 }} />
                <div>
                  <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.primary }}>{d.name}</p>
                  {isMobile && <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{d.floor||'—'}</p>}
                </div>
              </div>
              {!isMobile && <p style={{ margin:0,fontSize:12,color:C.textMuted,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{d.description}</p>}
              {!isMobile && <p style={{ margin:0,fontSize:12,color:C.text,fontWeight:600 }}>{d.floor||'—'}</p>}
              <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text }}>{'👨‍⚕️ '+d.doctors}</p>
              <span style={{
                padding:'3px 10px',borderRadius:20,fontSize:10,fontWeight:700,display:'inline-block',
                background:d.status==='active'?'#D1FAE5':'#FEE2E2',
                color:d.status==='active'?'#059669':'#DC2626',
              }}>{d.status==='active'?'Active':'Inactive'}</span>
              {!isMobile && (
                <div style={{ display:'flex',gap:6 }} onClick={e=>e.stopPropagation()}>
                  <button onClick={()=>setModal(d)} style={{ width:30,height:30,borderRadius:8,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center' }}>✏️</button>
                </div>
              )}
            </div>
            {expanded===d.id && (
              <div style={{ padding:'12px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.borderLight }}>
                <p style={{ margin:0,fontSize:12,color:C.textMuted }}>{d.description}</p>
                {isMobile && (
                  <button onClick={()=>setModal(d)} style={{ marginTop:8,padding:'6px 14px',borderRadius:8,border:'1.5px solid '+C.primary,background:C.primaryLight,color:C.primary,fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer' }}>Edit Department</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={modal==='add'?'Add Department':'Edit Department'} onClose={()=>setModal(null)}>
          <DeptForm initial={modal==='add'?null:modal} onSave={handleSave} onCancel={()=>setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
