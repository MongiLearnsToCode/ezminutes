import { z } from 'zod';

// Define the schema for a discussion point
export const discussionPointSchema = z.object({
  topic: z.string().min(1, 'Topic is required'),
  summary: z.string().min(1, 'Summary is required'),
});

// Define the schema for an action item
export const actionItemSchema = z.object({
  assignee: z.string().min(1, 'Assignee is required'),
  task: z.string().min(1, 'Task description is required'),
  deadline: z.string().optional(),
});

// Define the schema for a decision
export const decisionSchema = z.object({
  description: z.string().min(1, 'Decision description is required'),
  madeBy: z.string().min(1, 'Decision maker is required'),
  date: z.string().min(1, 'Date is required'),
});

// Define the schema for a next step
export const nextStepSchema = z.object({
  description: z.string().min(1, 'Next step description is required'),
  owner: z.string().min(1, 'Owner is required'),
  deadline: z.string().optional(),
});

// Define the main meeting minutes schema
export const meetingMinutesSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.string().min(1, 'Date is required'),
  attendees: z.array(z.string()).min(1, 'At least one attendee is required'),
  agenda: z.array(z.string()).min(1, 'At least one agenda item is required'),
  discussion: z.array(discussionPointSchema).min(1, 'At least one discussion point is required'),
  actionItems: z.array(actionItemSchema).min(1, 'At least one action item is required'),
  decisions: z.array(decisionSchema).min(1, 'At least one decision is required'),
  nextSteps: z.array(nextStepSchema).min(1, 'At least one next step is required'),
});

// Define the schema for file uploads
export const fileUploadSchema = z.object({
  name: z.string().min(1, 'File name is required'),
  size: z.number().positive('File size must be positive'),
  type: z.string().min(1, 'File type is required'),
});

// Define the schema for user input
export const userInputSchema = z.object({
  textInput: z.string().optional(),
  uploadedFile: fileUploadSchema.optional(),
});

// Type inference for our schemas
export type DiscussionPoint = z.infer<typeof discussionPointSchema>;
export type ActionItem = z.infer<typeof actionItemSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type NextStep = z.infer<typeof nextStepSchema>;
export type MeetingMinutes = z.infer<typeof meetingMinutesSchema>;
export type FileUpload = z.infer<typeof fileUploadSchema>;
export type UserInput = z.infer<typeof userInputSchema>;