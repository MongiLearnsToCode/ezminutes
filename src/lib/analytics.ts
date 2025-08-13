// src/lib/analytics.ts
export interface AnalyticsEvent {
  id: string;
  name: string;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  properties: Record<string, any>;
  page?: string;
  referrer?: string;
  userAgent?: string;
}

class AnalyticsManager {
  private events: AnalyticsEvent[] = [];
  private sessionId: string;
  private maxEvents = 1000; // Limit stored events to prevent memory issues

  constructor() {
    // Generate a session ID
    this.sessionId = this.generateSessionId();
    
    // Load any existing events from localStorage
    this.loadEvents();
  }

  /**
   * Generate a session ID
   * @returns Session ID
   */
  private generateSessionId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  /**
   * Load events from localStorage
   */
  private loadEvents(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const savedEvents = localStorage.getItem('easyMinutesAnalyticsEvents');
      if (savedEvents) {
        this.events = JSON.parse(savedEvents).map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp)
        }));
      }
    } catch (error) {
      console.error('Error loading analytics events:', error);
    }
  }

  /**
   * Save events to localStorage
   */
  private saveEvents(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('easyMinutesAnalyticsEvents', JSON.stringify(this.events));
    } catch (error) {
      console.error('Error saving analytics events:', error);
    }
  }

  /**
   * Track an event
   * @param name - Event name
   * @param properties - Event properties
   * @param userId - User ID (optional)
   */
  trackEvent(name: string, properties: Record<string, any> = {}, userId?: string): void {
    const event: AnalyticsEvent = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      timestamp: new Date(),
      userId,
      sessionId: this.sessionId,
      properties,
      page: typeof window !== 'undefined' ? window.location.pathname : undefined,
      referrer: typeof document !== 'undefined' ? document.referrer : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined
    };

    this.events.push(event);

    // Keep only the most recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    // Save to localStorage
    this.saveEvents();

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[ANALYTICS] ${name}:`, properties);
    }

    // In a real implementation, you would send this to an analytics service
    // For example:
    // this.sendToAnalyticsService(event);
  }

  /**
   * Get all events
   * @returns Array of events
   */
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  /**
   * Get events for a specific user
   * @param userId - User ID
   * @returns Array of events for the user
   */
  getEventsForUser(userId: string): AnalyticsEvent[] {
    return this.events.filter(event => event.userId === userId);
  }

  /**
   * Get events for the current session
   * @returns Array of events for the current session
   */
  getEventsForSession(): AnalyticsEvent[] {
    return this.events.filter(event => event.sessionId === this.sessionId);
  }

  /**
   * Get events by name
   * @param name - Event name
   * @returns Array of events with the specified name
   */
  getEventsByName(name: string): AnalyticsEvent[] {
    return this.events.filter(event => event.name === name);
  }

  /**
   * Clear all events
   */
  clearEvents(): void {
    this.events = [];
    this.saveEvents();
  }

  /**
   * Get analytics report
   * @returns Analytics report object
   */
  getAnalyticsReport(): Record<string, { count: number; uniqueUsers: number; uniqueSessions: number }> {
    const report: Record<string, { count: number; uniqueUsers: number; uniqueSessions: number }> = {};
    
    // Get unique event names
    const eventNames = [...new Set(this.events.map(event => event.name))];
    
    for (const name of eventNames) {
      const events = this.events.filter(event => event.name === name);
      const uniqueUsers = [...new Set(events.map(event => event.userId))].filter(Boolean).length;
      const uniqueSessions = [...new Set(events.map(event => event.sessionId))].length;
      
      report[name] = {
        count: events.length,
        uniqueUsers,
        uniqueSessions
      };
    }
    
    return report;
  }

  /**
   * Send events to analytics service (placeholder)
   * @param event - Event to send
   */
  private sendToAnalyticsService(event: AnalyticsEvent): void {
    // In a real implementation, you would send this to an analytics service
    // For example, Google Analytics, Mixpanel, or a custom analytics API
    // fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify(event)
    // });
  }
}

// Export singleton instance
export const analyticsManager = new AnalyticsManager();

// Predefined events
export const EVENTS = {
  PAGE_VIEW: 'page_view',
  BUTTON_CLICK: 'button_click',
  FORM_SUBMIT: 'form_submit',
  FILE_UPLOAD: 'file_upload',
  AUDIO_RECORD: 'audio_record',
  MINUTES_GENERATED: 'minutes_generated',
  MINUTES_EDITED: 'minutes_edited',
  MINUTES_EXPORTED: 'minutes_exported',
  UPGRADE_CLICKED: 'upgrade_clicked',
  UPGRADE_COMPLETED: 'upgrade_completed',
  USER_REGISTERED: 'user_registered',
  USER_LOGGED_IN: 'user_logged_in',
  USER_LOGGED_OUT: 'user_logged_out'
};

// Convenience functions
export function trackEvent(name: string, properties: Record<string, any> = {}, userId?: string): void {
  analyticsManager.trackEvent(name, properties, userId);
}

export function trackPageView(page: string, userId?: string): void {
  trackEvent(EVENTS.PAGE_VIEW, { page }, userId);
}

export function trackButtonClick(buttonName: string, userId?: string): void {
  trackEvent(EVENTS.BUTTON_CLICK, { buttonName }, userId);
}

export function trackFormSubmit(formName: string, userId?: string): void {
  trackEvent(EVENTS.FORM_SUBMIT, { formName }, userId);
}

export function trackFileUpload(fileType: string, fileSize: number, userId?: string): void {
  trackEvent(EVENTS.FILE_UPLOAD, { fileType, fileSize }, userId);
}

export function trackAudioRecord(duration: number, userId?: string): void {
  trackEvent(EVENTS.AUDIO_RECORD, { duration }, userId);
}

export function trackMinutesGenerated(minutesId: string, inputLength: number, userId?: string): void {
  trackEvent(EVENTS.MINUTES_GENERATED, { minutesId, inputLength }, userId);
}

export function trackMinutesEdited(minutesId: string, userId?: string): void {
  trackEvent(EVENTS.MINUTES_EDITED, { minutesId }, userId);
}

export function trackMinutesExported(format: string, userId?: string): void {
  trackEvent(EVENTS.MINUTES_EXPORTED, { format }, userId);
}

export function trackUpgradeClicked(plan: string, userId?: string): void {
  trackEvent(EVENTS.UPGRADE_CLICKED, { plan }, userId);
}

export function trackUpgradeCompleted(plan: string, userId?: string): void {
  trackEvent(EVENTS.UPGRADE_COMPLETED, { plan }, userId);
}