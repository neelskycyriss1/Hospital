import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const COMPLETED_ORDERS = [
  { id:'LO-2035', patient:'Kiran Bose',    mrn:'MR9087654321', test:'Urine Routine',        category:'Urinalysis',  completedAt:'08:45', doctor:'Dr. Anita Gupta',   resultUploaded:true,  result:'Normal', critical:false },
  { id:'LO-2036', patient:'Meena Rao',     mrn:'MR1122334455', test:'Blood Glucose Fasting', category:'Biochemistry', completedAt:'08:58', doctor:'Dr. Rajesh Sharma', resultUploaded:true,  result:'High – 142 mg/dL', critical:true },
  { id:'LO-2037', patient:'Dev Patel',     mrn:'MR2233445566', test:'CBC',                  category:'Haematology',  completedAt:'09:10', doctor:'Dr. Priya Patel',   resultUploaded:true,  result:'Normal', critical:false },
  { id:'LO-2038', patient:'Rama Iyengar',  mrn:'MR3344556677', test:'TSH',                  category:'Endocrine',    completedAt:'09:22', doctor:'Dr. Harpreet Singh', resultUploaded:true,  result:'Normal', critical:false },
  { id:'LO-2039', patient:'Sita Krishnan', mrn:'MR4455667788', test:'Liver Function Test',  category:'Biochemistry', completedAt:'09:40', doctor:'Dr. Venkat Reddy',  resultUploaded:false, result:'',       critical:false },
  { id:'LO-2040', patient:'Arun Nair',     mrn:'MR5566778899', test:'HbA1c',                category:'Biochemistry', completedAt:'10:00', doctor:'Dr. Rajesh Sharma', resultUploaded:false, result:'',       critical:false },
];

const PENDING_UPLOAD = [
  { id:'LO-2043', patient:'Rohan Mehta',  mrn:'MR5012839274', test:'Liver Function Test', category:'Biochemistry' },
  { id:'LO-2045', patient:'Vikram Singh', mrn:'MR1029384756', test:'TSH',                 category:'Endocrine'    },
];

const NORMAL_RANGES = {
  'Blood Glucose Fasting': '70–100 mg/dL',
  'CBC':                   'RBC: 4.5–5.5, WBC: 4–11k, Platelets: 150–400k',
  'TSH':                   '0.4–4.0 µIU/mL',
  'Liver Function Test':   'ALT: 7–56 U/L, AST: 10–40 U/L',
  'HbA1c':                 '< 5.7% (Normal), 5.7–6.4% (Pre-diabetic)',
  'Urine Routine':         'pH 4.5–8, SG 1.002–1.030',
};

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(15,23,42,.55)',zIndex:999,display:'flex',alignItems:'center',justifyContent:'center',padding:16,backdropFilter:'blur(3px)',overflowY:'auto' }}>
      <div style={{ background:'#fff',borderRadius:18,width:'100%',maxWidth:560,boxShadow:'0 24px 80px rgba(0,0,0,.18)',overflow:'hidden',margin:'auto' }}>
        <div style={{ padding:'18px 20px',borderBottom:'1px solid '+C.border,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <h3 style={{ margin:0,fontSize:16,fontWeight:800,color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:8,border:'none',background:C.borderLight,cursor:'pointer',fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function UploadForm({ order, onSave, onCancel }) {
  const [resultText, setResultText] = useState('');
  const [critical, setCritical] = useState(false);
  const [notes, setNotes] = useState('');
  const nr = NORMAL_RANGES[order.test];

  return (
    <div style={{ padding:'18px 20px',maxHeight:'80vh',overflowY:'auto' }}>
      <div style={{ padding:'12px 14px',background:'#F8FAFC',borderRadius:10,marginBottom:16 }}>
        <p style={{ margin:0,fontSize:12,color:C.textMuted }}><strong>Patient:</strong> {order.patient} ({order.mrn})</p>
        <p style={{ margin:'4px 0 0',fontSize:12,color:C.textMuted }}><strong>Test:</strong> {order.test}</p>
        {nr && <p style={{ margin:'4px 0 0',fontSize:11,color:'#6366F1',fontWeight:600 }}>📋 Normal Range: {nr}</p>}
      </div>
      <div style={{ marginBottom:14 }}>
        <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Result *</label>
        <textarea value={resultText} onChange={e=>setResultText(e.target.value)} rows={4}
          placeholder="Enter test result values, e.g. Blood Glucose: 112 mg/dL (Slightly Elevated)"
          style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',resize:'vertical',outline:'none',boxSizing:'border-box' }} />
      </div>
      <div style={{ marginBottom:14 }}>
        <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>Lab Notes / Observations</label>
        <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2}
          placeholder="Any additional observations or comments..."
          style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',resize:'none',outline:'none',boxSizing:'border-box' }} />
      </div>
      <div style={{ marginBottom:20,padding:'12px 14px',borderRadius:10,border:'1.5px solid '+(critical?'#FCA5A5':C.border),background:critical?'#FFF5F5':'#fff' }}>
        <label style={{ display:'flex',alignItems:'center',gap:8,cursor:'pointer' }}>
          <input type="checkbox" checked={critical} onChange={e=>setCritical(e.target.checked)} />
          <div>
            <span style={{ fontSize:13,fontWeight:700,color:critical?'#DC2626':C.text }}>🚨 Mark as Critical Value</span>
            <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>Doctor will be immediately notified of critical results</p>
          </div>
        </label>
      </div>
      <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
        <button onClick={onCancel} style={{ padding:'9px 18px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Cancel</button>
        <button onClick={()=>resultText.trim()&&onSave({ result:resultText, critical, notes })} style={{ padding:'9px 18px',borderRadius:9,border:'none',background:'#7C3AED',color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>
          📤 Upload Result
        </button>
      </div>
    </div>
  );
}

export default function LabResults({ setPage }) {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [results, setResults] = useState(COMPLETED_ORDERS);
  const [pendingUploads, setPendingUploads] = useState(PENDING_UPLOAD);
  const [uploadModal, setUploadModal] = useState(null);
  const [viewModal, setViewModal] = useState(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all'); // 'all' | 'pending' | 'critical'
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const handleUpload = (data) => {
    if (uploadModal) {
      setResults(prev => [...prev, {
        id: uploadModal.id, patient: uploadModal.patient, mrn: uploadModal.mrn,
        test: uploadModal.test, category: uploadModal.category,
        completedAt: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
        doctor: 'Dr. Assigned', resultUploaded: true,
        result: data.result, critical: data.critical,
      }]);
      setPendingUploads(prev => prev.filter(p => p.id !== uploadModal.id));
      showToast(data.critical ? '🚨 Critical result uploaded – Doctor notified!' : '✅ Result uploaded successfully', data.critical ? 'warning' : 'success');
      setUploadModal(null);
    }
  };

  const filteredResults = results.filter(r => {
    const q = search.toLowerCase();
    const ms = !q || r.patient.toLowerCase().includes(q) || r.test.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    const mt = tab==='all' || (tab==='critical'&&r.critical) || (tab==='pending'&&!r.resultUploaded);
    return ms && mt;
  });

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Lab Results</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>Upload and manage test results</p>
        </div>
      </div>

      {/* Pending Upload Banner */}
      {pendingUploads.length > 0 && (
        <div style={{ background:'#FFFBEB',borderRadius:12,border:'1.5px solid #FDE68A',padding:'12px 16px',marginBottom:16 }}>
          <p style={{ margin:'0 0 10px',fontSize:13,fontWeight:800,color:'#92400E' }}>⏳ {pendingUploads.length} Test{pendingUploads.length>1?'s':''} Awaiting Result Upload</p>
          <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
            {pendingUploads.map(o=>(
              <div key={o.id} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap' }}>
                <div>
                  <span style={{ fontSize:12,fontWeight:700,color:'#92400E' }}>{o.patient}</span>
                  <span style={{ fontSize:11,color:'#B45309',marginLeft:8 }}>· {o.test} ({o.id})</span>
                </div>
                <button onClick={()=>setUploadModal(o)} style={{ padding:'5px 14px',borderRadius:8,border:'none',background:'#D97706',color:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:12,cursor:'pointer' }}>
                  📤 Upload Result
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search + Tabs */}
      <div style={{ background:'#fff',borderRadius:11,border:'1.5px solid '+C.border,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,marginBottom:12 }}>
        <span>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by patient, test, or order ID..." style={{ flex:1,border:'none',outline:'none',fontSize:13,fontFamily:'inherit',background:'transparent' }} />
      </div>
      <div style={{ display:'flex',gap:6,marginBottom:16,flexWrap:'wrap' }}>
        {[
          { key:'all',       label:'All Results', count:results.length },
          { key:'critical',  label:'🚨 Critical', count:results.filter(r=>r.critical).length },
          { key:'pending',   label:'Pending Upload', count:pendingUploads.length },
        ].map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)} style={{
            padding:'7px 14px',borderRadius:9,border:'1.5px solid '+(tab===t.key?C.primary:C.border),
            background:tab===t.key?C.primaryLight:'#fff',color:tab===t.key?C.primary:C.text,
            fontFamily:'inherit',fontWeight:700,fontSize:11,cursor:'pointer',display:'flex',alignItems:'center',gap:5,
          }}>
            {t.label}
            <span style={{ padding:'0 6px',borderRadius:20,fontSize:10,background:tab===t.key?C.primary:'#E2E8F0',color:tab===t.key?'#fff':C.textMuted,fontWeight:800 }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Results table */}
      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'80px 2fr 1fr 80px 1fr 80px',gap:12,padding:'10px 16px',background:'#F8FAFC',borderBottom:'1px solid '+C.border }}>
          {(isMobile?['Patient / Test','Status']:['Order ID','Patient / Test','Doctor','Time','Result','Actions']).map(h=>(
            <p key={h} style={{ margin:0,fontSize:9,fontWeight:800,color:C.textMuted,textTransform:'uppercase',letterSpacing:.7 }}>{h}</p>
          ))}
        </div>

        {filteredResults.length===0 && <div style={{ padding:'40px',textAlign:'center',color:C.textMuted,fontSize:13 }}>No results found</div>}

        {filteredResults.map((r, i) => (
          <div key={r.id} style={{
            display:'grid',gridTemplateColumns:isMobile?'1fr 90px':'80px 2fr 1fr 80px 1fr 80px',
            alignItems:'center',gap:12,padding:'12px 16px',
            borderBottom:i<filteredResults.length-1?'1px solid '+C.borderLight:'none',
            cursor:'pointer',transition:'background .15s',
          }}
          onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          onClick={()=>r.resultUploaded?setViewModal(r):setUploadModal(r)}
          >
            {!isMobile && <p style={{ margin:0,fontSize:11,fontWeight:700,color:C.textMuted,fontFamily:'monospace' }}>{r.id}</p>}
            <div style={{ overflow:'hidden' }}>
              <p style={{ margin:0,fontSize:13,fontWeight:800,color:C.text }}>{r.patient}</p>
              <p style={{ margin:'2px 0 0',fontSize:11,color:C.textMuted }}>{r.test}</p>
            </div>
            {!isMobile && <p style={{ margin:0,fontSize:11,color:C.textMuted }}>{r.doctor}</p>}
            {!isMobile && <p style={{ margin:0,fontSize:11,color:C.textMuted }}>{r.completedAt}</p>}
            <div>
              {r.resultUploaded ? (
                <p style={{ margin:0,fontSize:12,fontWeight:700,color:r.critical?'#DC2626':'#059669',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>
                  {r.critical ? '🚨 ' : '✓ '}{r.result}
                </p>
              ) : (
                <span style={{ padding:'3px 9px',borderRadius:20,fontSize:10,fontWeight:700,background:'#FFFBEB',color:'#D97706' }}>Pending Upload</span>
              )}
            </div>
            <div style={{ display:'flex',gap:5 }}>
              {r.resultUploaded ? (
                <button onClick={e=>{e.stopPropagation();setViewModal(r);}} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid '+C.border,background:'#fff',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center' }} title="View">👁️</button>
              ) : (
                <button onClick={e=>{e.stopPropagation();setUploadModal(r);}} style={{ padding:'4px 10px',borderRadius:7,border:'1.5px solid #7C3AED',background:'#F5F3FF',color:'#7C3AED',fontFamily:'inherit',fontWeight:700,fontSize:10,cursor:'pointer' }}>Upload</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {uploadModal && (
        <Modal title={'Upload Result — ' + uploadModal.id} onClose={()=>setUploadModal(null)}>
          <UploadForm order={uploadModal} onSave={handleUpload} onCancel={()=>setUploadModal(null)} />
        </Modal>
      )}

      {/* View Result Modal */}
      {viewModal && (
        <Modal title={'Result — ' + viewModal.id} onClose={()=>setViewModal(null)}>
          <div style={{ padding:'18px 20px' }}>
            {viewModal.critical && (
              <div style={{ background:'#FFF1F2',border:'1.5px solid #FCA5A5',borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'center',gap:8 }}>
                <span style={{ fontSize:18 }}>🚨</span>
                <p style={{ margin:0,fontSize:13,fontWeight:700,color:'#DC2626' }}>Critical Value — Doctor has been notified</p>
              </div>
            )}
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14 }}>
              {[['Patient',viewModal.patient],['MRN',viewModal.mrn],['Test',viewModal.test],['Category',viewModal.category],['Completed At',viewModal.completedAt],['Ordered By',viewModal.doctor]].map(([l,v])=>(
                <div key={l} style={{ padding:'9px 12px',background:'#F8FAFC',borderRadius:9 }}>
                  <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{l}</p>
                  <p style={{ margin:'3px 0 0',fontSize:12,fontWeight:700,color:C.text }}>{v}</p>
                </div>
              ))}
            </div>
            <div style={{ padding:'12px 14px',background:viewModal.critical?'#FFF1F2':'#ECFDF5',borderRadius:10,marginBottom:16 }}>
              <p style={{ margin:'0 0 4px',fontSize:11,fontWeight:700,color:viewModal.critical?'#DC2626':'#059669',textTransform:'uppercase' }}>Result</p>
              <p style={{ margin:0,fontSize:14,fontWeight:800,color:viewModal.critical?'#DC2626':'#059669' }}>{viewModal.result}</p>
            </div>
            <div style={{ display:'flex',justifyContent:'flex-end' }}>
              <button onClick={()=>setViewModal(null)} style={{ padding:'9px 20px',borderRadius:9,border:'1.5px solid '+C.border,background:'#fff',fontFamily:'inherit',fontWeight:700,fontSize:13,cursor:'pointer' }}>Close</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
