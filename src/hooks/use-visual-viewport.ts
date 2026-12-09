'use client';
import { useSyncExternalStore } from 'react';
function subscribe(callback: () => void) {
  window.addEventListener('resize', callback);
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', callback);
  viewport?.addEventListener('scroll', callback);
  return () => {
    window.removeEventListener('resize', callback);
    viewport?.removeEventListener('resize', callback);
    viewport?.removeEventListener('scroll', callback);
  };
}
function snapshot() {
  const v = window.visualViewport;
  return `${Math.round(v?.width || window.innerWidth)}:${Math.round(v?.height || window.innerHeight)}:${Math.round(v?.offsetTop || 0)}`;
}
export function useVisualViewport() {
  const value = useSyncExternalStore(subscribe, snapshot, () => '0:0:0');
  const [width, height, top] = value.split(':').map(Number);
  return { width, height, top, mobile: width > 0 && width <= 699 };
}
