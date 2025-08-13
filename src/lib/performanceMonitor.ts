// src/lib/performanceMonitor.ts
export interface PerformanceMetric {
  id: string;
  operation: string;
  duration: number;
  timestamp: Date;
  success: boolean;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 1000; // Limit stored metrics to prevent memory issues

  /**
   * Records a performance metric
   * @param operation - Name of the operation
   * @param duration - Duration in milliseconds
   * @param success - Whether the operation was successful
   * @param metadata - Additional metadata
   */
  recordMetric(
    operation: string,
    duration: number,
    success: boolean,
    metadata?: Record<string, any>
  ): void {
    const metric: PerformanceMetric = {
      id: Math.random().toString(36).substr(2, 9),
      operation,
      duration,
      timestamp: new Date(),
      success,
      metadata
    };

    this.metrics.push(metric);

    // Keep only the most recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[PERFORMANCE] ${operation}: ${duration}ms ${success ? '✓' : '✗'}`);
    }
  }

  /**
   * Starts timing an operation
   * @param operation - Name of the operation
   * @returns Function to stop timing and record the metric
   */
  startTiming(operation: string): (success: boolean, metadata?: Record<string, any>) => void {
    const startTime = performance.now();
    
    return (success: boolean, metadata?: Record<string, any>) => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      this.recordMetric(operation, duration, success, metadata);
    };
  }

  /**
   * Gets average duration for an operation
   * @param operation - Name of the operation
   * @returns Average duration in milliseconds
   */
  getAverageDuration(operation: string): number {
    const metrics = this.metrics.filter(m => m.operation === operation);
    if (metrics.length === 0) return 0;
    
    const total = metrics.reduce((sum, metric) => sum + metric.duration, 0);
    return total / metrics.length;
  }

  /**
   * Gets success rate for an operation
   * @param operation - Name of the operation
   * @returns Success rate as a percentage
   */
  getSuccessRate(operation: string): number {
    const metrics = this.metrics.filter(m => m.operation === operation);
    if (metrics.length === 0) return 0;
    
    const successCount = metrics.filter(m => m.success).length;
    return (successCount / metrics.length) * 100;
  }

  /**
   * Gets recent metrics
   * @param limit - Number of metrics to return
   * @returns Array of recent metrics
   */
  getRecentMetrics(limit: number = 50): PerformanceMetric[] {
    return this.metrics.slice(-limit);
  }

  /**
   * Clears all metrics
   */
  clearMetrics(): void {
    this.metrics = [];
  }

  /**
   * Gets performance report
   * @returns Performance report object
   */
  getPerformanceReport(): Record<string, { averageDuration: number; successRate: number; count: number }> {
    const operations = [...new Set(this.metrics.map(m => m.operation))];
    
    const report: Record<string, { averageDuration: number; successRate: number; count: number }> = {};
    
    for (const operation of operations) {
      const metrics = this.metrics.filter(m => m.operation === operation);
      const total = metrics.reduce((sum, metric) => sum + metric.duration, 0);
      const averageDuration = metrics.length > 0 ? total / metrics.length : 0;
      const successCount = metrics.filter(m => m.success).length;
      const successRate = metrics.length > 0 ? (successCount / metrics.length) * 100 : 0;
      
      report[operation] = {
        averageDuration,
        successRate,
        count: metrics.length
      };
    }
    
    return report;
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Convenience functions
export function recordAIPerformance(duration: number, success: boolean, metadata?: Record<string, any>): void {
  performanceMonitor.recordMetric('AI Processing', duration, success, metadata);
}

export function startAITiming(): (success: boolean, metadata?: Record<string, any>) => void {
  return performanceMonitor.startTiming('AI Processing');
}

export function getAIAverageDuration(): number {
  return performanceMonitor.getAverageDuration('AI Processing');
}

export function getAISuccessRate(): number {
  return performanceMonitor.getSuccessRate('AI Processing');
}