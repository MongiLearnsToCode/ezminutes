import { generateMeetingMinutes, MeetingMinutes } from './aiProcessor';

// Mock the Google Generative AI client
jest.mock('@google/generative-ai', () => {
  const mockGenerateContent = jest.fn();
  
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: jest.fn().mockReturnValue({
          generateContent: mockGenerateContent
        })
      };
    }),
    mockGenerateContent
  };
});

describe('aiProcessor', () => {
  const { mockGenerateContent } = require('@google/generative-ai');
  
  beforeEach(() => {
    // Reset environment variables
    delete process.env.NODE_ENV;
    delete process.env.GEMINI_API_KEY;
    // Reset mock
    mockGenerateContent.mockReset();
  });

  it('should validate meeting input', async () => {
    // Test with invalid input
    await expect(generateMeetingMinutes('')).rejects.toThrow('Invalid meeting input provided');
    await expect(generateMeetingMinutes(null as any)).rejects.toThrow('Invalid meeting input provided');
    await expect(generateMeetingMinutes(undefined as any)).rejects.toThrow('Invalid meeting input provided');
    
    // Test with input that is too short
    await expect(generateMeetingMinutes('short')).rejects.toThrow('Meeting input is too short. Please provide more details.');
  });

  it('should return mock data in development mode', async () => {
    process.env.NODE_ENV = 'development';
    
    const result = await generateMeetingMinutes('This is a test meeting input');
    expect(result).toHaveProperty('title');
    expect(result).toHaveProperty('date');
    expect(result).toHaveProperty('attendees');
    expect(result).toHaveProperty('agenda');
    expect(result).toHaveProperty('discussion');
    expect(result).toHaveProperty('actionItems');
    expect(result).toHaveProperty('decisions');
    expect(result).toHaveProperty('nextSteps');
    
    expect(result.title).toBe('Team Standup');
  });

  it('should validate the structure of generated minutes', async () => {
    process.env.NODE_ENV = 'production';
    process.env.GEMINI_API_KEY = 'test-key';
    
    // Mock successful response
    mockGenerateContent.mockResolvedValue({
      response: {
        text: jest.fn().mockReturnValue(JSON.stringify({
          title: "Team Standup",
          date: "2023-06-15",
          attendees: ["John Doe", "Sarah Smith"],
          agenda: ["Project status update", "Upcoming deadlines"],
          discussion: [
            {
              topic: "Project Status",
              summary: "John reported that the frontend implementation is 80% complete."
            }
          ],
          actionItems: [
            { assignee: "John", task: "Complete frontend implementation by Friday" },
            { assignee: "Sarah", task: "Prepare marketing materials by Wednesday" },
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
              owner: "Mike Johnson"
            }
          ]
        }))
      }
    });
    
    const result = await generateMeetingMinutes('This is a test meeting input for validation');
    
    // Check that all required properties exist
    expect(result).toHaveProperty('title');
    expect(result).toHaveProperty('date');
    expect(result).toHaveProperty('attendees');
    expect(result).toHaveProperty('agenda');
    expect(result).toHaveProperty('discussion');
    expect(result).toHaveProperty('actionItems');
    expect(result).toHaveProperty('decisions');
    expect(result).toHaveProperty('nextSteps');
    
    // Check types
    expect(typeof result.title).toBe('string');
    expect(typeof result.date).toBe('string');
    expect(Array.isArray(result.attendees)).toBe(true);
    expect(Array.isArray(result.agenda)).toBe(true);
    expect(Array.isArray(result.discussion)).toBe(true);
    expect(Array.isArray(result.actionItems)).toBe(true);
    expect(Array.isArray(result.decisions)).toBe(true);
    expect(Array.isArray(result.nextSteps)).toBe(true);
  });

  it('should handle API errors gracefully', async () => {
    process.env.NODE_ENV = 'production';
    process.env.GEMINI_API_KEY = 'test-key';
    
    // Mock the GoogleGenerativeAI to throw an error
    mockGenerateContent.mockRejectedValue(new Error('API Error'));
    
    await expect(generateMeetingMinutes('This is a test meeting input')).rejects.toThrow('API Error');
  });
});