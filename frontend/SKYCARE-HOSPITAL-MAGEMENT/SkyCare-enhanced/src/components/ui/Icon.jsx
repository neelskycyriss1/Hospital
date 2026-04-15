import React from 'react';
import { ICON_PATHS } from '../../utils/constants';

export default function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.8, style = {} }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, ...style }}
    >
      <path d={d} />
    </svg>
  );
}
