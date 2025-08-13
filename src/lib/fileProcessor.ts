import * as mammoth from 'mammoth';

/**
 * Processes a DOCX file and extracts its text content
 * @param file - The DOCX file to process
 * @returns Promise resolving to the extracted text content
 */
export async function processDocxFile(file: File): Promise<string> {
  try {
    // Convert the file to an ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Use mammoth to extract text from the DOCX file
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    return result.value;
  } catch (error) {
    console.error('Error processing DOCX file:', error);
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
    const content = await file.text();
    return content;
  } catch (error) {
    console.error('Error processing text file:', error);
    throw new Error('Failed to process text file');
  }
}

/**
 * Processes a file based on its type
 * @param file - The file to process
 * @returns Promise resolving to the extracted text content
 */
export async function processFile(file: File): Promise<string> {
  if (file.type === 'text/plain') {
    return processTextFile(file);
  } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return processDocxFile(file);
  } else {
    throw new Error('Unsupported file type');
  }
}