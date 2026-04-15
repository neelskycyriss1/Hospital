import React, { useState } from 'react';
import { C } from '../../utils/constants';
import { useResponsive } from '../../utils/responsive';

const TEST_VOLUME = [
  { date:'04/05', count:28, color:'#6366F1' },
  { date:'04/06', count:35, color:'#6366F1' },
  { date:'04/07', count:42, color:'#6366F1' },
  { date:'04/08', count:31, color:'#6366F1' },
  { date:'04/09', count:18, color:'#6366F1' },
  { date:'04/10', count:44, color:'#6366F1' },
  { date:'04/11', count:34, color:'#7C3AED' },
];

const BY_CATEGORY = [
  { cat:'Biochemistry', count:82,  pct:40, color:'#6366F1' },
  { cat:'Haematology',  count:46,  pct:23, color:'#E11D48' },
  { cat:'Endocrine',    count:28,  pct:14, color:'#7C3AED' },
  { cat:'Urinalysis',   count:24,  pct:12, color:'#06B6D4' },
  { cat:'Imaging',      count:14,  pct:7,  color:'#D97706' },
  { cat:'Microbiology', count:8,   pct:4,  color:'#059669' },
];

const TOP_TESTS = [
  { test:'Blood Glucose Fasting', count:44, category:'Biochemistry' },
  { test:'Complete Blood Count',  count:38, category:'Haematology'  },
  { test:'HbA1c',                 count:26, category:'Biochemistry' },
  { test:'TSH',                   count:22, category:'Endocrine'    },
  { test:'Kidney Function Test',  count:20, category:'Biochemistry' },
  { test:'Urine Routine',         count:18, category:'Urinalysis'   },
  { test:'Liver Function Test',   count:16, category:'Biochemistry' },
];

const TAT_DATA = [
  { category:'Biochemistry', avg:4.2, target:6,  color:'#059669' },
  { category:'Haematology',  avg:1.8, target:3,  color:'#059669' },
  { category:'Endocrine',    avg:11,  target:12, color:'#059669' },
  { category:'Urinalysis',   avg:1.5, target:2,  color:'#059669' },
  { category:'Imaging',      avg:0.8, target:1,  color:'#059669' },
];

const STATS_SUMMARY = [
  { label:'Tests Today',       value:'34',  trend:'+6 vs yesterday', color:'#6366F1', bg:'#EEF2FF', icon:'🧪' },
  { label:'This Week',         value:'232', trend:'+18% vs last week',color:'#7C3AED', bg:'#F5F3FF', icon:'📅' },
  { label:'Critical Results',  value:'8',   trend:'This week',        color:'#E11D48', bg:'#FFF1F2', icon:'🚨' },
  { label:'Avg TAT (hrs)',     value:'3.2', trend:'Within target',    color:'#059669', bg:'#ECFDF5', icon:'⏱️' },
];

export default function LabAnalytics() {
  const { isMobile, isTablet } = useResponsive();
  const [period, setPeriod] = useState('Last 7 Days');
  const pad = isMobile ? '12px' : isTablet ? '16px 20px' : 'clamp(20px,3vw,28px)';
  const maxCount = Math.max(...TEST_VOLUME.map(d=>d.count));

  return (
    <div style={{ padding:pad, width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,flexWrap:'wrap',gap:10 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?18:22,fontWeight:900,color:C.text }}>Lab Analytics</h1>
          <p style={{ margin:'3px 0 0',fontSize:12,color:C.textMuted }}>Performance metrics and test volumes</p>
        </div>
        <div style={{ display:'flex',gap:6,flexWrap:'wrap' }}>
          {['Today','Last 7 Days','This Month'].map(p=>(
            <button key={p} onClick={()=>setPeriod(p)} style={{
              padding:'7px 13px',borderRadius:8,border:'1.5px solid '+(period===p?'#7C3AED':C.border),
              background:period===p?'#F5F3FF':'#fff',color:period===p?'#7C3AED':C.text,
              fontFamily:'inherit',fontWeight:700,fontSize:11,cursor:'pointer',
            }}>{p}</button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:12,marginBottom:20 }}>
        {STATS_SUMMARY.map(s=>(
          <div key={s.label} style={{ background:'#fff',borderRadius:13,border:'1.5px solid '+C.border,padding:'14px 16px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
            <span style={{ width:40,height:40,borderRadius:11,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 }}>{s.icon}</span>
            <div>
              <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.textMuted,textTransform:'uppercase' }}>{s.label}</p>
              <p style={{ margin:'2px 0 1px',fontSize:20,fontWeight:900,color:s.color }}>{s.value}</p>
              <p style={{ margin:0,fontSize:10,color:C.textMuted,fontWeight:600 }}>{s.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:20,marginBottom:20 }}>
        {/* Test Volume Trend */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:'16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <h3 style={{ margin:'0 0 14px',fontSize:14,fontWeight:800,color:C.text }}>Daily Test Volume</h3>
          {TEST_VOLUME.map((d,i) => (
            <div key={d.date} style={{ display:'flex',alignItems:'center',gap:10,marginBottom:7 }}>
              <p style={{ margin:0,fontSize:11,color:C.textMuted,width:36,flexShrink:0,fontWeight:600 }}>{d.date}</p>
              <div style={{ flex:1,height:22,background:C.borderLight,borderRadius:6,overflow:'hidden',position:'relative' }}>
                <div style={{ width:((d.count/maxCount)*100)+'%',height:'100%',background:i===TEST_VOLUME.length-1?'linear-gradient(90deg,#7C3AED,#6366F1)':'linear-gradient(90deg,#6366F1,#818CF8)',borderRadius:6,transition:'width .5s',display:'flex',alignItems:'center',paddingLeft:8 }}>
                  {d.count > 10 && <span style={{ fontSize:10,fontWeight:800,color:'rgba(255,255,255,.9)' }}>{d.count}</span>}
                </div>
              </div>
              <p style={{ margin:0,fontSize:11,fontWeight:800,color:'#6366F1',minWidth:24 }}>{d.count}</p>
            </div>
          ))}
        </div>

        {/* Tests by Category */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,padding:'16px',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <h3 style={{ margin:'0 0 14px',fontSize:14,fontWeight:800,color:C.text }}>Tests by Category</h3>
          {BY_CATEGORY.map(c=>(
            <div key={c.cat} style={{ display:'flex',alignItems:'center',gap:10,marginBottom:10 }}>
              <div style={{ width:10,height:10,borderRadius:'50%',background:c.color,flexShrink:0 }} />
              <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text,width:110,flexShrink:0 }}>{c.cat}</p>
              <div style={{ flex:1,height:8,background:C.borderLight,borderRadius:4,overflow:'hidden' }}>
                <div style={{ width:c.pct+'%',height:'100%',background:c.color,borderRadius:4,transition:'width .4s' }} />
              </div>
              <p style={{ margin:0,fontSize:11,fontWeight:700,color:c.color,minWidth:42,textAlign:'right' }}>{c.count} ({c.pct}%)</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:20 }}>
        {/* Top Requested Tests */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Most Requested Tests</h3>
          </div>
          <div style={{ padding:'4px 0' }}>
            {TOP_TESTS.map((t, i) => (
              <div key={t.test} style={{ display:'flex',alignItems:'center',gap:10,padding:'9px 16px',borderBottom:i<TOP_TESTS.length-1?'1px solid '+C.borderLight:'none' }}>
                <span style={{ width:22,height:22,borderRadius:7,background:C.primaryLight,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:900,color:C.primary,flexShrink:0 }}>{i+1}</span>
                <div style={{ flex:1,minWidth:0 }}>
                  <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{t.test}</p>
                  <p style={{ margin:'1px 0 0',fontSize:10,color:C.textMuted }}>{t.category}</p>
                </div>
                <p style={{ margin:0,fontSize:13,fontWeight:800,color:'#6366F1' }}>{t.count}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Turnaround Time */}
        <div style={{ background:'#fff',borderRadius:14,border:'1.5px solid '+C.border,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
          <div style={{ padding:'12px 16px',borderBottom:'1px solid '+C.border }}>
            <h3 style={{ margin:0,fontSize:14,fontWeight:800,color:C.text }}>Avg Turnaround Time</h3>
          </div>
          <div style={{ padding:'16px' }}>
            {TAT_DATA.map(t=>(
              <div key={t.category} style={{ marginBottom:14 }}>
                <div style={{ display:'flex',justifyContent:'space-between',marginBottom:5 }}>
                  <p style={{ margin:0,fontSize:12,fontWeight:700,color:C.text }}>{t.category}</p>
                  <p style={{ margin:0,fontSize:11,fontWeight:800,color:t.avg<=t.target?'#059669':'#E11D48' }}>{t.avg}h <span style={{ color:C.textMuted,fontWeight:400 }}>/ {t.target}h target</span></p>
                </div>
                <div style={{ height:8,background:C.borderLight,borderRadius:4,overflow:'hidden' }}>
                  <div style={{ width:((t.avg/t.target)*100)+'%',height:'100%',background:t.avg<=t.target?'linear-gradient(90deg,#059669,#34D399)':'linear-gradient(90deg,#E11D48,#F87171)',borderRadius:4 }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop:16,padding:'10px 14px',background:'#ECFDF5',borderRadius:10 }}>
              <p style={{ margin:0,fontSize:12,fontWeight:700,color:'#059669' }}>✅ All categories within target TAT this week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
