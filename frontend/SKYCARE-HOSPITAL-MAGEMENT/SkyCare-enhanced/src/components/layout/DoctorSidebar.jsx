import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../utils/constants';

const SIDEBAR_W   = 248;
const COLLAPSED_W = 64;
const activeBg    = 'linear-gradient(90deg, #6366F1, #818CF8)';
const activeShadow= '0 4px 18px rgba(99,102,241,.35)';

const ICON_PATHS = {
  home:        'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10',
  queue:       'M3 6h18M3 12h18M3 18h18',
  appointments:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z M12 14h.01M8 14h.01M16 14h.01',
  user:        'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  treatment:   'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  userCircle:  'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 11a3 3 0 100-6 3 3 0 000 6z',
  briefcase:   'M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2',
  fileText:    'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8',
  settings:    'M12 15a3 3 0 100-6 3 3 0 000 6z',
  stethoscope: 'M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6 6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 10.3.3',
  chevronLeft: 'M15 18l-6-6 6-6',
  logout:      'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  lab:         'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v11l-4 9h14l-4-9V3',
  activity:    'M22 12h-4l-3 9L9 3l-3 9H2',
};

function Icon({ name, color = '#fff', size = 17 }) {
  const d = ICON_PATHS[name] || ICON_PATHS.home;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {d.split(' M').map((part, i) => (
        <path key={i} d={i === 0 ? part : 'M' + part} />
      ))}
    </svg>
  );
}

export default function DoctorSidebar({ page, setPage, collapsed, setCollapsed, navItems }) {
  const { logout, user } = useAuth();
  const isAdmin    = user?.role === 'admin';
  const isLab      = user?.role === 'lab';
  const isPharmacy = user?.role === 'pharmacy';
  const isStaff    = user?.role === 'staff';

  const portalLabel =
    isAdmin    ? 'Admin Portal'    :
    isLab      ? 'Lab Portal'      :
    isPharmacy ? 'Pharmacy Portal' :
    isStaff    ? 'Reception'       :
    'Doctor Portal';

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : isAdmin ? 'Administrator' : isLab ? 'Lab Technician' : isPharmacy ? 'Pharmacist' : isStaff ? 'Reception Staff' : 'Doctor';

  const roleSubtitle =
    isAdmin    ? 'Administrator'    :
    isLab      ? 'Lab Technician'   :
    isPharmacy ? 'Pharmacist'       :
    isStaff    ? 'Reception Staff'  :
    user?.specialization || 'Doctor';

  // Accent color per role
  const accentColor =
    isAdmin    ? '#6366F1' :
    isLab      ? '#7C3AED' :
    isPharmacy ? '#059669' :
    isStaff    ? '#0891B2' :
    '#6366F1';

  const accentGlow =
    isAdmin    ? 'rgba(99,102,241,.35)'   :
    isLab      ? 'rgba(124,58,237,.35)'   :
    isPharmacy ? 'rgba(5,150,105,.35)'    :
    isStaff    ? 'rgba(8,145,178,.35)'    :
    'rgba(99,102,241,.35)';

  const activeBg =
    isPharmacy ? 'linear-gradient(90deg, #059669, #10B981)' :
    isStaff    ? 'linear-gradient(90deg, #0891B2, #06B6D4)' :
    isLab      ? 'linear-gradient(90deg, #7C3AED, #6366F1)' :
    'linear-gradient(90deg, #6366F1, #818CF8)';

  const activeShadowColor =
    isPharmacy ? '0 4px 18px rgba(5,150,105,.35)'  :
    isStaff    ? '0 4px 18px rgba(8,145,178,.35)'   :
    isLab      ? '0 4px 18px rgba(124,58,237,.35)'  :
    activeShadow;

  const sidebarIcon =
    isLab      ? 'lab'         :
    isPharmacy ? 'briefcase'   :
    'stethoscope';

  const dotColor =
    isPharmacy ? '#6EE7B7' :
    isStaff    ? '#67E8F9' :
    isLab      ? '#A78BFA' :
    '#06B6D4';

  const hoverBg =
    isPharmacy ? 'rgba(5,150,105,.15)'  :
    isStaff    ? 'rgba(8,145,178,.15)'  :
    'rgba(99,102,241,.15)';

  const w = collapsed ? COLLAPSED_W : SIDEBAR_W;

  return (
    <aside style={{
      width: w, minWidth: w, maxWidth: w,
      background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 55%, #1E293B 100%)',
      height: '100vh',
      display: 'flex', flexDirection: 'column',
      transition: 'width .25s cubic-bezier(.4,0,.2,1), min-width .25s cubic-bezier(.4,0,.2,1)',
      flexShrink: 0, position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '4px 0 32px rgba(0,0,0,.25)',
      overflow: 'hidden',
    }}>

      <div onClick={() => setCollapsed(!collapsed)} style={{
        padding: collapsed ? '18px 13px' : '18px 16px',
        borderBottom: '1px solid rgba(255,255,255,.07)',
        display: 'flex', alignItems: 'center', gap: 10,
        cursor: 'pointer', userSelect: 'none', minHeight: 66, flexShrink: 0,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 11, flexShrink: 0,
          background: isLab
            ? 'linear-gradient(135deg, #7C3AED, #6366F1)'
            : 'linear-gradient(135deg, #6366F1, #06B6D4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px ' + accentGlow,
        }}>
          <Icon name={sidebarIcon} color="#fff" size={18} />
        </div>
        {!collapsed && (
          <>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <p style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: 14, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: -.2 }}>SkyCare</p>
              <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,.3)', fontSize: 8.5, letterSpacing: 1.5, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>{portalLabel}</p>
            </div>
            <div style={{
              width: 20, height: 20, borderRadius: 6, flexShrink: 0,
              background: 'rgba(255,255,255,.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="chevronLeft" color="rgba(255,255,255,.35)" size={11} />
            </div>
          </>
        )}
      </div>

      {!collapsed && (
        <div style={{
          margin: '10px 10px 6px', padding: '9px 12px', borderRadius: 11,
          background: `${accentColor}18`,
          border: `1px solid ${accentColor}30`,
          flexShrink: 0,
        }}>
          <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {isAdmin ? displayName : `Dr. ${displayName}`}
          </p>
          <p style={{ margin: '2px 0 0', color: '#A5B4FC', fontSize: 9.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {roleSubtitle}
          </p>
        </div>
      )}

      {!collapsed && (
        <p style={{
          margin: '8px 16px 4px', fontSize: 9, fontWeight: 700,
          color: 'rgba(255,255,255,.2)', textTransform: 'uppercase', letterSpacing: 1.5, flexShrink: 0,
        }}>Navigation</p>
      )}

      <nav style={{ flex: 1, padding: '2px 6px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map(item => {
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              title={collapsed ? item.label : undefined}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', gap: 10,
                padding: collapsed ? '10px 13px' : '9px 11px',
                borderRadius: 9,
                background: active ? activeBg : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,.45)',
                border: 'none', cursor: 'pointer', textAlign: 'left',
                marginBottom: 1, transition: 'all .15s',
                fontFamily: 'inherit', fontWeight: active ? 700 : 500,
                fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden',
                boxShadow: active ? activeShadowColor : 'none',
                position: 'relative',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = 'rgba(255,255,255,.8)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.45)'; } }}
            >
              {active && (
                <span style={{
                  position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                  width: 3, height: 18, borderRadius: '0 3px 3px 0',
                  background: dotColor,
                }} />
              )}
              <Icon name={item.icon} color={active ? '#fff' : 'rgba(255,255,255,.38)'} size={16} />
              {!collapsed && (
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
              )}
              {!collapsed && active && (
                <span style={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: dotColor, flexShrink: 0,
                  boxShadow: `0 0 8px ${dotColor}b0`,
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/*  */}

      <div style={{ padding: '6px 6px 10px', borderTop: '1px solid rgba(255,255,255,.06)', flexShrink: 0 }}>
        <button
          onClick={logout}
          title={collapsed ? 'Sign Out' : undefined}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: collapsed ? '10px 13px' : '9px 11px',
            borderRadius: 9, background: 'transparent',
            color: 'rgba(255,255,255,.3)', border: 'none', cursor: 'pointer',
            fontSize: 12.5, fontFamily: 'inherit', fontWeight: 500,
            transition: 'all .15s', whiteSpace: 'nowrap', overflow: 'hidden',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.color = '#F87171'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.3)'; }}
        >
          <Icon name="logout" color="currentColor" size={15} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
