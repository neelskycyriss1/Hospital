import React from 'react';
import Icon from './Icon';
import { C } from '../../utils/constants';

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color = C.primary, bg = C.primaryLight }) {
  return (
    <span style={{
      background: bg, color, fontSize: 11, fontWeight: 700,
      padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap', letterSpacing: .2,
    }}>
      {children}
    </span>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, iconName, color, bg, trend }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14,
      border: `1.5px solid ${C.border}`,
      boxShadow: '0 2px 10px rgba(0,0,0,.04)',
      padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 13, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon name={iconName} color={color} size={20} />
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 900, color: C.text, lineHeight: 1 }}>{value}</p>
        <p style={{ margin: '3px 0 0', fontSize: 11, color: C.textMuted, fontWeight: 500 }}>{label}</p>
        {trend && <p style={{ margin: '1px 0 0', fontSize: 10, color, fontWeight: 600 }}>{trend}</p>}
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ iconName, title, subtitle }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: 'clamp(24px,4vw,40px) 20px', gap: 10,
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: '50%', background: '#EEF2FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={iconName} color='#6366F1' size={22} />
      </div>
      <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: C.text, textAlign: 'center' }}>{title}</p>
      {subtitle && (
        <p style={{ margin: 0, fontSize: 12, color: C.textMuted, textAlign: 'center', maxWidth: 260 }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
const TOAST_STYLES = {
  success: { bg: '#F0FDF4', border: '#22C55E', text: '#15803D', icon: 'check'         },
  error:   { bg: '#FEF2F2', border: '#EF4444', text: '#DC2626', icon: 'x'             },
  info:    { bg: '#EEF2FF', border: '#A5B4FC', text: '#6366F1', icon: 'alertTriangle' },
  warning: { bg: '#FEFCE8', border: '#EAB308', text: '#A16207', icon: 'alertTriangle' },
};

export function Toast({ msg, type = 'success', onClose }) {
  const s = TOAST_STYLES[type] || TOAST_STYLES.info;
  return (
    <div style={{
      position: 'fixed', top: 16, right: 16, zIndex: 9999,
      background: s.bg, border: `1.5px solid ${s.border}`, borderRadius: 14,
      padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: '0 8px 32px rgba(0,0,0,.14)',
      maxWidth: 'min(370px, calc(100vw - 32px))', minWidth: 240,
      animation: 'fadeUp .3s ease',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: `${s.border}22`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon name={s.icon} size={13} color={s.border} />
      </div>
      <span style={{ color: s.text, fontWeight: 600, fontSize: 13, flex: 1, lineHeight: 1.4 }}>{msg}</span>
      <button
        onClick={onClose}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: s.text, fontSize: 18, lineHeight: 1, padding: '2px 4px', flexShrink: 0 }}
      >×</button>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ title, children, onClose, maxWidth = 430 }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,.55)', zIndex: 500,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px', backdropFilter: 'blur(4px)',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20,
        width: '100%', maxWidth,
        maxHeight: 'calc(100vh - 32px)', overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,.25)', animation: 'fadeUp .25s ease',
      }}>
        {title && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '18px 20px', borderBottom: `1px solid ${C.border}`,
            position: 'sticky', top: 0, background: '#fff', zIndex: 1, borderRadius: '20px 20px 0 0',
          }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text }}>{title}</h3>
            <button
              onClick={onClose}
              style={{
                background: '#F1F5F9', border: 'none', borderRadius: 8,
                width: 30, height: 30, display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
              }}
            >
              <Icon name="x" size={14} color={C.textMuted} />
            </button>
          </div>
        )}
        <div style={{ padding: 'clamp(16px, 3vw, 24px)' }}>{children}</div>
      </div>
    </div>
  );
}
