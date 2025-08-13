"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Square, Play, Pause, RotateCcw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { trackAudioRecord, trackButtonClick } from "@/lib/analytics";

interface AudioRecorderProps {
  onAudioRecorded: (audioBlob: Blob) => void;
}

export function AudioRecorder({ onAudioRecorded }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize media recorder
  useEffect(() => {
    const initMediaRecorder = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        
        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };
        
        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          setRecordedBlob(audioBlob);
          const url = URL.createObjectURL(audioBlob);
          setAudioUrl(url);
          onAudioRecorded(audioBlob);
          
          // Clean up
          audioChunksRef.current = [];
        };
      } catch (error) {
        console.error("Error accessing microphone:", error);
        alert("Could not access microphone. Please check permissions.");
      }
    };
    
    initMediaRecorder();
    
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [onAudioRecorded]);

  const startRecording = () => {
    // Track button click
    trackButtonClick('start_audio_recording');
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
      audioChunksRef.current = [];
      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      // Start timer
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      // Start progress bar animation
      setProgress(0);
      progressIntervalRef.current = setInterval(() => {
        setProgress(prev => (prev >= 100 ? 0 : prev + 1));
      }, 100);
    }
  };

  const stopRecording = () => {
    // Track button click
    trackButtonClick('stop_audio_recording');
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      
      setProgress(100);
      
      // Track audio recording
      trackAudioRecord(recordingTime);
    }
  };

  const playRecording = () => {
    // Track button click
    trackButtonClick('play_audio_recording');
    
    if (audioUrl && !isPlaying) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.onended = () => {
          setIsPlaying(false);
        };
      }
      
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseRecording = () => {
    // Track button click
    trackButtonClick('pause_audio_recording');
    
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const resetRecording = () => {
    // Track button click
    trackButtonClick('reset_audio_recording');
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    
    setRecordedBlob(null);
    setIsPlaying(false);
    setRecordingTime(0);
    setProgress(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Audio Recording</CardTitle>
        <CardDescription>Record your meeting audio for transcription</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <div className={`absolute inset-0 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-200'} touch-optimized`}></div>
            <div className="relative z-10 bg-white rounded-full w-28 h-28 flex items-center justify-center">
              <Mic className={`w-12 h-12 ${isRecording ? 'text-red-500' : 'text-gray-400'}`} />
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold">{formatTime(recordingTime)}</div>
            <div className="text-sm text-gray-500">
              {isRecording ? "Recording in progress..." : recordedBlob ? "Recording completed" : "Ready to record"}
            </div>
          </div>
          
          <Progress value={progress} className="w-full" />
        </div>
        
        <div className="flex justify-center space-x-2">
          {!isRecording ? (
            <>
              {!recordedBlob ? (
                <Button 
                  onClick={startRecording} 
                  size="lg" 
                  className="rounded-full w-16 h-16 p-0 touch-optimized"
                  aria-label="Start recording"
                >
                  <Mic className="w-8 h-8" />
                </Button>
              ) : (
                <>
                  <Button 
                    onClick={resetRecording} 
                    variant="outline" 
                    size="icon"
                    className="touch-optimized"
                    aria-label="Reset recording"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  {isPlaying ? (
                    <Button 
                      onClick={pauseRecording} 
                      size="lg" 
                      className="rounded-full w-16 h-16 p-0 touch-optimized"
                      aria-label="Pause recording"
                    >
                      <Pause className="w-8 h-8" />
                    </Button>
                  ) : (
                    <Button 
                      onClick={playRecording} 
                      size="lg" 
                      className="rounded-full w-16 h-16 p-0 touch-optimized"
                      aria-label="Play recording"
                    >
                      <Play className="w-8 h-8" />
                    </Button>
                  )}
                </>
              )}
            </>
          ) : (
            <Button 
              onClick={stopRecording} 
              variant="destructive" 
              size="lg" 
              className="rounded-full w-16 h-16 p-0 touch-optimized"
              aria-label="Stop recording"
            >
              <Square className="w-8 h-8" />
            </Button>
          )}
        </div>
        
        {recordedBlob && (
          <div className="text-center text-sm text-gray-500">
            Recorded file size: {(recordedBlob.size / 1024).toFixed(2)} KB
          </div>
        )}
      </CardContent>
    </Card>
  );
}