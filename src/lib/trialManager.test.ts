import { trialManager } from './trialManager';

// Mock localStorage
const mockLocalStorage = (() => {
  let store: { [key: string]: string } = {};
  
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

describe('trialManager', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
    });
  });

  beforeEach(() => {
    // Reset localStorage before each test
    mockLocalStorage.clear();
    // Reset trial manager to initial state
    (trialManager as any).trialState = {
      generationCount: 0,
      maxGenerations: 3,
      isProUser: false,
      trialActive: true,
    };
  });

  it('should initialize with default values', () => {
    const state = trialManager.getTrialState();
    expect(state.generationCount).toBe(0);
    expect(state.maxGenerations).toBe(3);
    expect(state.isProUser).toBe(false);
    expect(state.trialActive).toBe(true);
  });

  it('should allow a user to generate minutes when within limit', () => {
    expect(trialManager.canGenerate()).toBe(true);
    
    // Record a generation
    trialManager.recordGeneration();
    expect(trialManager.canGenerate()).toBe(true);
    
    // Record two more generations
    trialManager.recordGeneration();
    trialManager.recordGeneration();
    // This should be false because we're at the limit
    expect(trialManager.canGenerate()).toBe(false);
    
    // Record another generation - should still be false
    trialManager.recordGeneration();
    expect(trialManager.canGenerate()).toBe(false);
  });

  it('should allow pro users to generate unlimited minutes', () => {
    trialManager.upgradeToPro();
    expect(trialManager.canGenerate()).toBe(true);
    
    // Record more generations than free limit
    for (let i = 0; i < 10; i++) {
      trialManager.recordGeneration();
    }
    
    expect(trialManager.canGenerate()).toBe(true);
  });

  it('should correctly update state when recording generations', () => {
    let state = trialManager.recordGeneration();
    expect(state.generationCount).toBe(1);
    expect(state.trialActive).toBe(true);
    
    state = trialManager.recordGeneration();
    expect(state.generationCount).toBe(2);
    
    state = trialManager.recordGeneration();
    expect(state.generationCount).toBe(3);
    expect(state.trialActive).toBe(false); // Now inactive because we've reached the limit
    
    state = trialManager.recordGeneration();
    expect(state.generationCount).toBe(3); // Should not exceed the max
    expect(state.trialActive).toBe(false); // Still inactive
  });

  it('should upgrade user to pro correctly', () => {
    trialManager.upgradeToPro();
    const state = trialManager.getTrialState();
    expect(state.isProUser).toBe(true);
    expect(state.trialActive).toBe(false);
  });

  it('should reset trial correctly', () => {
    // Record some generations
    trialManager.recordGeneration();
    trialManager.recordGeneration();
    
    // Upgrade to pro
    trialManager.upgradeToPro();
    
    // Reset trial
    trialManager.resetTrial();
    
    const state = trialManager.getTrialState();
    expect(state.generationCount).toBe(0);
    expect(state.isProUser).toBe(false);
    expect(state.trialActive).toBe(true);
  });

  it('should correctly determine when to show upgrade prompt', () => {
    // Should not show prompt at start
    expect(trialManager.shouldShowUpgradePrompt()).toBe(false);
    
    // Should show prompt after first generation
    trialManager.recordGeneration();
    expect(trialManager.shouldShowUpgradePrompt()).toBe(true);
    
    // Reset and test end of trial prompt
    trialManager.resetTrial();
    trialManager.recordGeneration();
    trialManager.recordGeneration();
    trialManager.recordGeneration();
    // Should show prompt when at the limit
    expect(trialManager.shouldShowUpgradePrompt()).toBe(true);
  });

  it('should provide correct upgrade prompt messages', () => {
    // Test message with remaining generations
    trialManager.recordGeneration();
    expect(trialManager.getUpgradePromptMessage()).toBe(
      'You have 2 free generations left. Upgrade to Pro for unlimited access!'
    );
    
    // Test message when trial is ending
    trialManager.recordGeneration();
    trialManager.recordGeneration();
    expect(trialManager.getUpgradePromptMessage()).toBe(
      "You've reached the limit of free generations. Upgrade to Pro for unlimited access!"
    );
  });
});