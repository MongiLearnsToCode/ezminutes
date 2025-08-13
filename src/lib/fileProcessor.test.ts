import { processDocxFile, processTextFile, processFile } from './fileProcessor';

// Mock file data for testing
const mockTextContent = 'This is a test text file content';
const mockTextFile = {
  text: jest.fn().mockResolvedValue(mockTextContent),
  type: 'text/plain'
};

const mockDocxContent = 'Extracted DOCX content';
const mockDocxFile = {
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(100)),
  type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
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
        text: jest.fn().mockRejectedValue(new Error('File read error')),
        type: 'text/plain'
      };

      await expect(processTextFile(errorFile as any)).rejects.toThrow('Failed to process text file');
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

      await expect(processDocxFile(mockDocxFile as any)).rejects.toThrow('Failed to process DOCX file');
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
        type: 'application/pdf'
      };
      await expect(processFile(unsupportedFile as any)).rejects.toThrow('Unsupported file type');
    });
  });
});