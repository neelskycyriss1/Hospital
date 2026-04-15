import React from 'react';
import { NAV_ITEMS, C } from '../../utils/constants';
import Icon from '../ui/Icon';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  const { logout, user } = useAuth();
  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.phone : 'Patient';

  const W = collapsed ? 68 : 256;

  return (
    <aside style={{
      width: W, minWidth: W, maxWidth: W,
      background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 55%, #1E293B 100%)',
      height: '100vh',
      display: 'flex', flexDirection: 'column',
      transition: 'width .25s cubic-bezier(.4,0,.2,1), min-width .25s, max-width .25s',
      flexShrink: 0, position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '4px 0 24px rgba(0,0,0,.2)',
      overflow: 'hidden',
    }}>
      {/* Logo / collapse toggle */}
      <div onClick={() => setCollapsed(c => !c)} style={{
        padding: collapsed ? '18px 14px' : '18px 16px',
        borderBottom: '1px solid rgba(255,255,255,.07)',
        display: 'flex', alignItems: 'center', gap: 11,
        cursor: 'pointer', userSelect: 'none', minHeight: 68,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 11, flexShrink: 0,
          background: 'linear-gradient(135deg, #6366F1, #06B6D4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 3px 12px rgba(99,102,241,.45)',
        }}>
          <Icon name="stethoscope" color="#fff" size={18} />
        </div>
        {!collapsed && (
          <>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <p style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: 14, lineHeight: 1, whiteSpace: 'nowrap' }}>SkyCare</p>
              <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,.28)', fontSize: 9, letterSpacing: 1.5, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>Patient Portal</p>
            </div>
            <div style={{
              width: 20, height: 20, borderRadius: 6, flexShrink: 0,
              background: 'rgba(255,255,255,.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="chevronLeft" color="rgba(255,255,255,.3)" size={11} />
            </div>
          </>
        )}
      </div>

      {/* Patient info chip */}
      {!collapsed && (
        <div style={{
          margin: '10px 10px 6px',
          padding: '9px 13px', borderRadius: 11,
          background: 'rgba(99,102,241,.18)',
          border: '1px solid rgba(99,102,241,.3)',
        }}>
          <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {fullName}
          </p>
          <p style={{ margin: '2px 0 0', color: '#A5B4FC', fontSize: 10, fontWeight: 600 }}>
            Patient · {user?.mrn || '—'}
          </p>
        </div>
      )}

      {!collapsed && (
        <p style={{
          margin: '8px 16px 4px',
          fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,.18)',
          textTransform: 'uppercase', letterSpacing: 1.5,
        }}>Navigation</p>
      )}

      <nav style={{ flex: 1, padding: '4px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV_ITEMS.map(item => {
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              title={collapsed ? item.label : undefined}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                gap: 11, padding: collapsed ? '10px 15px' : '10px 12px',
                borderRadius: 10,
                background: active ? 'linear-gradient(90deg, #6366F1, #818CF8)' : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,.42)',
                border: 'none', cursor: 'pointer', textAlign: 'left',
                marginBottom: 2, transition: 'all .15s',
                fontFamily: 'inherit', fontWeight: active ? 700 : 500,
                fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden',
                boxShadow: active ? '0 4px 16px rgba(99,102,241,.35)' : 'none',
                position: 'relative',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(99,102,241,.15)'; e.currentTarget.style.color = 'rgba(255,255,255,.8)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.42)'; } }}
            >
              {active && <span style={{ position:'absolute',left:0,top:'50%',transform:'translateY(-50%)',width:3,height:18,borderRadius:'0 3px 3px 0',background:'#06B6D4' }} />}
              <Icon name={item.icon} color={active ? '#fff' : 'rgba(255,255,255,.35)'} size={17} />
              {!collapsed && <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
              {!collapsed && active && <span style={{ width:6,height:6,borderRadius:'50%',background:'#06B6D4',flexShrink:0,boxShadow:'0 0 8px rgba(6,182,212,.7)' }} />}
            </button>
          );
        })}
      </nav>

      {/*  */}

      <div style={{ padding: '6px 8px 10px', borderTop: '1px solid rgba(255,255,255,.06)' }}>
        <button onClick={logout} title={collapsed ? 'Sign Out' : undefined}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 11,
            padding: collapsed ? '10px 15px' : '10px 12px',
            borderRadius: 10, background: 'transparent',
            color: 'rgba(255,255,255,.28)', border: 'none', cursor: 'pointer',
            fontSize: 13, fontFamily: 'inherit', fontWeight: 500,
            transition: 'all .15s', whiteSpace: 'nowrap', overflow: 'hidden',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.color = '#F87171'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.28)'; }}
        >
          <Icon name="logout" color="currentColor" size={16} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
