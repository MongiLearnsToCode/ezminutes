// src/lib/fileSecurityScanner.ts
import { z } from 'zod';

// Define malware signature patterns (simplified for demonstration)
const MALWARE_SIGNATURES = [
  // Executable file signatures
  'MZ', // DOS executable
  'PK', // ZIP file (can contain malware)
  // Suspicious script patterns
  '<script',
  'eval(',
  'exec(',
  'system(',
  'shell_exec(',
  // Other suspicious patterns
  'base64_decode',
  'phpinfo',
  'preg_replace.*\/e',
];

// Define dangerous file extensions
const DANGEROUS_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js', '.jse',
  '.ws', '.wsf', '.wsh', '.msc', '.msi', '.msp', '.mst', '.cpl', '.hlp',
  '.inf', '.reg', '.scf', '.scr', '.vb', '.vbe', '.wsc'
];

/**
 * Scans a file for potential security threats
 * @param file - The file to scan
 * @returns Promise resolving to scan results
 */
export async function scanFileForSecurityThreats(file: File): Promise<{
  isSafe: boolean;
  threats: string[];
}> {
  const threats: string[] = [];
  
  // Check file extension
  const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  if (DANGEROUS_EXTENSIONS.includes(extension)) {
    threats.push(`Dangerous file extension detected: ${extension}`);
  }
  
  // Check file size (suspiciously large files)
  if (file.size > 100 * 1024 * 1024) { // 100MB
    threats.push('File size exceeds security threshold');
  }
  
  // For text-based files, scan content for malicious patterns
  if (isTextFile(file.type)) {
    try {
      const content = await file.text();
      
      // Check for malware signatures
      for (const signature of MALWARE_SIGNATURES) {
        if (content.toLowerCase().includes(signature.toLowerCase())) {
          threats.push(`Potential malware signature detected: ${signature}`);
        }
      }
      
      // Check for excessive null bytes (could indicate binary data in text file)
      const nullByteCount = (content.match(/\0/g) || []).length;
      if (nullByteCount > 10) {
        threats.push('Excessive null bytes detected (possible binary data)');
      }
    } catch (error) {
      console.warn('Could not scan file content:', error);
      threats.push('Could not scan file content for security threats');
    }
  }
  
  return {
    isSafe: threats.length === 0,
    threats
  };
}

/**
 * Determines if a file type is text-based
 * @param mimeType - The MIME type of the file
 * @returns boolean indicating if the file is text-based
 */
function isTextFile(mimeType: string): boolean {
  return mimeType.startsWith('text/') || 
         mimeType.includes('json') || 
         mimeType.includes('xml') ||
         mimeType === 'application/javascript' ||
         mimeType === 'application/x-javascript';
}

/**
 * Validates and scans an uploaded file
 * @param file - The file to validate and scan
 * @returns Promise resolving to validation and scan results
 */
export async function validateAndScanFile(file: File): Promise<{
  isValid: boolean;
  isSafe: boolean;
  errors: string[];
  threats: string[];
}> {
  const errors: string[] = [];
  const threats: string[] = [];
  
  // Basic file validation
  if (!file || !file.name || !file.size) {
    errors.push('Invalid file object');
    return { isValid: false, isSafe: false, errors, threats };
  }
  
  // Scan for security threats
  try {
    const scanResult = await scanFileForSecurityThreats(file);
    if (!scanResult.isSafe) {
      threats.push(...scanResult.threats);
    }
  } catch (error) {
    console.error('Error scanning file:', error);
    threats.push('File security scan failed');
  }
  
  return {
    isValid: errors.length === 0,
    isSafe: threats.length === 0,
    errors,
    threats
  };
}