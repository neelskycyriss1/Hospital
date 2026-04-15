import { useState, useEffect } from 'react';

type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

function getBreakpoint(w: number): Breakpoint {
  if (w < 480) return 'xs';
  if (w < 768) return 'sm';
  if (w < 1024) return 'md';
  if (w < 1280) return 'lg';
  return 'xl';
}

export function useResponsive() {
  const [bp, setBp] = useState<Breakpoint>(() => getBreakpoint(window.innerWidth));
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
    isMobile: bp === 'xs' || bp === 'sm',
    isTablet: bp === 'md',
    isLaptop: bp === 'lg',
    isDesktop: bp === 'xl',
    isSmall: bp === 'xs' || bp === 'sm' || bp === 'md',
    isXs: bp === 'xs',
  };
}

export function pagePad(bp: Breakpoint): string {
  if (bp === 'xs') return '12px';
  if (bp === 'sm') return '16px';
  if (bp === 'md') return '20px';
  return 'clamp(20px, 3vw, 32px)';
}

export const fontSize = {
  pageTitle: 'clamp(18px, 3vw, 26px)',
  sectionTitle: 'clamp(14px, 2vw, 18px)',
  body: 'clamp(12px, 1.5vw, 14px)',
  small: 'clamp(10px, 1.2vw, 12px)',
};
