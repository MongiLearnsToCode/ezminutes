// src/lib/inputSanitizer.ts
import { z } from 'zod';

/**
 * Sanitizes user input to prevent prompt injection attacks
 * @param input - The input string to sanitize
 * @returns The sanitized input string
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string');
  }
  
  // Remove or escape potentially dangerous characters/sequences
  return input
    // Remove null bytes
    .replace(/\0/g, '')
    // Remove or escape markdown code blocks that could be used to hide prompts
    .replace(/```/g, '')
    // Remove or escape HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove or escape script tags
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove or escape JavaScript protocol
    .replace(/javascript:/gi, 'javascript-disabled:')
    // Remove or escape data protocol
    .replace(/data:/gi, 'data-disabled:')
    // Remove excessive whitespace that could be used to obfuscate
    .replace(/\s+/g, ' ')
    // Trim whitespace
    .trim();
}

/**
 * Validates and sanitizes meeting input
 * @param input - The meeting input to validate and sanitize
 * @returns The validated and sanitized input
 */
export function validateAndSanitizeMeetingInput(input: string): string {
  // First validate with our existing schema
  const schema = z.object({
    meetingInput: z.string().min(10, 'Meeting input is too short. Please provide more details.')
  });
  
  // This will throw if validation fails
  schema.parse({ meetingInput: input });
  
  // Then sanitize the input
  const sanitizedInput = sanitizeInput(input);
  
  // Ensure the sanitized input still meets our requirements
  if (sanitizedInput.length < 10) {
    throw new Error('Meeting input is too short after sanitization. Please provide more details.');
  }
  
  return sanitizedInput;
}

/**
 * Validates and sanitizes audio transcription
 * @param transcription - The transcription to validate and sanitize
 * @returns The validated and sanitized transcription
 */
export function validateAndSanitizeTranscription(transcription: string): string {
  // Validate that it's a string
  if (typeof transcription !== 'string') {
    throw new Error('Transcription must be a string');
  }
  
  // Check minimum length
  if (transcription.length < 5) {
    throw new Error('Transcription is too short. Please provide a longer transcription.');
  }
  
  // Sanitize the input
  const sanitizedTranscription = sanitizeInput(transcription);
  
  // Ensure the sanitized transcription still meets our requirements
  if (sanitizedTranscription.length < 5) {
    throw new Error('Transcription is too short after sanitization. Please provide a longer transcription.');
  }
  
  return sanitizedTranscription;
}