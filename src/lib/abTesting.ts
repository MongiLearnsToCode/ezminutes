// src/lib/abTesting.ts
export interface ABTest {
  id: string;
  name: string;
  description: string;
  variants: ABTestVariant[];
  enabled: boolean;
}

export interface ABTestVariant {
  id: string;
  name: string;
  weight: number; // 0-1 range
  description?: string;
}

export interface ABTestResult {
  testId: string;
  variantId: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

class ABTestingManager {
  private tests: Map<string, ABTest> = new Map();
  private results: ABTestResult[] = [];
  private userVariants: Map<string, Map<string, string>> = new Map(); // userId -> testId -> variantId

  /**
   * Register a new A/B test
   * @param test - The A/B test configuration
   */
  registerTest(test: ABTest): void {
    this.tests.set(test.id, test);
  }

  /**
   * Get a test by ID
   * @param testId - The test ID
   * @returns The test configuration or undefined
   */
  getTest(testId: string): ABTest | undefined {
    return this.tests.get(testId);
  }

  /**
   * Get all active tests
   * @returns Array of active tests
   */
  getActiveTests(): ABTest[] {
    return Array.from(this.tests.values()).filter(test => test.enabled);
  }

  /**
   * Assign a variant to a user for a specific test
   * @param userId - The user ID
   * @param testId - The test ID
   * @returns The assigned variant ID
   */
  assignVariant(userId: string, testId: string): string {
    // Check if user already has a variant assigned
    const userTestVariants = this.userVariants.get(userId) || new Map();
    const existingVariant = userTestVariants.get(testId);
    
    if (existingVariant) {
      return existingVariant;
    }
    
    // Get the test
    const test = this.tests.get(testId);
    if (!test || !test.enabled) {
      throw new Error(`Test ${testId} not found or not enabled`);
    }
    
    // Assign a variant based on weights
    const variantId = this.weightedRandom(test.variants);
    
    // Store the assignment
    userTestVariants.set(testId, variantId);
    this.userVariants.set(userId, userTestVariants);
    
    return variantId;
  }

  /**
   * Get the variant assigned to a user for a test
   * @param userId - The user ID
   * @param testId - The test ID
   * @returns The assigned variant ID or undefined
   */
  getUserVariant(userId: string, testId: string): string | undefined {
    const userTestVariants = this.userVariants.get(userId);
    return userTestVariants ? userTestVariants.get(testId) : undefined;
  }

  /**
   * Record a test result
   * @param testId - The test ID
   * @param variantId - The variant ID
   * @param metadata - Additional metadata
   */
  recordResult(testId: string, variantId: string, metadata?: Record<string, any>): void {
    const result: ABTestResult = {
      testId,
      variantId,
      timestamp: new Date(),
      metadata
    };
    
    this.results.push(result);
    
    // In a real implementation, you would store this in a database
    if (process.env.NODE_ENV === 'development') {
      console.log(`[AB TEST] ${testId} - ${variantId}:`, metadata);
    }
  }

  /**
   * Get results for a test
   * @param testId - The test ID
   * @returns Array of results for the test
   */
  getResults(testId: string): ABTestResult[] {
    return this.results.filter(result => result.testId === testId);
  }

  /**
   * Get conversion rate for a variant
   * @param testId - The test ID
   * @param variantId - The variant ID
   * @returns Conversion rate (0-1)
   */
  getConversionRate(testId: string, variantId: string): number {
    const variantResults = this.results.filter(
      result => result.testId === testId && result.variantId === variantId
    );
    
    if (variantResults.length === 0) return 0;
    
    const conversions = variantResults.filter(
      result => result.metadata?.converted
    ).length;
    
    return conversions / variantResults.length;
  }

  /**
   * Weighted random selection
   * @param variants - Array of variants with weights
   * @returns Selected variant ID
   */
  private weightedRandom(variants: ABTestVariant[]): string {
    const totalWeight = variants.reduce((sum, variant) => sum + variant.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const variant of variants) {
      random -= variant.weight;
      if (random <= 0) {
        return variant.id;
      }
    }
    
    // Fallback to first variant
    return variants[0].id;
  }
}

// Export singleton instance
export const abTestingManager = new ABTestingManager();

// Predefined tests
export const PREDEFINED_TESTS: ABTest[] = [
  {
    id: 'homepage-cta',
    name: 'Homepage CTA Button',
    description: 'Test different CTA button texts on the homepage',
    enabled: true,
    variants: [
      {
        id: 'control',
        name: 'Control',
        weight: 0.5,
        description: 'Original "Get Started" button'
      },
      {
        id: 'variant-a',
        name: 'Variant A',
        weight: 0.25,
        description: '"Transform Your Meetings" button'
      },
      {
        id: 'variant-b',
        name: 'Variant B',
        weight: 0.25,
        description: '"Generate Minutes in Seconds" button'
      }
    ]
  },
  {
    id: 'pricing-structure',
    name: 'Pricing Structure',
    description: 'Test different pricing structures',
    enabled: false, // Disabled by default
    variants: [
      {
        id: 'control',
        name: 'Control',
        weight: 0.5,
        description: 'Monthly pricing'
      },
      {
        id: 'variant-a',
        name: 'Variant A',
        weight: 0.5,
        description: 'Annual pricing with discount'
      }
    ]
  }
];

// Initialize predefined tests
for (const test of PREDEFINED_TESTS) {
  abTestingManager.registerTest(test);
}

// Convenience functions
export function assignUserToTestVariant(userId: string, testId: string): string {
  return abTestingManager.assignVariant(userId, testId);
}

export function getUserTestVariant(userId: string, testId: string): string | undefined {
  return abTestingManager.getUserVariant(userId, testId);
}

export function recordTestResult(testId: string, variantId: string, metadata?: Record<string, any>): void {
  abTestingManager.recordResult(testId, variantId, metadata);
}

export function getTestConversionRate(testId: string, variantId: string): number {
  return abTestingManager.getConversionRate(testId, variantId);
}