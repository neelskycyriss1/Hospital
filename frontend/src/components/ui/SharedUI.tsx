import type { ReactNode, CSSProperties } from 'react';
import Icon from './Icon';
import { C } from '../../utils/uiConstants';

/* ── Badge ────────────────────────────────────────────────── */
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
        padding: '3px 10px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        background: bg,
        color,
        whiteSpace: 'nowrap',
        letterSpacing: 0.2,
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/* ── StatCard ─────────────────────────────────────────────── */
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
        border: `1.5px solid ${C.border}`,
        boxShadow: '0 2px 10px rgba(0,0,0,.04)',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 13,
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
        <p style={{ margin: 0, fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 900, color: C.text, lineHeight: 1 }}>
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
        {trend && <p style={{ margin: '1px 0 0', fontSize: 10, color, fontWeight: 600 }}>{trend}</p>}
      </div>
    </div>
  );
}

/* ── EmptyState ───────────────────────────────────────────── */
interface EmptyStateProps {
  iconName: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ iconName, title, subtitle }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(24px,4vw,40px) 20px',
        gap: 10,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: C.primaryLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={iconName} color={C.primary} size={22} />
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

/* ── Modal ────────────────────────────────────────────────── */
interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  maxWidth?: number;
}

export function Modal({ title, children, onClose, maxWidth = 430 }: ModalProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15,23,42,.55)',
        backdropFilter: 'blur(4px)',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 20,
          width: '100%',
          maxWidth,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          boxShadow: '0 24px 60px rgba(0,0,0,.25)',
          animation: 'fadeUp .25s ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '18px 20px',
            borderBottom: `1px solid ${C.border}`,
            position: 'sticky',
            top: 0,
            background: '#fff',
            zIndex: 1,
            borderRadius: '20px 20px 0 0',
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: '#F1F5F9',
              border: 'none',
              borderRadius: 8,
              width: 30,
              height: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Icon name="x" size={14} color={C.textMuted} />
          </button>
        </div>
        <div style={{ padding: 'clamp(16px, 3vw, 24px)' }}>{children}</div>
      </div>
    </div>
  );
}
