import React, { useState } from 'react';
import Icon from './Icon';

const VARIANTS = {
  primary:   { background: '#6366F1', color: '#fff',     border: 'none', boxShadow: '0 4px 14px rgba(99,102,241,.3)' },
  secondary: { background: '#EEF2FF', color: '#6366F1',  border: 'none' },
  accent:    { background: '#06B6D4', color: '#fff',     border: 'none', boxShadow: '0 4px 14px rgba(6,182,212,.3)' },
  danger:    { background: '#FEE2E2', color: '#DC2626',  border: 'none' },
  success:   { background: '#D1FAE5', color: '#059669',  border: 'none' },
  ghost:     { background: 'transparent', color: '#64748B', border: '1.5px solid #E2E8F0' },
  white:     { background: '#fff',    color: '#6366F1',  border: '1.5px solid rgba(99,102,241,.2)' },
  whatsapp:  { background: '#22C55E', color: '#fff',     border: 'none' },
};

const HOVER_VARIANTS = {
  primary:   { background: '#4F46E5', boxShadow: '0 6px 20px rgba(99,102,241,.4)' },
  secondary: { background: '#C7D2FE', color: '#6366F1' },
  accent:    { background: '#0891B2', boxShadow: '0 6px 20px rgba(6,182,212,.4)' },
  danger:    { background: '#FECACA', color: '#B91C1C' },
  success:   { background: '#A7F3D0', color: '#047857' },
  ghost:     { background: '#F1F5F9', color: '#475569' },
  white:     { background: '#EEF2FF', boxShadow: '0 4px 12px rgba(99,102,241,.15)' },
  whatsapp:  { background: '#16A34A' },
};

const SIZES = {
  sm: { padding: '7px 14px', fontSize: 12 },
  md: { padding: '10px 20px', fontSize: 14 },
  lg: { padding: '13px 28px', fontSize: 15 },
};

export default function Button({
  children, onClick, variant = 'primary', size = 'md',
  iconLeft, iconRight, disabled = false, fullWidth = false, style: s = {},
}) {
  const [hov, setHov] = useState(false);
  const v  = VARIANTS[variant] || VARIANTS.primary;
  const hv = HOVER_VARIANTS[variant] || {};
  const sz = SIZES[size] || SIZES.md;
  const iconSize = parseInt(sz.fontSize) - 1;

  const computed = hov && !disabled ? { ...v, ...hv } : v;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: 7,
        fontFamily: "'Plus Jakarta Sans', 'Nunito', sans-serif",
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        borderRadius: 10, transition: 'all .18s',
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : 'auto',
        transform: hov && !disabled ? 'translateY(-1px)' : 'translateY(0)',
        ...computed, ...sz, ...s,
      }}
    >
      {iconLeft  && <Icon name={iconLeft}  size={iconSize} color={computed.color} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize} color={computed.color} />}
    </button>
  );
}
