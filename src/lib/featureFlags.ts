// src/lib/featureFlags.ts
export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercentage?: number; // 0-100
  allowedUserIds?: string[]; // Specific users allowed
  allowedPlanIds?: string[]; // Specific plans allowed
}

class FeatureFlagsManager {
  private flags: Map<string, FeatureFlag> = new Map();
  private userHashes: Map<string, number> = new Map(); // userId -> hash for consistent rollout

  /**
   * Register a feature flag
   * @param flag - The feature flag configuration
   */
  registerFlag(flag: FeatureFlag): void {
    this.flags.set(flag.id, flag);
  }

  /**
   * Get a feature flag by ID
   * @param flagId - The flag ID
   * @returns The feature flag or undefined
   */
  getFlag(flagId: string): FeatureFlag | undefined {
    return this.flags.get(flagId);
  }

  /**
   * Check if a feature is enabled for a user
   * @param flagId - The flag ID
   * @param userId - The user ID (optional)
   * @param userPlanId - The user's plan ID (optional)
   * @returns Boolean indicating if feature is enabled
   */
  isFeatureEnabled(flagId: string, userId?: string, userPlanId?: string): boolean {
    const flag = this.flags.get(flagId);
    
    if (!flag) {
      // If flag doesn't exist, default to disabled
      return false;
    }
    
    // If globally enabled, return true
    if (flag.enabled) {
      return true;
    }
    
    // If user-specific allowed list exists and user is in it
    if (flag.allowedUserIds && userId && flag.allowedUserIds.includes(userId)) {
      return true;
    }
    
    // If plan-specific allowed list exists and user's plan is in it
    if (flag.allowedPlanIds && userPlanId && flag.allowedPlanIds.includes(userPlanId)) {
      return true;
    }
    
    // If rollout percentage is set, check if user is in the rollout
    if (flag.rolloutPercentage && userId) {
      const userHash = this.getUserHash(userId);
      return userHash < flag.rolloutPercentage;
    }
    
    // Otherwise, feature is disabled
    return false;
  }

  /**
   * Enable a feature flag
   * @param flagId - The flag ID
   */
  enableFlag(flagId: string): void {
    const flag = this.flags.get(flagId);
    if (flag) {
      flag.enabled = true;
      this.flags.set(flagId, flag);
    }
  }

  /**
   * Disable a feature flag
   * @param flagId - The flag ID
   */
  disableFlag(flagId: string): void {
    const flag = this.flags.get(flagId);
    if (flag) {
      flag.enabled = false;
      this.flags.set(flagId, flag);
    }
  }

  /**
   * Get all feature flags
   * @returns Array of all feature flags
   */
  getAllFlags(): FeatureFlag[] {
    return Array.from(this.flags.values());
  }

  /**
   * Get enabled feature flags for a user
   * @param userId - The user ID (optional)
   * @param userPlanId - The user's plan ID (optional)
   * @returns Array of enabled feature flags
   */
  getEnabledFlagsForUser(userId?: string, userPlanId?: string): FeatureFlag[] {
    return Array.from(this.flags.values()).filter(flag => 
      this.isFeatureEnabled(flag.id, userId, userPlanId)
    );
  }

  /**
   * Generate a consistent hash for a user ID
   * @param userId - The user ID
   * @returns Hash value between 0-100
   */
  private getUserHash(userId: string): number {
    // Check cache first
    if (this.userHashes.has(userId)) {
      return this.userHashes.get(userId)!;
    }
    
    // Simple hash function (in a real implementation, you'd use a better hash)
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    // Convert to 0-100 range
    const result = Math.abs(hash) % 101;
    this.userHashes.set(userId, result);
    return result;
  }
}

// Export singleton instance
export const featureFlagsManager = new FeatureFlagsManager();

// Predefined feature flags
export const PREDEFINED_FLAGS: FeatureFlag[] = [
  {
    id: 'advanced-export',
    name: 'Advanced Export',
    description: 'Export minutes to multiple formats (PDF, Word, etc.)',
    enabled: false,
    rolloutPercentage: 20, // 20% rollout
    allowedPlanIds: ['pro', 'team']
  },
  {
    id: 'priority-processing',
    name: 'Priority Processing',
    description: 'Priority processing for faster minute generation',
    enabled: false,
    allowedPlanIds: ['pro', 'team']
  },
  {
    id: 'team-collaboration',
    name: 'Team Collaboration',
    description: 'Collaborate with team members on minutes',
    enabled: false,
    allowedPlanIds: ['team']
  },
  {
    id: 'custom-templates',
    name: 'Custom Templates',
    description: 'Create and use custom meeting templates',
    enabled: false,
    rolloutPercentage: 10, // 10% rollout
    allowedPlanIds: ['team']
  },
  {
    id: 'analytics-dashboard',
    name: 'Analytics Dashboard',
    description: 'View analytics and insights about your meetings',
    enabled: false,
    rolloutPercentage: 5, // 5% rollout
    allowedPlanIds: ['team']
  }
];

// Initialize predefined flags
for (const flag of PREDEFINED_FLAGS) {
  featureFlagsManager.registerFlag(flag);
}

// Convenience functions
export function isFeatureEnabled(flagId: string, userId?: string, userPlanId?: string): boolean {
  return featureFlagsManager.isFeatureEnabled(flagId, userId, userPlanId);
}

export function getEnabledFeaturesForUser(userId?: string, userPlanId?: string): FeatureFlag[] {
  return featureFlagsManager.getEnabledFlagsForUser(userId, userPlanId);
}

export function enableFeature(flagId: string): void {
  featureFlagsManager.enableFlag(flagId);
}

export function disableFeature(flagId: string): void {
  featureFlagsManager.disableFlag(flagId);
}