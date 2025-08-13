// src/lib/audioProcessor.ts
import { z } from 'zod';
import { validateAndScanFile } from '@/lib/fileSecurityScanner';

// Schema for audio file validation
export const audioFileSchema = z.object({
  name: z.string().min(1, 'File name is required'),
  size: z.number().positive('File size must be positive'),
  type: z.string().min(1, 'File type is required'),
});

// Constants for audio validation
const MAX_AUDIO_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
const SUPPORTED_AUDIO_TYPES = [
  'audio/webm',
  'audio/wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/ogg',
  'audio/aac',
  'audio/flac'
];

/**
 * Validates an audio file against our schema and business rules
 * @param file - The audio file to validate
 * @returns Promise resolving to the validated file data
 */
export async function validateAudioFile(file: File): Promise<any> {
  // Create a file data object for validation
  const fileData = {
    name: file.name,
    size: file.size,
    type: file.type
  };

  // Validate with Zod schema
  const validatedFile = audioFileSchema.parse(fileData);

  // Additional business rule validations
  if (validatedFile.size > MAX_AUDIO_FILE_SIZE) {
    throw new Error(`Audio file size exceeds ${MAX_AUDIO_FILE_SIZE / (1024 * 1024)}MB limit`);
  }

  if (!SUPPORTED_AUDIO_TYPES.includes(validatedFile.type)) {
    throw new Error('Unsupported audio file type. Please upload a valid audio file (WEBM, WAV, MP3, OGG, AAC, FLAC)');
  }
  
  // Security scanning
  const scanResult = await validateAndScanFile(file);
  if (!scanResult.isSafe) {
    throw new Error(`Audio file security scan failed: ${scanResult.threats.join(', ')}`);
  }

  return validatedFile;
}

/**
 * Converts audio file to a supported format for transcription
 * @param file - The audio file to convert
 * @returns Promise resolving to the converted audio blob
 */
export async function convertAudioFormat(file: File): Promise<Blob> {
  // For now, we'll just validate and return the file if it's already in a supported format
  // In a more advanced implementation, we would use a library like ffmpeg.js to convert formats
  await validateAudioFile(file);
  
  // If it's already a supported format, return as is
  if (SUPPORTED_AUDIO_TYPES.includes(file.type)) {
    return file;
  }
  
  // For unsupported formats, we would convert here
  // This is a placeholder for actual conversion logic
  throw new Error('Audio format conversion not implemented yet');
}

/**
 * Chunks a large audio file into smaller segments
 * @param file - The audio file or blob to chunk
 * @param chunkSize - Size of each chunk in bytes (default 10MB)
 * @returns Promise resolving to array of audio chunks
 */
export async function chunkAudioFile(file: File | Blob, chunkSize: number = 10 * 1024 * 1024): Promise<Blob[]> {
  // Validate the file first if it's a File type
  if (file instanceof File) {
    await validateAudioFile(file);
  }
  
  // If file is smaller than chunk size, return as single chunk
  if (file.size <= chunkSize) {
    return [file];
  }
  
  // Split file into chunks
  const chunks: Blob[] = [];
  let start = 0;
  
  while (start < file.size) {
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end, file instanceof File ? file.type : 'audio/webm');
    chunks.push(chunk);
    start = end;
  }
  
  return chunks;
}

/**
 * Processes audio for transcription by converting format and chunking if needed
 * @param file - The audio file to process
 * @returns Promise resolving to processed audio data
 */
export async function processAudioForTranscription(file: File): Promise<{
  chunks: Blob[],
  needsChunking: boolean,
  originalFileSize: number
}> {
  try {
    // Validate the file
    await validateAudioFile(file);
    
    // Convert to supported format if needed
    const convertedFile = await convertAudioFormat(file);
    
    // Check if file needs chunking (larger than 10MB)
    const needsChunking = convertedFile.size > 10 * 1024 * 1024;
    
    // Chunk file if needed
    const chunks = needsChunking 
      ? await chunkAudioFile(convertedFile) 
      : [convertedFile];
    
    return {
      chunks,
      needsChunking,
      originalFileSize: file.size
    };
  } catch (error) {
    console.error('Error processing audio for transcription:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to process audio: ${error.message}`);
    }
    throw new Error('Failed to process audio file');
  }
}