import { z } from 'zod';

// Define the schema for trial state
export const trialStateSchema = z.object({
  generationCount: z.number().nonnegative('Generation count must be non-negative'),
  maxGenerations: z.number().positive('Max generations must be positive'),
  isProUser: z.boolean(),
  trialActive: z.boolean(),
});

// Define the schema for meeting minutes input
export const meetingInputSchema = z.object({
  meetingInput: z.string().min(10, 'Meeting input is too short. Please provide more details.'),
});

// Type inference for our schemas
export type TrialState = z.infer<typeof trialStateSchema>;
export type MeetingInput = z.infer<typeof meetingInputSchema>;