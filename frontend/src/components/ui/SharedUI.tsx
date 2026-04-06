import type { ReactNode, CSSProperties } from 'react';
import Icon from './Icon';
import { C } from '../../utils/uiConstants';

/* ── Badge ────────────────────────────────────────────────────────── */
interface BadgeProps {
  children: ReactNode;
  bg?: string;
  color?: string;
  style?: CSSProperties;
}

export function Badge({ children, bg = C.primaryLight, color = C.primary, style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 12px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        background: bg,
        color,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/* ── StatCard ─────────────────────────────────────────────────────── */
interface StatCardProps {
  label: string;
  value: ReactNode;
  iconName: string;
  color: string;
  bg: string;
  trend?: string;
}

export function StatCard({ label, value, iconName, color, bg, trend }: StatCardProps) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 14,
        padding: '14px 16px',
        border: `1px solid ${C.border}`,
        boxShadow: '0 2px 8px rgba(0,0,0,.04)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon name={iconName} color={color} size={20} />
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 'clamp(18px,2vw,24px)', fontWeight: 900, color: C.text, lineHeight: 1 }}>
          {value}
        </p>
        <p
          style={{
            margin: '3px 0 0',
            fontSize: 11,
            fontWeight: 600,
            color: C.textMuted,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </p>
        {trend && <p style={{ margin: '2px 0 0', fontSize: 10, color, fontWeight: 600 }}>{trend}</p>}
      </div>
    </div>
  );
}

/* ── EmptyState ───────────────────────────────────────────────────── */
interface EmptyStateProps {
  iconName: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ iconName, title, subtitle }: EmptyStateProps) {
  return (
    <div style={{ textAlign: 'center', padding: '32px 16px' }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: C.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 14px',
        }}
      >
        <Icon name={iconName} color={C.textMuted} size={24} />
      </div>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.textMuted }}>{title}</p>
      {subtitle && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#94A3B8' }}>{subtitle}</p>}
    </div>
  );
}

/* ── Modal ────────────────────────────────────────────────────────── */
interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, children, onClose }: ModalProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,.45)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 20,
          padding: 'clamp(20px,3vw,28px)',
          width: '90%',
          maxWidth: 420,
          boxShadow: '0 20px 60px rgba(0,0,0,.2)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.text }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: 'none',
              background: C.bg,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="x" size={16} color={C.textMuted} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
