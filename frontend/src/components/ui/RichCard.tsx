import type { ReactNode, CSSProperties } from 'react';
import { C } from '../../utils/uiConstants';

interface RichCardProps {
  children: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
}

export default function RichCard({ children, style, onClick }: RichCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff',
        borderRadius: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 2px 12px rgba(0,0,0,.04)',
        cursor: onClick ? 'pointer' : undefined,
        transition: 'box-shadow .18s, border-color .18s',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
