import type { ReactNode, CSSProperties, ButtonHTMLAttributes } from 'react';
import Icon from './Icon';
import { C } from '../../utils/uiConstants';

const VARIANT_STYLES: Record<string, CSSProperties> = {
  primary: {
    background: `linear-gradient(135deg, ${C.primary}, ${C.primaryMid})`,
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px rgba(99,102,241,.3)',
  },
  secondary: {
    background: C.primaryLight,
    color: C.primary,
    border: 'none',
  },
  accent: {
    background: `linear-gradient(135deg, ${C.cyan}, ${C.accent})`,
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px rgba(6,182,212,.3)',
  },
  success: {
    background: 'linear-gradient(135deg, #059669, #10B981)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px rgba(16,185,129,.3)',
  },
  danger: {
    background: '#FEE2E2',
    color: C.danger,
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: C.textMuted,
    border: `1.5px solid ${C.border}`,
  },
  white: {
    background: '#fff',
    color: C.primary,
    border: `1.5px solid rgba(99,102,241,.2)`,
    boxShadow: '0 4px 12px rgba(0,0,0,.08)',
  },
  whatsapp: {
    background: '#22C55E',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px rgba(34,197,94,.3)',
  },
};

const SIZE_STYLES: Record<string, CSSProperties> = {
  sm: { padding: '7px 14px', fontSize: 12 },
  md: { padding: '10px 20px', fontSize: 13 },
  lg: { padding: '12px 26px', fontSize: 14 },
};

interface RichButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT_STYLES;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  iconLeft?: string;
  iconRight?: string;
  loading?: boolean;
  children: ReactNode;
}

export default function RichButton({
  variant = 'primary',
  size = 'md',
  fullWidth,
  iconLeft,
  iconRight,
  loading,
  disabled,
  children,
  style,
  ...rest
}: RichButtonProps) {
  const vs = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const ss = SIZE_STYLES[size];

  return (
    <button
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        fontWeight: 700,
        borderRadius: 10,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        transition: 'all .18s',
        opacity: disabled || loading ? 0.55 : 1,
        width: fullWidth ? '100%' : undefined,
        ...vs,
        ...ss,
        ...style,
      }}
      {...rest}
    >
      {loading && (
        <span
          style={{
            width: 14,
            height: 14,
            border: '2px solid rgba(255,255,255,.3)',
            borderTopColor: '#fff',
            borderRadius: '50%',
            animation: 'spin .6s linear infinite',
          }}
        />
      )}
      {iconLeft && <Icon name={iconLeft} size={size === 'sm' ? 14 : 16} color="currentColor" />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 14 : 16} color="currentColor" />}
    </button>
  );
}
