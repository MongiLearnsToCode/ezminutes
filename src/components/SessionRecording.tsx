// src/components/SessionRecording.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Download, Eye } from "lucide-react";

interface SessionEvent {
  id: string;
  type: string;
  timestamp: number;
  data: any;
}

interface SessionRecording {
  id: string;
  startTime: number;
  endTime?: number;
  events: SessionEvent[];
  duration: number;
}

class SessionRecorder {
  private isRecording = false;
  private startTime = 0;
  private events: SessionEvent[] = [];
  private sessionId: string;
  
  constructor() {
    this.sessionId = this.generateSessionId();
  }
  
  private generateSessionId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
  
  startRecording(): void {
    if (this.isRecording) return;
    
    this.isRecording = true;
    this.startTime = Date.now();
    this.events = [];
    
    // Add initial page load event
    this.addEvent('page_load', { url: window.location.href });
    
    // Listen for user interactions
    this.addEventListeners();
  }
  
  stopRecording(): SessionRecording {
    if (!this.isRecording) {
      throw new Error('Recording is not active');
    }
    
    this.isRecording = false;
    const endTime = Date.now();
    
    // Remove event listeners
    this.removeEventListeners();
    
    const recording: SessionRecording = {
      id: this.sessionId,
      startTime: this.startTime,
      endTime,
      events: [...this.events],
      duration: endTime - this.startTime
    };
    
    return recording;
  }
  
  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }
  
  private addEventListeners(): void {
    // Mouse events
    document.addEventListener('click', this.handleMouseEvent.bind(this));
    document.addEventListener('mousemove', this.handleMouseMove.bind(this));
    
    // Keyboard events
    document.addEventListener('keydown', this.handleKeyboardEvent.bind(this));
    
    // Scroll events
    document.addEventListener('scroll', this.handleScrollEvent.bind(this));
    
    // Window events
    window.addEventListener('resize', this.handleResizeEvent.bind(this));
    window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
  }
  
  private removeEventListeners(): void {
    document.removeEventListener('click', this.handleMouseEvent.bind(this));
    document.removeEventListener('mousemove', this.handleMouseMove.bind(this));
    document.removeEventListener('keydown', this.handleKeyboardEvent.bind(this));
    document.removeEventListener('scroll', this.handleScrollEvent.bind(this));
    window.removeEventListener('resize', this.handleResizeEvent.bind(this));
    window.removeEventListener('beforeunload', this.handleBeforeUnload.bind(this));
  }
  
  private handleMouseEvent(event: MouseEvent): void {
    this.addEvent('mouse_click', {
      x: event.clientX,
      y: event.clientY,
      target: this.getElementSelector(event.target as Element),
      button: event.button
    });
  }
  
  private handleMouseMove(event: MouseEvent): void {
    // Throttle mouse move events to avoid excessive data
    if (this.events.length > 0 && 
        this.events[this.events.length - 1].type === 'mouse_move' &&
        Date.now() - this.events[this.events.length - 1].timestamp < 100) {
      return;
    }
    
    this.addEvent('mouse_move', {
      x: event.clientX,
      y: event.clientY
    });
  }
  
  private handleKeyboardEvent(event: KeyboardEvent): void {
    this.addEvent('key_press', {
      key: event.key,
      code: event.code,
      target: this.getElementSelector(event.target as Element)
    });
  }
  
  private handleScrollEvent(): void {
    this.addEvent('scroll', {
      x: window.scrollX,
      y: window.scrollY
    });
  }
  
  private handleResizeEvent(): void {
    this.addEvent('resize', {
      width: window.innerWidth,
      height: window.innerHeight
    });
  }
  
  private handleBeforeUnload(): void {
    // Auto-stop recording when user leaves page
    if (this.isRecording) {
      this.stopRecording();
    }
  }
  
  private addEvent(type: string, data: any): void {
    if (!this.isRecording) return;
    
    const event: SessionEvent = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      timestamp: Date.now() - this.startTime,
      data
    };
    
    this.events.push(event);
  }
  
  private getElementSelector(element: Element): string {
    if (!element) return '';
    
    // Simplified element selector generation
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const className = element.className ? `.${element.className.split(' ').join('.')}` : '';
    
    return `${tag}${id}${className}`;
  }
}

export function SessionRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordings, setRecordings] = useState<SessionRecording[]>([]);
  const [currentRecording, setCurrentRecording] = useState<SessionRecording | null>(null);
  const recorderRef = useRef<SessionRecorder | null>(null);
  const playbackRef = useRef<number | null>(null);
  
  // Initialize recorder
  useEffect(() => {
    recorderRef.current = new SessionRecorder();
    
    // Load saved recordings
    loadRecordings();
    
    return () => {
      // Clean up
      if (recorderRef.current?.isCurrentlyRecording()) {
        const recording = recorderRef.current.stopRecording();
        saveRecording(recording);
      }
      
      if (playbackRef.current) {
        clearInterval(playbackRef.current);
      }
    };
  }, []);
  
  const loadRecordings = (): void => {
    if (typeof window === 'undefined') return;
    
    try {
      const savedRecordings = localStorage.getItem('sessionRecordings');
      if (savedRecordings) {
        const parsed = JSON.parse(savedRecordings);
        setRecordings(parsed.map((r: any) => ({
          ...r,
          startTime: new Date(r.startTime).getTime(),
          endTime: r.endTime ? new Date(r.endTime).getTime() : undefined
        })));
      }
    } catch (error) {
      console.error('Error loading recordings:', error);
    }
  };
  
  const saveRecording = (recording: SessionRecording): void => {
    if (typeof window === 'undefined') return;
    
    try {
      const updatedRecordings = [...recordings, recording];
      setRecordings(updatedRecordings);
      localStorage.setItem('sessionRecordings', JSON.stringify(updatedRecordings));
    } catch (error) {
      console.error('Error saving recording:', error);
    }
  };
  
  const startRecording = (): void => {
    if (recorderRef.current) {
      recorderRef.current.startRecording();
      setIsRecording(true);
    }
  };
  
  const stopRecording = (): void => {
    if (recorderRef.current && recorderRef.current.isCurrentlyRecording()) {
      const recording = recorderRef.current.stopRecording();
      saveRecording(recording);
      setIsRecording(false);
    }
  };
  
  const playRecording = (recording: SessionRecording): void => {
    setCurrentRecording(recording);
    setIsPlaying(true);
    
    // In a real implementation, this would replay the session
    // For now, we'll just simulate playback
    playbackRef.current = window.setTimeout(() => {
      setIsPlaying(false);
    }, 3000);
  };
  
  const pausePlayback = (): void => {
    setIsPlaying(false);
    
    if (playbackRef.current) {
      clearInterval(playbackRef.current);
      playbackRef.current = null;
    }
  };
  
  const downloadRecording = (recording: SessionRecording): void => {
    const dataStr = JSON.stringify(recording, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    
    const exportFileDefaultName = `session-recording-${recording.id}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Session Recording</CardTitle>
        <CardDescription>Record and replay user sessions for UX insights</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {!isRecording ? (
              <Button onClick={startRecording}>
                <Play className="mr-2 h-4 w-4" />
                Start Recording
              </Button>
            ) : (
              <Button onClick={stopRecording} variant="destructive">
                <Square className="mr-2 h-4 w-4" />
                Stop Recording
              </Button>
            )}
            
            {currentRecording && (
              <>
                {isPlaying ? (
                  <Button onClick={pausePlayback} variant="outline">
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </Button>
                ) : (
                  <Button onClick={() => playRecording(currentRecording)} variant="outline">
                    <Play className="mr-2 h-4 w-4" />
                    Play
                  </Button>
                )}
              </>
            )}
          </div>
          
          {isRecording && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800 font-medium">Recording in progress...</p>
              <p className="text-red-600 text-sm">User sessions are being recorded for UX analysis</p>
            </div>
          )}
          
          <div>
            <h3 className="text-lg font-medium mb-2">Recorded Sessions</h3>
            
            {recordings.length === 0 ? (
              <p className="text-gray-500">No sessions recorded yet</p>
            ) : (
              <div className="space-y-2">
                {recordings.map((recording) => (
                  <div 
                    key={recording.id} 
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div>
                      <p className="font-medium">Session {recording.id.substring(0, 8)}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(recording.startTime).toLocaleString()} • {formatDuration(recording.duration)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => playRecording(recording)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => downloadRecording(recording)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {currentRecording && (
            <div className="p-4 border rounded-md">
              <h3 className="font-medium mb-2">Current Session Playback</h3>
              <div className="space-y-2">
                <p>Session ID: {currentRecording.id}</p>
                <p>Duration: {formatDuration(currentRecording.duration)}</p>
                <p>Events recorded: {currentRecording.events.length}</p>
                
                {isPlaying && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-blue-800">Playback in progress...</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}