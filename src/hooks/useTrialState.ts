// src/hooks/useTrialState.ts
import { useState, useEffect } from "react";
import { trialManager, TrialState } from "@/lib/trialManager";
import { trackUpgradeCompleted } from "@/lib/analytics";

export function useTrialState() {
  const [trialState, setTrialState] = useState<TrialState>(trialManager.getTrialState());
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  // Initialize and listen for trial state changes
  useEffect(() => {
    // Set initial state
    setTrialState(trialManager.getTrialState());
    
    // Check if we should show upgrade prompt
    if (trialManager.shouldShowUpgradePrompt()) {
      setShowUpgradePrompt(true);
    }
  }, []);

  // Record a generation and update state
  const recordGeneration = () => {
    const updatedState = trialManager.recordGeneration();
    setTrialState(updatedState);
    
    // Check if we should show upgrade prompt
    if (trialManager.shouldShowUpgradePrompt()) {
      setShowUpgradePrompt(true);
    }
    
    return updatedState;
  };

  // Upgrade to Pro
  const upgradeToPro = () => {
    trialManager.upgradeToPro();
    setTrialState(trialManager.getTrialState());
    setShowUpgradePrompt(false);
    
    // Track upgrade completed
    trackUpgradeCompleted('pro');
  };

  // Dismiss upgrade prompt
  const dismissUpgradePrompt = () => {
    setShowUpgradePrompt(false);
  };

  // Reset trial (for testing purposes)
  const resetTrial = () => {
    trialManager.resetTrial();
    setTrialState(trialManager.getTrialState());
    setShowUpgradePrompt(false);
  };

  return {
    trialState,
    showUpgradePrompt,
    recordGeneration,
    upgradeToPro,
    dismissUpgradePrompt,
    resetTrial,
  };
}