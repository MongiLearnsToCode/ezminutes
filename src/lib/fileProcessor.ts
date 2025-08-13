import * as mammoth from 'mammoth';
import { fileUploadSchema, FileUpload } from '@/lib/schemas/meetingSchema';
import { validateAndScanFile } from '@/lib/fileSecurityScanner';

// Constants for file validation
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
const SUPPORTED_FILE_TYPES = [
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

/**
 * Validates a file object against our schema and business rules
 * @param file - The file to validate
 * @returns Promise resolving to the validated file data
 */
async function validateFile(file: File): Promise<FileUpload> {
  // Create a file data object for validation
  const fileData: FileUpload = {
    name: file.name,
    size: file.size,
    type: file.type
  };

  // Validate with Zod schema
  const validatedFile = fileUploadSchema.parse(fileData);

  // Additional business rule validations
  if (validatedFile.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
  }

  if (!SUPPORTED_FILE_TYPES.includes(validatedFile.type)) {
    throw new Error('Unsupported file type. Please upload a .txt or .docx file');
  }
  
  // Security scanning
  const scanResult = await validateAndScanFile(file);
  if (!scanResult.isSafe) {
    throw new Error(`File security scan failed: ${scanResult.threats.join(', ')}`);
  }

  return validatedFile;
}

/**
 * Processes a DOCX file and extracts its text content
 * @param file - The DOCX file to process
 * @returns Promise resolving to the extracted text content
 */
export async function processDocxFile(file: File): Promise<string> {
  try {
    // Validate the file first
    await validateFile(file);
    
    // Convert the file to an ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Use mammoth to extract text from the DOCX file
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    return result.value;
  } catch (error) {
    console.error('Error processing DOCX file:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to process DOCX file: ${error.message}`);
    }
    throw new Error('Failed to process DOCX file');
  }
}

/**
 * Processes a text file and extracts its content
 * @param file - The text file to process
 * @returns Promise resolving to the extracted text content
 */
export async function processTextFile(file: File): Promise<string> {
  try {
    // Validate the file first
    await validateFile(file);
    
    const content = await file.text();
    return content;
  } catch (error) {
    console.error('Error processing text file:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to process text file: ${error.message}`);
    }
    throw new Error('Failed to process text file');
  }
}

/**
 * Processes a file based on its type
 * @param file - The file to process
 * @returns Promise resolving to the extracted text content
 */
export async function processFile(file: File): Promise<string> {
  try {
    // Validate the file first
    await validateFile(file);
    
    if (file.type === 'text/plain') {
      return processTextFile(file);
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return processDocxFile(file);
    } else {
      throw new Error('Unsupported file type');
    }
  } catch (error) {
    console.error('Error in processFile:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to process file');
  }
}