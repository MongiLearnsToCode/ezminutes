// src/lib/trialManager.ts
import { z } from "zod";
import { trialStateSchema, TrialState } from "@/lib/schemas/trialSchema";

const MAX_FREE_GENERATIONS = 3;

// Zod schema for validating data loaded from localStorage
const savedTrialStateSchema = z.object({
  generationCount: z.number(),
  maxGenerations: z.number(),
  isProUser: z.boolean(),
  trialActive: z.boolean(),
});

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
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate the loaded state with Zod
        const validatedState = savedTrialStateSchema.parse(parsed);
        // Validate the complete state with our main schema
        return trialStateSchema.parse(validatedState);
      }
      return null;
    } catch (error) {
      console.error("Error loading trial state:", error);
      return null;
    }
  }

  // Save trial state to localStorage
  private saveTrialState(): void {
    if (typeof window === "undefined") return;
    
    try {
      // Validate the state before saving
      trialStateSchema.parse(this.trialState);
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
    // Validate before returning
    return trialStateSchema.parse({ ...this.trialState });
  }

  // Upgrade the user to Pro
  public upgradeToPro(): void {
    this.trialState.isProUser = true;
    this.trialState.trialActive = false;
    this.saveTrialState();
  }

  // Get current trial state
  public getTrialState(): TrialState {
    // Validate before returning
    return trialStateSchema.parse({ ...this.trialState });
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

// Re-export TrialState type for convenience
export type { TrialState } from "@/lib/schemas/trialSchema";
