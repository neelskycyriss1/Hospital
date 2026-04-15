// ── Responsive breakpoints & hook ─────────────────────────────────────────────
// xs  < 480   (small phones)
// sm  480-767  (large phones)
// md  768-1023 (tablets)
// lg  1024-1279 (small laptops)
// xl  ≥ 1280   (desktops)

import { useState, useEffect } from 'react';

export function useResponsive() {
  const getBreakpoint = (w) => {
    if (w < 480)  return 'xs';
    if (w < 768)  return 'sm';
    if (w < 1024) return 'md';
    if (w < 1280) return 'lg';
    return 'xl';
  };

  const [bp, setBp] = useState(() => getBreakpoint(window.innerWidth));
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const handler = () => {
      setWidth(window.innerWidth);
      setBp(getBreakpoint(window.innerWidth));
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return {
    bp,
    width,
    isMobile:  bp === 'xs' || bp === 'sm',          // < 768
    isTablet:  bp === 'md',                          // 768–1023
    isLaptop:  bp === 'lg',                          // 1024–1279
    isDesktop: bp === 'xl',                          // ≥ 1280
    isSmall:   bp === 'xs' || bp === 'sm' || bp === 'md',  // < 1024
    isXs:      bp === 'xs',
  };
}

// Responsive padding for page containers
export function pagePad(bp) {
  if (bp === 'xs') return '12px';
  if (bp === 'sm') return '16px';
  if (bp === 'md') return '20px';
  return 'clamp(20px, 3vw, 32px)';
}

// Responsive font sizes
export const fontSize = {
  pageTitle: 'clamp(18px, 3vw, 26px)',
  sectionTitle: 'clamp(14px, 2vw, 18px)',
  body: 'clamp(12px, 1.5vw, 14px)',
  small: 'clamp(10px, 1.2vw, 12px)',
};
