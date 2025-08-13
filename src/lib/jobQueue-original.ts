// src/lib/jobQueue.ts
import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import { Redis } from 'ioredis';
import { validateEnvironment } from '@/lib/envValidator';

// Validate environment variables at startup
if (typeof window === 'undefined') {
  // Only run on server-side
  validateEnvironment();
}

// Create a Redis connection
// In production, you would use a proper Redis instance
// For development, we'll use a mock implementation
const redisOptions = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

// Mock Redis client for development
class MockRedis {
  private data: Map<string, any> = new Map();
  
  async connect() {
    console.log('Using mock Redis client for job queue');
  }
  
  async disconnect() {
    console.log('Disconnected mock Redis client');
  }
  
  async lpush(key: string, value: string) {
    const list = this.data.get(key) || [];
    list.push(value);
    this.data.set(key, list);
    return list.length;
  }
  
  async rpop(key: string) {
    const list = this.data.get(key) || [];
    const value = list.pop();
    this.data.set(key, list);
    return value;
  }
  
  async get(key: string) {
    return this.data.get(key);
  }
  
  async set(key: string, value: any) {
    this.data.set(key, value);
    return 'OK';
  }
  
  async del(key: string) {
    return this.data.delete(key) ? 1 : 0;
  }
  
  async exists(key: string) {
    return this.data.has(key) ? 1 : 0;
  }
  
  async expire(key: string, seconds: number) {
    setTimeout(() => {
      this.data.delete(key);
    }, seconds * 1000);
    return 1;
  }
  
  async on(event: string, callback: Function) {
    // Mock event handling
    console.log(`Mock Redis listening for ${event} events`);
  }
}

// Create Redis connection
let redisClient: any;
if (process.env.NODE_ENV === 'production' && process.env.REDIS_HOST) {
  try {
    redisClient = new Redis(redisOptions);
  } catch (error) {
    console.warn('Failed to connect to Redis, using mock client:', error);
    redisClient = new MockRedis();
  }
} else {
  console.log('Using mock Redis client for development');
  redisClient = new MockRedis();
}

// Create queues (only initialize if not in build process)
let audioTranscriptionQueue: any;
let documentProcessingQueue: any;
let meetingMinutesQueue: any;

if (typeof window === 'undefined' && process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  audioTranscriptionQueue = new Queue('audioTranscription', { connection: redisClient });
  documentProcessingQueue = new Queue('documentProcessing', { connection: redisClient });
  meetingMinutesQueue = new Queue('meetingMinutes', { connection: redisClient });
}

export { audioTranscriptionQueue, documentProcessingQueue, meetingMinutesQueue };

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
  minutes: any; // Using 'any' for now, would be better to define a proper type
}

// Worker functions with retry mechanisms
let audioTranscriptionWorker: any;
let documentProcessingWorker: any;
let meetingMinutesWorker: any;

if (typeof window === 'undefined' && process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  audioTranscriptionWorker = new Worker(
    'audioTranscription',
  async (job: Job<AudioTranscriptionJobData>) => {
    // Simulate audio transcription processing
    console.log('Processing audio transcription job:', job.id);
    
    try {
      // In a real implementation, we would:
      // 1. Decode the base64 audio data
      // 2. Send to speech-to-text service
      // 3. Process the transcription
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Simulate occasional failures for testing retry mechanism
      if (Math.random() < 0.2) { // 20% chance of failure
        throw new Error('Simulated transcription service error');
      }
      
      // Mock transcription result
      const mockTranscription = `
        Team meeting, June 15th.
        
        John: I've completed 80% of the frontend implementation. The login feature is done, 
        and I'm working on the dashboard now. I should finish by Thursday.
        
        Sarah: The marketing materials are ready for review. I've sent them to Mike for feedback. 
        We need to get them approved before the launch.
        
        Mike: I've reviewed the materials and they look good. I suggest we schedule the launch 
        for next Friday as planned.
        
        Decision: Launch is scheduled for next Friday.
        
        Action items:
        - John: Finish frontend implementation by Thursday
        - Sarah: Get marketing materials approved by Wednesday
        - Mike: Schedule final review meeting for Tuesday
      `;
      
      return {
        transcription: mockTranscription,
        duration: 120 // seconds
      };
    } catch (error) {
      console.error('Error processing audio transcription job:', error);
      
      // Re-throw to trigger retry mechanism
      throw error;
    }
  },
  { 
    connection: redisClient,
    concurrency: 5, // Process up to 5 jobs concurrently
    // Retry configuration
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        // Exponential backoff: 1s, 2s, 4s, 8s, etc.
        return Math.min(Math.pow(2, attemptsMade) * 1000, 30000); // Max 30 seconds
      }
    },
    limiter: {
      max: 10, // Max 10 jobs per second
      duration: 1000
    }
  }
);

export const documentProcessingWorker = new Worker(
  'documentProcessing',
  async (job: Job<DocumentProcessingJobData>) => {
    // Simulate document processing
    console.log('Processing document job:', job.id);
    
    try {
      // In a real implementation, we would:
      // 1. Process the document content
      // 2. Extract relevant information
      // 3. Format for AI processing
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate occasional failures for testing retry mechanism
      if (Math.random() < 0.1) { // 10% chance of failure
        throw new Error('Simulated document processing error');
      }
      
      return {
        processedContent: job.data.fileContent,
        wordCount: job.data.fileContent.split(/\s+/).length
      };
    } catch (error) {
      console.error('Error processing document job:', error);
      
      // Re-throw to trigger retry mechanism
      throw error;
    }
  },
  { 
    connection: redisClient,
    concurrency: 10, // Process up to 10 jobs concurrently
    // Retry configuration
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        // Exponential backoff: 1s, 2s, 4s, 8s, etc.
        return Math.min(Math.pow(2, attemptsMade) * 1000, 30000); // Max 30 seconds
      }
    },
    limiter: {
      max: 20, // Max 20 jobs per second
      duration: 1000
    }
  }
);

export const meetingMinutesWorker = new Worker(
  'meetingMinutes',
  async (job: Job<MeetingMinutesJobData>) => {
    // Simulate meeting minutes generation
    console.log('Processing meeting minutes job:', job.id);
    
    try {
      // In a real implementation, we would:
      // 1. Call the AI service to generate minutes
      // 2. Process and format the results
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Simulate occasional failures for testing retry mechanism
      if (Math.random() < 0.15) { // 15% chance of failure
        throw new Error('Simulated AI service error');
      }
      
      // Mock minutes result
      const mockMinutes = {
        title: "Team Standup",
        date: "2023-06-15",
        attendees: ["John Doe", "Sarah Smith", "Mike Johnson"],
        agenda: ["Project status update", "Upcoming deadlines", "Resource allocation"],
        discussion: [
          {
            topic: "Project Status",
            summary: "John reported that the frontend implementation is 80% complete. Sarah mentioned that the marketing materials are ready for review."
          },
          {
            topic: "Upcoming Deadlines",
            summary: "The team discussed the upcoming product launch deadline and agreed to prioritize the remaining features."
          }
        ],
        actionItems: [
          {
            assignee: "John Doe",
            task: "Complete frontend implementation",
            deadline: "2023-06-20"
          },
          {
            assignee: "Sarah Smith",
            task: "Share marketing materials for review",
            deadline: "2023-06-16"
          }
        ],
        decisions: [
          {
            description: "Prioritize remaining features for product launch",
            madeBy: "Team consensus",
            date: "2023-06-15"
          }
        ],
        nextSteps: [
          {
            description: "Review marketing materials",
            owner: "Mike Johnson",
            deadline: "2023-06-19"
          }
        ]
      };
      
      return {
        minutes: mockMinutes
      };
    } catch (error) {
      console.error('Error processing meeting minutes job:', error);
      
      // Re-throw to trigger retry mechanism
      throw error;
    }
  },
  { 
    connection: redisClient,
    concurrency: 3, // Process up to 3 jobs concurrently (AI is resource intensive)
    // Retry configuration
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        // Exponential backoff: 1s, 2s, 4s, 8s, etc.
        return Math.min(Math.pow(2, attemptsMade) * 1000, 60000); // Max 60 seconds
      }
    },
    limiter: {
      max: 5, // Max 5 jobs per second
      duration: 1000
    }
  }
);

// Job status tracking
export enum JobStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying'
}

// Function to add a job to the queue
export async function addJobToQueue<T>(
  queue: any,
  jobData: T,
  jobId?: string
): Promise<any> {
  return await queue.add('process', jobData, {
    jobId,
    attempts: 3, // Retry up to 3 times
    backoff: {
      type: 'exponential',
      delay: 1000
    },
    removeOnComplete: true, // Remove completed jobs
    removeOnFail: false // Keep failed jobs for debugging
  });
}

// Function to get job status
export async function getJobStatus(jobId: string, queueName: string): Promise<any> {
  // In a real implementation with Redis, we would query the actual job
  // For now, we'll return mock status
  return {
    id: jobId,
    status: JobStatus.COMPLETED,
    progress: 100,
    queue: queueName,
    attemptsMade: 0,
    failedReason: null
  };
}

// Function to get failed jobs
export async function getFailedJobs(queue: Queue<any>): Promise<Job<any>[]> {
  return await queue.getFailed();
}

// Function to retry a failed job
export async function retryJob(job: Job<any>): Promise<void> {
  await job.retry();
}

// Function to clean up completed jobs
export async function cleanCompletedJobs(queue: Queue<any>): Promise<void> {
  await queue.clean(0, 1000, 'completed'); // Clean completed jobs older than 0ms, up to 1000 jobs
}

// Cleanup function
export async function closeQueues() {
  await audioTranscriptionQueue.close();
  await documentProcessingQueue.close();
  await meetingMinutesQueue.close();
  await audioTranscriptionWorker.close();
  await documentProcessingWorker.close();
  await meetingMinutesWorker.close();
  await redisClient.disconnect();
}