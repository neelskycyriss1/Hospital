import React from 'react';
import { C } from '../../utils/constants';
import { DOCTOR_NAV_ITEMS, ADMIN_NAV_ITEMS } from '../../utils/doctorConstants';
import { NAV_ITEMS } from '../../utils/constants';
import Icon from '../ui/Icon';
import { useAuth } from '../../context/AuthContext';

export default function TopBar({ page, setPage, onMenuToggle, isMobile, isTablet }) {
  const { user } = useAuth();
  const isDoctor = user?.role === 'doctor';
  const isAdmin  = user?.role === 'admin';
  const isStaff  = isDoctor || isAdmin;

  const allNavItems = isDoctor ? DOCTOR_NAV_ITEMS : isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  const currentNav  = allNavItems.find(n => n.key === page);
  const defaultPage = isDoctor ? 'doc-dashboard' : isAdmin ? 'adm-dashboard' : 'dashboard';

  const fullName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.phone
    : 'User';
  const displayName = isDoctor ? `Dr. ${fullName}` : fullName;
  const initials = fullName.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const roleLabel = isDoctor
    ? `Doctor${user?.department ? ' · ' + user.department : ''}`
    : isAdmin ? 'Administrator'
    : `MRN: ${user?.mrn || ''}`;

  const isCompact = isMobile || isTablet;

  return (
    <header style={{
      background: '#fff',
      borderBottom: `1px solid ${C.border}`,
      padding: isMobile ? '0 12px' : isTablet ? '0 16px' : '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 50,
      boxShadow: '0 1px 8px rgba(99,102,241,.07)',
      minHeight: isMobile ? 56 : 64,
      gap: 8,
    }}>
      {/* Left: hamburger + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12, minWidth: 0 }}>
        <button onClick={onMenuToggle} style={{
          width: isMobile ? 36 : 38, height: isMobile ? 36 : 38,
          borderRadius: 10, background: '#EEF2FF', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0, transition: 'all .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#C7D2FE'}
        onMouseLeave={e => e.currentTarget.style.background = '#EEF2FF'}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        {/* Breadcrumb — hide on xs phones */}
        {!isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span
              onClick={() => setPage(defaultPage)}
              style={{
                fontSize: 13, cursor: 'pointer', fontWeight: 600,
                color: page === defaultPage ? '#6366F1' : C.textMuted,
                whiteSpace: 'nowrap', transition: 'color .15s',
              }}
            >Dashboard</span>
            {page !== defaultPage && currentNav && (
              <>
                <Icon name="chevronRight" size={13} color={C.textMuted} />
                <span style={{
                  fontSize: 13, color: '#6366F1', fontWeight: 700,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {currentNav.label}
                </span>
              </>
            )}
          </div>
        )}

        {/* On mobile show current page name */}
        {isMobile && (
          <span style={{ fontSize: 14, fontWeight: 800, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentNav?.label || 'Dashboard'}
          </span>
        )}
      </div>

      {/* Right: role badge + icons + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: isCompact ? 6 : 10, flexShrink: 0 }}>
        {/* Role badge — desktop only */}
        {!isCompact && isStaff && (
          <div style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: isDoctor ? '#EEF2FF' : '#F5F3FF',
            color: isDoctor ? '#6366F1' : '#7C3AED',
            border: `1px solid ${isDoctor ? '#6366F133' : '#7C3AED33'}`,
          }}>
            {isDoctor ? '🩺 Doctor' : '🛡 Admin'}
          </div>
        )}

        {/* Bell */}
        <button style={{
          width: isCompact ? 34 : 38, height: isCompact ? 34 : 38,
          borderRadius: 10, background: '#EEF2FF', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', position: 'relative', flexShrink: 0,
          transition: 'all .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#C7D2FE'}
        onMouseLeave={e => e.currentTarget.style.background = '#EEF2FF'}
        >
          <Icon name="bell" color="#6366F1" size={16} />
          <span style={{
            position: 'absolute', top: 7, right: 7,
            width: 6, height: 6, borderRadius: '50%',
            background: '#EF4444', border: '2px solid #fff',
          }} />
        </button>

        {/* Settings — tablet+ */}
        {!isMobile && (
          <button style={{
            width: 38, height: 38, borderRadius: 10,
            background: '#EEF2FF', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, transition: 'all .15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#C7D2FE'}
          onMouseLeave={e => e.currentTarget.style.background = '#EEF2FF'}
          >
            <Icon name="settings" color="#6366F1" size={16} />
          </button>
        )}

        <div style={{ width: 1, height: 24, background: C.border, flexShrink: 0 }} />

        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: isCompact ? 34 : 38, height: isCompact ? 34 : 38,
            borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #6366F1, #06B6D4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 13,
            boxShadow: '0 2px 10px rgba(99,102,241,.3)',
          }}>{initials}</div>
          {/* Name — laptop+ only */}
          {!isCompact && (
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>{displayName}</p>
              <p style={{ margin: '2px 0 0', fontSize: 10, color: C.textMuted, fontWeight: 500, whiteSpace: 'nowrap' }}>{roleLabel}</p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
