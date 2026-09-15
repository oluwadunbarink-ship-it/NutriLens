import { useEffect } from 'react';

declare global {
  interface Window {
    frameworkReady?: () => void;
  }
}

/**
 * Notifies the native/web shell that React has mounted.
 * Safe to call on every render — the check is idempotent.
 */
export function useFrameworkReady() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.frameworkReady?.();
    }
  }, []);
}
