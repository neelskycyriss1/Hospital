import React, { useState } from 'react';
import { C } from '../../utils/constants';

export default function Card({ children, style: s = {}, onClick, hoverable = false }) {
  const [hov, setHov] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hoverable && setHov(true)}
      onMouseLeave={() => hoverable && setHov(false)}
      style={{
        background: C.card,
        borderRadius: 16,
        border: `1px solid ${hov && hoverable ? 'rgba(99,102,241,.2)' : C.border}`,
        boxShadow: hov && hoverable
          ? '0 12px 32px rgba(99,102,241,.1)'
          : '0 2px 12px rgba(0,0,0,.04)',
        transition: hoverable ? 'transform .18s, box-shadow .18s, border-color .18s' : undefined,
        transform: hov && hoverable ? 'translateY(-3px)' : undefined,
        cursor: onClick ? 'pointer' : undefined,
        ...s,
      }}
    >
      {children}
    </div>
  );
}
