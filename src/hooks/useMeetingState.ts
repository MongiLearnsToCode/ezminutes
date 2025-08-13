import { useState, useCallback } from 'react';

export interface MeetingState {
  textInput: string;
  uploadedFile: File | null;
  isProcessing: boolean;
  generatedMinutes: any | null; // We'll define a proper type later
}

export function useMeetingState() {
  const [state, setState] = useState<MeetingState>({
    textInput: '',
    uploadedFile: null,
    isProcessing: false,
    generatedMinutes: null,
  });

  const updateTextInput = useCallback((textOrUpdater: string | ((prev: string) => string)) => {
    setState(prev => ({ 
      ...prev, 
      textInput: typeof textOrUpdater === 'function' ? textOrUpdater(prev.textInput) : textOrUpdater 
    }));
  }, []);

  const setUploadedFile = useCallback((file: File | null) => {
    setState(prev => ({ ...prev, uploadedFile: file }));
  }, []);

  const setIsProcessing = useCallback((isProcessing: boolean) => {
    setState(prev => ({ ...prev, isProcessing }));
  }, []);

  const setGeneratedMinutes = useCallback((minutes: any | null) => {
    setState(prev => ({ ...prev, generatedMinutes: minutes }));
  }, []);

  const resetInput = useCallback(() => {
    setState(prev => ({
      ...prev,
      textInput: '',
      uploadedFile: null,
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState({
      textInput: '',
      uploadedFile: null,
      isProcessing: false,
      generatedMinutes: null,
    });
  }, []);

  return {
    ...state,
    updateTextInput,
    setUploadedFile,
    setIsProcessing,
    setGeneratedMinutes,
    resetInput,
    resetAll,
  };
}