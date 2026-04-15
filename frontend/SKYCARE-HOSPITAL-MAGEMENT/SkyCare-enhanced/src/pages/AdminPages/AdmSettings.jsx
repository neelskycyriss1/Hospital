import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';
import { useToast } from '../../context/ToastContext';

const TABS = ['General','Pricing','Discount','Tax','Notification'];

function FieldGroup({ children }) {
  return <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16 }}>{children}</div>;
}
function Field({ label, hint, value, onChange, type='text' }) {
  return (
    <div>
      <label style={{ display:'block',fontSize:11,fontWeight:700,color:C.textMuted,marginBottom:5 }}>{label}</label>
      <input type={type} value={value} onChange={e=>onChange(e.target.value)}
        style={{ width:'100%',padding:'9px 12px',borderRadius:9,border:'1.5px solid '+C.border,fontSize:13,fontFamily:'inherit',outline:'none',boxSizing:'border-box' }} />
      {hint && <p style={{ margin:'4px 0 0',fontSize:10,color:C.textMuted }}>{hint}</p>}
    </div>
  );
}
function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid '+C.borderLight }}>
      <span style={{ fontSize:13,fontWeight:600,color:C.text }}>{label}</span>
      <button onClick={()=>onChange(!value)} style={{
        width:42,height:24,borderRadius:12,border:'none',cursor:'pointer',padding:0,position:'relative',
        background:value?C.primary:C.border,transition:'background .2s',
      }}>
        <span style={{ position:'absolute',top:2,left:value?18:2,width:20,height:20,borderRadius:'50%',background:'#fff',transition:'left .2s',display:'block',boxShadow:'0 1px 4px rgba(0,0,0,.2)' }} />
      </button>
    </div>
  );
}

export default function AdmSettings() {
  const { isMobile, isTablet } = useResponsive();
  const { showToast } = useToast();
  const [tab, setTab] = useState('General');
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';

  const [general, setGeneral] = useState({ name:'SR Dental Hospital', email:'admin@srdental.com', phone:'9701939859', address:'54-3-15/2, Hyderabad', regNo:'HYD-2010-DHC', type:'DENTAL', branches:'2', timeout:'30' });
  const [pricing, setPricing] = useState({ newReg:'200', revisit:'100', emergency:'500', priority:'300', defaultFee:'500', minLab:'100', followUp:'150' });
  const [discount, setDiscount] = useState({ child:'10', senior:'15', followUp:'20', bulkLab:'25', prepay:'10' });
  const [tax, setTax] = useState({ applicable:true, rate:'18', gstin:'22AAAAA0000A1Z5' });
  const [notif, setNotif] = useState({ email:true, sms:false, whatsapp:true, reminderHours:'24' });

  const setG = (k,v) => setGeneral(f=>({...f,[k]:v}));
  const setP = (k,v) => setPricing(f=>({...f,[k]:v}));
  const setD = (k,v) => setDiscount(f=>({...f,[k]:v}));
  const setT = (k,v) => setTax(f=>({...f,[k]:v}));
  const setN = (k,v) => setNotif(f=>({...f,[k]:v}));

  const handleSave = () => showToast('Settings saved successfully','success');

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Hospital Settings</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>Configure your hospital system</p>
        </div>
        <button onClick={handleSave} style={{ padding:'9px 18px',borderRadius:10,border:'none',background:C.primary,color:'#fff',fontFamily:'inherit',fontWeight:800,fontSize:13,cursor:'pointer',boxShadow:'0 4px 14px rgba(99,102,241,.35)' }}>Save Changes</button>
      </div>

      <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        {/* Tabs */}
        <div style={{ display:'flex',borderBottom:'1px solid '+C.border,overflowX:'auto' }}>
          {TABS.map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{
              padding:'12px 20px',border:'none',background:'none',cursor:'pointer',fontFamily:'inherit',
              fontWeight:tab===t?800:600,fontSize:13,color:tab===t?C.primary:C.textMuted,
              borderBottom:tab===t?'2px solid '+C.primary:'2px solid transparent',
              whiteSpace:'nowrap',transition:'all .15s',flexShrink:0,
            }}>{t}</button>
          ))}
        </div>

        <div style={{ padding:'20px 20px' }}>
          {tab==='General' && (
            <>
              <FieldGroup>
                <Field label="Hospital Name" value={general.name} onChange={v=>setG('name',v)} hint="Hospital name displayed across the system" />
                <Field label="Hospital Address" value={general.address} onChange={v=>setG('address',v)} hint="Hospital full address" />
                <Field label="Hospital Email" value={general.email} onChange={v=>setG('email',v)} type="email" hint="Hospital contact email" />
                <Field label="Hospital Phone" value={general.phone} onChange={v=>setG('phone',v)} hint="Hospital contact phone" />
                <Field label="Registration Number" value={general.regNo} onChange={v=>setG('regNo',v)} hint="Hospital registration/license number" />
                <Field label="Hospital Type" value={general.type} onChange={v=>setG('type',v)} hint="e.g. DENTAL, GENERAL" />
                <Field label="Total Branches" value={general.branches} onChange={v=>setG('branches',v)} type="number" hint="Total number of branches" />
                <Field label="Session Timeout (mins)" value={general.timeout} onChange={v=>setG('timeout',v)} type="number" hint="Session timeout in minutes" />
              </FieldGroup>
            </>
          )}

          {tab==='Pricing' && (
            <>
              <p style={{ margin:'0 0 16px',fontSize:11,color:C.textMuted,background:C.primaryLight,padding:'10px 14px',borderRadius:9 }}>💡 Configure fees for patient registration and consultations (INR)</p>
              <FieldGroup>
                <Field label="New Registration Fee (INR)" value={pricing.newReg} onChange={v=>setP('newReg',v)} type="number" hint="Fee for new patient registration" />
                <Field label="Revisit Fee (INR)" value={pricing.revisit} onChange={v=>setP('revisit',v)} type="number" hint="Fee for follow-up visits (reduced rate)" />
                <Field label="Emergency Fee (INR)" value={pricing.emergency} onChange={v=>setP('emergency',v)} type="number" hint="Emergency consultation fee" />
                <Field label="Priority Fee (INR)" value={pricing.priority} onChange={v=>setP('priority',v)} type="number" hint="Fee for priority patients" />
                <Field label="Default Consultation Fee (INR)" value={pricing.defaultFee} onChange={v=>setP('defaultFee',v)} type="number" hint="Default fee for new doctors" />
                <Field label="Minimum Lab Test Fee (INR)" value={pricing.minLab} onChange={v=>setP('minLab',v)} type="number" hint="Minimum fee for any lab test" />
              </FieldGroup>
            </>
          )}

          {tab==='Discount' && (
            <>
              <p style={{ margin:'0 0 16px',fontSize:11,color:C.textMuted,background:'#FFFBEB',padding:'10px 14px',borderRadius:9 }}>💡 Configure discount percentages for various patient categories</p>
              <FieldGroup>
                <Field label="Child Discount (%)" value={discount.child} onChange={v=>setD('child',v)} type="number" hint="Discount percentage for children (under 12)" />
                <Field label="Senior Citizen Discount (%)" value={discount.senior} onChange={v=>setD('senior',v)} type="number" hint="Discount for senior citizens (65+)" />
                <Field label="Follow-Up Discount (%)" value={discount.followUp} onChange={v=>setD('followUp',v)} type="number" hint="Discount percentage for follow-up visits" />
                <Field label="Bulk Lab Tests Discount (%)" value={discount.bulkLab} onChange={v=>setD('bulkLab',v)} type="number" hint="Discount for ordering 5+ lab tests" />
                <Field label="Treatment Prepay Discount (%)" value={discount.prepay} onChange={v=>setD('prepay',v)} type="number" hint="Discount for prepaying full treatment plan" />
              </FieldGroup>
            </>
          )}

          {tab==='Tax' && (
            <>
              <FieldGroup>
                <Field label="GST Rate (%)" value={tax.rate} onChange={v=>setT('rate',v)} type="number" hint="GST rate percentage on services" />
                <Field label="GST Registration Number" value={tax.gstin} onChange={v=>setT('gstin',v)} hint="Hospital GSTIN displayed on invoices" />
              </FieldGroup>
              <Toggle label="GST Applicable" value={tax.applicable} onChange={v=>setT('applicable',v)} />
              <div style={{ marginTop:16,padding:'14px',background:'#F8FAFC',borderRadius:11 }}>
                <p style={{ margin:'0 0 6px',fontWeight:800,fontSize:13,color:C.text }}>Tax Information</p>
                <p style={{ margin:'0 0 4px',fontSize:12,color:C.textMuted }}><strong>GST Rate:</strong> The percentage of GST applied to all billable services.</p>
                <p style={{ margin:'0 0 4px',fontSize:12,color:C.textMuted }}><strong>GST Applicable:</strong> Toggle to enable/disable GST on invoices.</p>
                <p style={{ margin:0,fontSize:12,color:C.textMuted }}><strong>GST Registration Number:</strong> Your hospital's GSTIN displayed on invoices.</p>
              </div>
            </>
          )}

          {tab==='Notification' && (
            <>
              <Field label="Appointment Reminder Hours" value={notif.reminderHours} onChange={v=>setN('reminderHours',v)} type="number" hint="Hours before appointment to send reminder" />
              <div style={{ marginTop:16 }}>
                <p style={{ margin:'0 0 4px',fontSize:13,fontWeight:700,color:C.text }}>Notification Channels</p>
                <Toggle label="Email Notifications" value={notif.email} onChange={v=>setN('email',v)} />
                <Toggle label="SMS Notifications" value={notif.sms} onChange={v=>setN('sms',v)} />
                <Toggle label="WhatsApp Notifications" value={notif.whatsapp} onChange={v=>setN('whatsapp',v)} />
              </div>
              <div style={{ marginTop:16,padding:'14px',background:'#F8FAFC',borderRadius:11 }}>
                <p style={{ margin:'0 0 6px',fontWeight:800,fontSize:13,color:C.text }}>Notification Information</p>
                <p style={{ margin:'0 0 4px',fontSize:12,color:C.textMuted }}>Toggle various notification channels for patient communication.</p>
                <p style={{ margin:0,fontSize:12,color:C.textMuted }}><strong>Appointment Reminder:</strong> Hours before appointment to send reminder notifications.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
