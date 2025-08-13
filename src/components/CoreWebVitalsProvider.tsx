'use client';

import { useEffect } from 'react';
import { coreWebVitalsLogger } from '@/lib/performanceOptimization';

export default function CoreWebVitalsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize Core Web Vitals logging when the component mounts
    coreWebVitalsLogger.startObserving();

    // Cleanup on unmount
    return () => {
      coreWebVitalsLogger.stopObserving();
    };
  }, []);

  return <>{children}</>;
}
