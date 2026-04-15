import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { MOCK_TREATMENT_PLANS, TREATMENT_TEMPLATES, MOCK_PATIENTS } from '../../utils/doctorConstants';

export default function DocTreatmentPlans() {
  const { isMobile, isTablet } = useResponsive();
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const [showTemplates, setShowTemplates] = useState(false);
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [plans, setPlans] = useState(MOCK_TREATMENT_PLANS);
  const [form, setForm] = useState({ name:'', patient:'', diagnosis:'', duration:'', goals:'', approach:'' });

  const handleUseTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setForm({ name:tpl.name, patient:'', diagnosis:tpl.diagnosis, duration:tpl.duration, goals:'', approach:tpl.approach });
    setShowTemplates(false);
    setShowNewPlan(true);
  };

  const handleCreate = () => {
    if (!form.name || !form.patient) return;
    setPlans(p => [...p, {
      id: `T${p.length+1}`,
      patient: form.patient,
      title: form.name,
      stage: 1,
      totalStages: selectedTemplate?.stages || 4,
      started: 'Apr 7, 2026',
      expected: 'Oct 7, 2026',
      status: 'active',
    }]);
    setShowNewPlan(false);
    setForm({ name:'', patient:'', diagnosis:'', duration:'', goals:'', approach:'' });
    setSelectedTemplate(null);
  };

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:'0 0 4px', fontSize:'clamp(18px,3vw,24px)', fontWeight:900, color:C.text }}>Treatment Plan Templates</h1>
          <p style={{ margin:0, fontSize:13, color:C.textMuted }}>Department: Dental. Use a template to create a plan for a patient.</p>
        </div>
        <button onClick={() => setShowTemplates(true)} style={{
          padding:'10px 20px', background:C.primary, color:'#fff',
          border:'none', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13,
          boxShadow:'0 4px 14px rgba(30,64,175,.3)', display:'flex', alignItems:'center', gap:8,
        }}>
          🛡 Add Treatment Plan
        </button>
      </div>

      {/* Template Modal */}
      {showTemplates && (
        <Modal onClose={() => setShowTemplates(false)}>
          <div style={{ padding:'clamp(14px,3vw,24px)' }}>
            <h2 style={{ margin:'0 0 16px', fontSize:18, fontWeight:800, color:C.text }}>Choose a Template or Start from Scratch</h2>
            <input placeholder="🔍 Search templates..." style={{
              width:'100%', padding:'10px 14px', border:`1.5px solid ${C.border}`, borderRadius:10,
              fontSize:13, fontFamily:'inherit', background:'#F8FAFC', boxSizing:'border-box', marginBottom:16,
            }} />
            <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(3,1fr)', gap:12, marginBottom:14 }}>
              {TREATMENT_TEMPLATES.map(t => (
                <div key={t.id} style={{
                  background:'#F8FAFC', border:`1px solid ${C.border}`, borderRadius:12, padding:'14px',
                }}>
                  <p style={{ margin:'0 0 4px', fontSize:13, fontWeight:800, color:C.text }}>{t.name}</p>
                  <p style={{ margin:'0 0 4px', fontSize:11, color:C.primary, fontWeight:600 }}>{t.department}</p>
                  <p style={{ margin:'0 0 2px', fontSize:11, color:C.textMuted }}>{t.diagnosis}</p>
                  <p style={{ margin:'0 0 2px', fontSize:11, color:C.textMuted }}>{t.stages} stages</p>
                  <button onClick={() => handleUseTemplate(t)} style={{
                    marginTop:10, padding:'6px 14px', background:'#fff', color:C.primary,
                    border:`1px solid ${C.primary}`, borderRadius:8, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:12, width:'100%',
                  }}>Use this template</button>
                </div>
              ))}
            </div>
            <button onClick={() => { setShowTemplates(false); setShowNewPlan(true); }} style={{
              width:'100%', padding:'12px', background:'#F8FAFC', color:C.primary,
              border:`1px dashed ${C.border}`, borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13,
            }}>
              + Create from scratch (blank plan)
            </button>
          </div>
        </Modal>
      )}

      {/* New Plan Form Modal */}
      {showNewPlan && (
        <Modal onClose={() => setShowNewPlan(false)}>
          <div style={{ padding:'clamp(14px,3vw,24px)' }}>
            <h2 style={{ margin:'0 0 20px', fontSize:18, fontWeight:800, color:C.text }}>New Treatment Plan</h2>
            <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:14, marginBottom:14 }}>
              <Field label="Plan Name *" value={form.name} onChange={v => setForm(f=>({...f, name:v}))} />
              <div>
                <label style={labelSt}>Patient *</label>
                <select value={form.patient} onChange={e=>setForm(f=>({...f, patient:e.target.value}))} style={inputSt}>
                  <option value="">Select patient...</option>
                  {MOCK_PATIENTS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom:14 }}>
              <Field label="Diagnosis *" value={form.diagnosis} onChange={v => setForm(f=>({...f, diagnosis:v}))} />
            </div>
            <div style={{ marginBottom:14 }}>
              <Field label="Treatment Goals" value={form.goals} onChange={v => setForm(f=>({...f, goals:v}))} placeholder="Replace missing tooth, restore chewing function, improve aesthetics" />
            </div>
            <div style={{ marginBottom:14 }}>
              <Field label="Treatment Approach *" value={form.approach} onChange={v => setForm(f=>({...f, approach:v}))} />
            </div>
            <div style={{ marginBottom:20 }}>
              <Field label="Estimated Duration" value={form.duration} onChange={v => setForm(f=>({...f, duration:v}))} />
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button onClick={() => setShowNewPlan(false)} style={{
                padding:'10px 20px', background:'#F1F5F9', color:C.text,
                border:'none', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700,
              }}>Cancel</button>
              <button onClick={handleCreate} style={{
                padding:'10px 20px', background:C.primary, color:'#fff',
                border:'none', borderRadius:10, cursor:'pointer', fontFamily:'inherit', fontWeight:700,
                boxShadow:'0 4px 14px rgba(30,64,175,.3)',
              }}>Create Plan</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Department templates section */}
      <div style={{ background:'#fff', borderRadius:18, border:`1px solid ${C.border}`, boxShadow:'0 4px 20px rgba(0,0,0,.06)', overflow:'hidden', marginBottom:24 }}>
        <div style={{ padding:'16px 22px', borderBottom:`1px solid ${C.border}` }}>
          <h2 style={{ margin:0, fontSize:16, fontWeight:800, color:C.text }}>Department templates</h2>
          <p style={{ margin:'4px 0 0', fontSize:12, color:C.textMuted }}>Click "Use template" and select a patient.</p>
        </div>
        {TREATMENT_TEMPLATES.map((t, i) => (
          <div key={t.id} style={{
            padding:'16px 22px', borderBottom: i===TREATMENT_TEMPLATES.length-1?'none':`1px solid ${C.borderLight}`,
            display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:20,
          }}>
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:C.text }}>{t.name}</p>
              <p style={{ margin:'0 0 2px', fontSize:12, color:C.textMuted }}>Diagnosis: {t.diagnosis}</p>
              <p style={{ margin:'0 0 2px', fontSize:12, color:C.textMuted }}>{t.approach}</p>
              <p style={{ margin:'0 0 6px', fontSize:12, color:C.textMuted }}>Duration: {t.duration}</p>
              <button style={{ background:'none', border:'none', cursor:'pointer', color:C.primary, fontFamily:'inherit', fontWeight:600, fontSize:12, padding:0 }}>▼ More</button>
            </div>
            <button onClick={() => handleUseTemplate(t)} style={{
              padding:'8px 18px', background:C.primaryLight, color:C.primary,
              border:`1px solid ${C.primary}`, borderRadius:9, cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13, flexShrink:0,
            }}>+ Use template</button>
          </div>
        ))}
      </div>

      {/* Active plans */}
      <h2 style={{ fontSize:18, fontWeight:800, color:C.text, margin:'0 0 14px' }}>Active Treatment Plans ({plans.length})</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {plans.map(plan => (
          <div key={plan.id} style={{
            background:'#fff', borderRadius:14, border:`1px solid ${C.border}`,
            padding:'16px 20px', boxShadow:'0 2px 8px rgba(0,0,0,.04)',
            display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12,
          }}>
            <div>
              <p style={{ margin:'0 0 2px', fontSize:15, fontWeight:800, color:C.text }}>{plan.title}</p>
              <p style={{ margin:'0 0 2px', fontSize:12, color:C.primary, fontWeight:600 }}>Patient: {plan.patient}</p>
              <p style={{ margin:'0 0 2px', fontSize:12, color:C.textMuted }}>Stage {plan.stage} of {plan.totalStages}</p>
              <p style={{ margin:0, fontSize:11, color:C.textMuted }}>Started: {plan.started} · Expected: {plan.expected}</p>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:80, height:6, background:C.borderLight, borderRadius:3, overflow:'hidden' }}>
                <div style={{ width:`${(plan.stage/plan.totalStages)*100}%`, height:'100%', background:plan.status==='completed'?'#10B981':C.primary, borderRadius:3 }} />
              </div>
              <span style={{
                padding:'4px 10px', borderRadius:20, fontSize:11, fontWeight:700,
                background: plan.status==='completed' ? '#D1FAE5' : C.primaryLight,
                color: plan.status==='completed' ? '#059669' : C.primary,
              }}>
                {plan.status==='completed' ? '✅ Completed' : '🔵 Active'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div style={{
      position:'fixed', inset:0, background:'rgba(15,23,42,.6)', zIndex:1000,
      display:'flex', alignItems:'center', justifyContent:'center', padding:'16px',
      backdropFilter:'blur(4px)',
    }} onClick={e => { if (e.target===e.currentTarget) onClose(); }}>
      <div style={{
        background:'#fff', borderRadius:20, boxShadow:'0 24px 64px rgba(0,0,0,.2)',
        width:'calc(100% - 32px)', maxWidth:680, maxHeight:'90vh', overflowY:'auto',
        animation:'fadeUp .25s ease',
      }}>
        {children}
      </div>
    </div>
  );
}

const labelSt = { display:'block', fontSize:11, fontWeight:700, color:'#64748B', textTransform:'uppercase', letterSpacing:.7, marginBottom:6 };
const inputSt = { width:'100%', padding:'11px 14px', border:'1.5px solid #E2E8F0', borderRadius:10, fontSize:14, fontFamily:'inherit', background:'#F8FAFC', boxSizing:'border-box' };

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label style={labelSt}>{label}</label>
      <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={inputSt} />
    </div>
  );
}
