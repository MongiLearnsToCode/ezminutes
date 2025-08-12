import { useState, useCallback } from 'react';

export function useOptimisticUpdates<T>(initialState: T) {
  const [optimisticState, setOptimisticState] = useState<T>(initialState);
  const [isUpdating, setIsUpdating] = useState(false);

  const updateOptimistically = useCallback(
    async (updateFn: (state: T) => T, apiCall: () => Promise<T>) => {
      setIsUpdating(true);
      
      // Apply optimistic update immediately
      setOptimisticState(prev => updateFn(prev));
      
      try {
        // Make the actual API call
        const result = await apiCall();
        
        // Update with the actual result
        setOptimisticState(result);
      } catch (error) {
        // Revert the optimistic update if the API call fails
        setOptimisticState(initialState);
        throw error;
      } finally {
        setIsUpdating(false);
      }
    },
    [initialState]
  );

  return {
    optimisticState,
    isUpdating,
    updateOptimistically,
  };
}