import React from 'react';
import Icon from '../ui/Icon';

// Show only the 4 most important nav items in bottom nav + "More" to open drawer
const PRIORITY_PATIENT  = ['dashboard','book','appointments','payments'];
const PRIORITY_DOCTOR   = ['doc-dashboard','doc-queue','doc-appointments','doc-patients'];
const PRIORITY_ADMIN    = ['adm-dashboard','adm-doctors','adm-patients','adm-settings'];

export default function BottomNav({ page, setPage, navItems, onMenuOpen }) {
  // Pick top 4 priority items, rest go in drawer
  const first4 = navItems.slice(0, 4);

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
      background: '#1E293B',
      borderTop: '1px solid rgba(255,255,255,.08)',
      display: 'flex', alignItems: 'stretch',
      height: 64,
      boxShadow: '0 -4px 24px rgba(0,0,0,.2)',
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {first4.map(item => {
        const active = page === item.key;
        return (
          <button
            key={item.key}
            onClick={() => setPage(item.key)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 3,
              background: 'transparent', border: 'none', cursor: 'pointer',
              padding: '8px 4px',
              position: 'relative',
              transition: 'all .15s',
            }}
          >
            {active && (
              <span style={{
                position: 'absolute', top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 28, height: 3, borderRadius: '0 0 4px 4px',
                background: 'linear-gradient(90deg, #6366F1, #06B6D4)',
              }} />
            )}
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: active ? 'rgba(99,102,241,.2)' : 'transparent',
              transition: 'all .15s',
            }}>
              <Icon
                name={item.icon}
                size={19}
                color={active ? '#A5B4FC' : 'rgba(255,255,255,.38)'}
              />
            </div>
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: .3,
              color: active ? '#A5B4FC' : 'rgba(255,255,255,.3)',
              whiteSpace: 'nowrap', lineHeight: 1,
            }}>
              {item.label.split(' ')[0]}
            </span>
          </button>
        );
      })}

      {/* More button — opens sidebar drawer */}
      <button
        onClick={onMenuOpen}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 3,
          background: 'transparent', border: 'none', cursor: 'pointer',
          padding: '8px 4px',
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
            stroke="rgba(255,255,255,.38)" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </div>
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: .3,
          color: 'rgba(255,255,255,.3)', lineHeight: 1,
        }}>More</span>
      </button>
    </nav>
  );
}
