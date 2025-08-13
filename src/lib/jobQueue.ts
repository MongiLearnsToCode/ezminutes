// src/lib/jobQueue-simple.ts
// Simplified job queue implementation that avoids Redis connections during build

// Job types
export type JobType = 'audioTranscription' | 'documentProcessing' | 'meetingMinutes';

// Job data interfaces
export interface AudioTranscriptionJobData {
  audioBlob: string; // base64 encoded
  fileName: string;
  fileType: string;
  userId?: string;
}

export interface DocumentProcessingJobData {
  fileContent: string;
  fileName: string;
  fileType: string;
  userId?: string;
}

export interface MeetingMinutesJobData {
  meetingInput: string;
  userId?: string;
}

// Job result interfaces
export interface AudioTranscriptionJobResult {
  transcription: string;
  duration: number;
}

export interface DocumentProcessingJobResult {
  processedContent: string;
  wordCount: number;
}

export interface MeetingMinutesJobResult {
  minutes: any;
}

// Job status tracking
export enum JobStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying'
}

// Mock queue exports for build compatibility
export const audioTranscriptionQueue = null;
export const documentProcessingQueue = null;
export const meetingMinutesQueue = null;

// Mock worker exports for build compatibility
export const audioTranscriptionWorker = null;
export const documentProcessingWorker = null;
export const meetingMinutesWorker = null;

// Mock functions for build compatibility
export async function addJobToQueue<T>(
  queue: any,
  jobData: T,
  jobId?: string
): Promise<any> {
  // Return mock job for build compatibility
  return {
    id: jobId || Math.random().toString(36).substring(7),
    data: jobData,
    status: JobStatus.QUEUED
  };
}

export async function getJobStatus(jobId: string, queueName: string): Promise<any> {
  // Return mock status for build compatibility
  return {
    id: jobId,
    status: JobStatus.COMPLETED,
    progress: 100,
    queue: queueName,
    attemptsMade: 0,
    failedReason: null
  };
}

export async function getFailedJobs(queue: any): Promise<any[]> {
  return [];
}

export async function retryJob(job: any): Promise<void> {
  // Mock implementation
}

export async function cleanCompletedJobs(queue: any): Promise<void> {
  // Mock implementation
}

export async function closeQueues() {
  // Mock implementation
}
