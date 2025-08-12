// src/lib/trialManager.ts
import { MeetingMinutes } from "@/lib/aiProcessor";

export interface TrialState {
  generationCount: number;
  maxGenerations: number;
  isProUser: boolean;
  trialActive: boolean;
}

const MAX_FREE_GENERATIONS = 3;

class TrialManager {
  private trialState: TrialState;

  constructor() {
    // Initialize trial state from localStorage or default values
    const savedState = this.loadTrialState();
    this.trialState = savedState || {
      generationCount: 0,
      maxGenerations: MAX_FREE_GENERATIONS,
      isProUser: false,
      trialActive: true,
    };
  }

  // Load trial state from localStorage
  private loadTrialState(): TrialState | null {
    if (typeof window === "undefined") return null;
    
    try {
      const saved = localStorage.getItem("easyMinutesTrialState");
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error("Error loading trial state:", error);
      return null;
    }
  }

  // Save trial state to localStorage
  private saveTrialState(): void {
    if (typeof window === "undefined") return;
    
    try {
      localStorage.setItem("easyMinutesTrialState", JSON.stringify(this.trialState));
    } catch (error) {
      console.error("Error saving trial state:", error);
    }
  }

  // Check if the user can generate more minutes
  public canGenerate(): boolean {
    // Pro users can generate unlimited minutes
    if (this.trialState.isProUser) return true;
    
    // Free users can only generate up to maxGenerations
    return this.trialState.generationCount < this.trialState.maxGenerations;
  }

  // Record a generation and return updated trial state
  public recordGeneration(): TrialState {
    if (!this.trialState.isProUser) {
      this.trialState.generationCount = Math.min(
        this.trialState.generationCount + 1,
        this.trialState.maxGenerations
      );
      
      // If they've reached the limit, trial is no longer active
      if (this.trialState.generationCount >= this.trialState.maxGenerations) {
        this.trialState.trialActive = false;
      }
    }
    
    this.saveTrialState();
    return { ...this.trialState };
  }

  // Upgrade the user to Pro
  public upgradeToPro(): void {
    this.trialState.isProUser = true;
    this.trialState.trialActive = false;
    this.saveTrialState();
  }

  // Get current trial state
  public getTrialState(): TrialState {
    return { ...this.trialState };
  }

  // Reset trial (for testing purposes)
  public resetTrial(): void {
    this.trialState = {
      generationCount: 0,
      maxGenerations: MAX_FREE_GENERATIONS,
      isProUser: false,
      trialActive: true,
    };
    this.saveTrialState();
  }

  // Check if we should show an upgrade prompt
  public shouldShowUpgradePrompt(): boolean {
    // Don't show prompts to Pro users
    if (this.trialState.isProUser) return false;
    
    // Show prompt after the first generation or when trial is ending
    return this.trialState.generationCount >= 1 || 
           this.trialState.generationCount >= this.trialState.maxGenerations - 1;
  }

  // Get message for upgrade prompt
  public getUpgradePromptMessage(): string {
    if (this.trialState.generationCount >= this.trialState.maxGenerations) {
      return "You've reached the limit of free generations. Upgrade to Pro for unlimited access!";
    }
    
    const remaining = this.trialState.maxGenerations - this.trialState.generationCount;
    return `You have ${remaining} free generation${remaining !== 1 ? 's' : ''} left. Upgrade to Pro for unlimited access!`;
  }
}

// Export a singleton instance
export const trialManager = new TrialManager();