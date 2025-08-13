import { processDocxFile, processTextFile, processFile } from './fileProcessor';

// Mock file data for testing
const mockTextContent = 'This is a test text file content';
const mockTextFile = {
  name: 'test.txt',
  size: 100,
  type: 'text/plain',
  text: jest.fn().mockResolvedValue(mockTextContent),
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(100))
};

const mockDocxContent = 'Extracted DOCX content';
const mockDocxFile = {
  name: 'test.docx',
  size: 200,
  type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  text: jest.fn().mockResolvedValue(''),
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(200))
};

// Mock the mammoth library
jest.mock('mammoth', () => ({
  extractRawText: jest.fn().mockResolvedValue({ value: 'Extracted DOCX content' })
}));

describe('fileProcessor', () => {
  describe('processTextFile', () => {
    it('should process a text file and return its content', async () => {
      const result = await processTextFile(mockTextFile as any);
      expect(result).toBe(mockTextContent);
    });

    it('should handle errors when processing text files', async () => {
      // Create a mock file that will throw an error when reading
      const errorFile = {
        name: 'error.txt',
        size: 100,
        type: 'text/plain',
        text: jest.fn().mockRejectedValue(new Error('File read error')),
        arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(100))
      };

      await expect(processTextFile(errorFile as any)).rejects.toThrow('Failed to process text file: File read error');
    });
  });

  describe('processDocxFile', () => {
    it('should process a DOCX file and return extracted content', async () => {
      const result = await processDocxFile(mockDocxFile as any);
      expect(result).toBe(mockDocxContent);
    });

    it('should handle errors when processing DOCX files', async () => {
      // Mock mammoth to throw an error
      const mammoth = require('mammoth');
      mammoth.extractRawText.mockRejectedValueOnce(new Error('DOCX processing error'));

      await expect(processDocxFile(mockDocxFile as any)).rejects.toThrow('Failed to process DOCX file: DOCX processing error');
    });
  });

  describe('processFile', () => {
    it('should process text files correctly', async () => {
      const result = await processFile(mockTextFile as any);
      expect(result).toBe(mockTextContent);
    });

    it('should process DOCX files correctly', async () => {
      const result = await processFile(mockDocxFile as any);
      expect(result).toBe(mockDocxContent);
    });

    it('should throw an error for unsupported file types', async () => {
      const unsupportedFile = {
        name: 'test.pdf',
        size: 100,
        type: 'application/pdf',
        text: jest.fn().mockResolvedValue(''),
        arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(100))
      };
      await expect(processFile(unsupportedFile as any)).rejects.toThrow('Unsupported file type. Please upload a .txt or .docx file');
    });
    
    it('should throw an error for files that are too large', async () => {
      const largeFile = {
        name: 'large.txt',
        size: 10 * 1024 * 1024, // 10MB
        type: 'text/plain',
        text: jest.fn().mockResolvedValue(''),
        arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(10 * 1024 * 1024))
      };
      await expect(processFile(largeFile as any)).rejects.toThrow('File size exceeds 5MB limit');
    });
  });
});