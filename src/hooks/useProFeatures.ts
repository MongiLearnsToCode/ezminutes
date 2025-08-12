// src/hooks/useProFeatures.ts
import { useState, useCallback } from "react";

interface ProFeatures {
  saveMinutes: boolean;
  exportPDF: boolean;
  exportDOCX: boolean;
  audioTranscription: boolean;
}

export function useProFeatures(isProUser: boolean) {
  const [requestedFeature, setRequestedFeature] = useState<string | null>(null);

  // Check if a feature is available to the user
  const isFeatureAvailable = useCallback((feature: keyof ProFeatures): boolean => {
    // All features are available to Pro users
    if (isProUser) return true;
    
    // No features are available to free users
    return false;
  }, [isProUser]);

  // Request access to a Pro feature
  const requestProFeature = useCallback((feature: string): boolean => {
    if (isProUser) {
      // Pro users have access to all features
      return true;
    }
    
    // Free users need to upgrade
    setRequestedFeature(feature);
    return false;
  }, [isProUser]);

  // Reset the requested feature
  const resetRequestedFeature = useCallback(() => {
    setRequestedFeature(null);
  }, []);

  return {
    isFeatureAvailable,
    requestProFeature,
    requestedFeature,
    resetRequestedFeature,
  };
}