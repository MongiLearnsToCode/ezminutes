// src/lib/performanceOptimization.ts
// Utility functions for Core Web Vitals optimization

/**
 * Measures Core Web Vitals metrics
 */
export class CoreWebVitalsLogger {
  private observer: PerformanceObserver | null = null;
  
  /**
   * Starts observing Core Web Vitals metrics
   */
  startObserving(): void {
    if (typeof window === 'undefined' || !('PerformanceObserver' in window)) {
      return;
    }
    
    // Observe Largest Contentful Paint (LCP)
    try {
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            this.logMetric('LCP', entry.startTime);
          }
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (e) {
      console.warn('LCP observation failed', e);
    }
    
    // Observe First Input Delay (FID)
    try {
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.entryType === 'first-input') {
            const fidEntry = entry as any; // Type assertion for processingStart property
            const fid = fidEntry.processingStart - entry.startTime;
            this.logMetric('FID', fid);
          }
        }
      }).observe({ type: 'first-input', buffered: true });
    } catch (e) {
      console.warn('FID observation failed', e);
    }
    
    // Observe Cumulative Layout Shift (CLS)
    try {
      let clsValue = 0;
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          const clsEntry = entry as any; // Type assertion for layout shift properties
          if (!clsEntry.hadRecentInput) {
            clsValue += clsEntry.value;
          }
        }
        this.logMetric('CLS', clsValue);
      }).observe({ type: 'layout-shift', buffered: true });
    } catch (e) {
      console.warn('CLS observation failed', e);
    }
  }
  
  /**
   * Logs a metric to the console
   * @param name - Metric name
   * @param value - Metric value
   */
  private logMetric(name: string, value: number): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[CORE WEB VITALS] ${name}: ${value.toFixed(2)}`);
    }
    
    // In production, you would send this to your analytics service
    // For example:
    // sendToAnalytics({ name, value });
  }
  
  /**
   * Stops observing metrics
   */
  stopObserving(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

/**
 * Lazy loads images for better performance
 */
export function lazyLoadImages(): void {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return;
  }
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.classList.remove('lazy');
        }
        observer.unobserve(img);
      }
    });
  });
  
  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });
}

/**
 * Preloads critical resources
 * @param resources - Array of resource URLs to preload
 */
export function preloadResources(resources: string[]): void {
  if (typeof document === 'undefined') return;
  
  resources.forEach(resource => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = resource;
    
    // Determine resource type
    if (resource.endsWith('.css')) {
      link.as = 'style';
    } else if (resource.endsWith('.js')) {
      link.as = 'script';
    } else if (resource.match(/\.(png|jpg|jpeg|gif|webp|svg)$/)) {
      link.as = 'image';
    } else if (resource.match(/\.(woff|woff2|ttf|eot)$/)) {
      link.as = 'font';
      link.crossOrigin = 'anonymous';
    }
    
    document.head.appendChild(link);
  });
}

/**
 * Debounces a function to improve performance
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttles a function to improve performance
 * @param func - Function to throttle
 * @param limit - Limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Optimizes images by setting appropriate attributes
 * @param img - Image element
 * @param src - Image source
 * @param alt - Alt text
 * @param sizes - Sizes attribute
 */
export function optimizeImage(
  img: HTMLImageElement,
  src: string,
  alt: string,
  sizes?: string
): void {
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  
  if (sizes) {
    img.sizes = sizes;
  }
  
  // Add dimensions if available
  img.addEventListener('load', () => {
    img.setAttribute('width', img.naturalWidth.toString());
    img.setAttribute('height', img.naturalHeight.toString());
  });
}

/**
 * Measures component render time
 * @param componentName - Name of the component
 * @param renderFunction - Function to measure
 * @returns Result of the render function
 */
export function measureRenderTime<T>(
  componentName: string,
  renderFunction: () => T
): T {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now();
    const result = renderFunction();
    const end = performance.now();
    console.log(`[PERFORMANCE] ${componentName} render time: ${(end - start).toFixed(2)}ms`);
    return result;
  }
  
  return renderFunction();
}

// Export singleton instance
export const coreWebVitalsLogger = new CoreWebVitalsLogger();