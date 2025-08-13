import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { meetingMinutesSchema, MeetingMinutes } from "@/lib/schemas/meetingSchema";
import { meetingInputSchema } from "@/lib/schemas/trialSchema";
import { validateAndSanitizeMeetingInput } from "@/lib/inputSanitizer";
import { startAITiming } from "@/lib/performanceMonitor";
import { validateEnvironment } from "@/lib/envValidator";

// Re-export MeetingMinutes type for convenience
export type { MeetingMinutes };

// Validate environment variables at startup
if (typeof window === 'undefined') {
  // Only run on server-side
  validateEnvironment();
}

// Initialize the Google Generative AI client
// Make sure to set the GEMINI_API_KEY environment variable
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Create a prompt template for generating meeting minutes
const createPrompt = (meetingInput: string): string => {
  return `
    You are an AI assistant that specializes in transforming messy meeting notes into professional, structured minutes. 
    Please analyze the following meeting input and generate well-structured minutes in JSON format.
    
    Meeting Input:
    ${meetingInput}
    
    Please extract and organize the information into the following JSON structure:
    {
      "title": "Brief title of the meeting",
      "date": "Date of the meeting (if mentioned) or 'Unknown'",
      "attendees": ["List of attendees mentioned in the meeting"],
      "agenda": ["Main topics or agenda items discussed"],
      "discussion": [
        {
          "topic": "Topic of discussion",
          "summary": "Brief summary of what was discussed"
        }
      ],
      "actionItems": [
        {
          "assignee": "Person responsible for the action item",
          "task": "Description of the task to be done",
          "deadline": "Deadline for the task (if mentioned)"
        }
      ],
      "decisions": [
        {
          "description": "Description of the decision made",
          "madeBy": "Person or group who made the decision",
          "date": "Date of decision (if mentioned) or 'Unknown'"
        }
      ],
      "nextSteps": [
        {
          "description": "Description of the next step",
          "owner": "Person responsible for the next step",
          "deadline": "Deadline for the next step (if mentioned)"
        }
      ]
    }
    
    Important guidelines:
    1. Extract all relevant information from the meeting input
    2. Be concise but comprehensive
    3. Use professional language
    4. If information is not available, use appropriate placeholders
    5. Ensure the JSON is valid and properly formatted
    6. For action items, try to identify the assignee by looking for patterns like "John: do this" or "Action for John"
    7. For decisions, look for keywords like "decided", "agreed", "resolution", etc.
    8. For next steps, look for future-oriented tasks or follow-ups
    
    Please provide only the JSON output, without any additional text or markdown formatting.
  `;
};

// Function to validate the generated minutes structure using Zod
const validateMinutesWithZod = (minutes: any): MeetingMinutes => {
  try {
    return meetingMinutesSchema.parse(minutes);
  } catch (error) {
    console.error("Zod validation error:", error);
    throw new Error("AI response does not match expected structure. Please try again.");
  }
};

export async function generateMeetingMinutes(meetingInput: string): Promise<MeetingMinutes> {
  // Start timing the operation
  const stopTiming = startAITiming();
  
  try {
    // Validate and sanitize input using our new utility
    const sanitizedInput = validateAndSanitizeMeetingInput(meetingInput);
    
    // Validate input using Zod schema
    try {
      meetingInputSchema.parse({ meetingInput: sanitizedInput });
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(error.issues[0].message);
      }
      throw new Error("Invalid meeting input provided");
    }

    // In development mode, return mock data for testing
    if (process.env.NODE_ENV === "development") {
      console.log("In development mode - returning mock response");
      stopTiming(true, { mock: true });
      return {
        title: "Team Standup",
        date: "2023-06-15",
        attendees: ["John Doe", "Sarah Smith", "Mike Johnson"],
        agenda: ["Project status update", "Upcoming deadlines", "Resource allocation"],
        discussion: [
          {
            topic: "Project Status",
            summary: "John reported that the frontend implementation is 80% complete. Sarah mentioned that the marketing materials are ready for review."
          },
          {
            topic: "Upcoming Deadlines",
            summary: "The team discussed the upcoming product launch deadline and agreed to prioritize the remaining features."
          }
        ],
        actionItems: [
          {
            assignee: "John Doe",
            task: "Complete frontend implementation",
            deadline: "2023-06-20"
          },
          {
            assignee: "Sarah Smith",
            task: "Share marketing materials for review",
            deadline: "2023-06-16"
          }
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
            owner: "Mike Johnson",
            deadline: "2023-06-19"
          }
        ]
      };
    }

    // Initialize the model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    // Create the prompt
    const prompt = createPrompt(sanitizedInput);
    
    // Generate content with a timeout to ensure we meet the 10-second requirement
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Request timeout")), 9000) // 9 seconds to leave 1 second for processing
    );
    
    const generationPromise = model.generateContent(prompt);
    
    // Race the generation against the timeout
    const result = await Promise.race([generationPromise, timeoutPromise]) as any;
    
    // Get the response text
    const response = await result.response;
    const text = response.text();
    
    // Attempt to parse the JSON response
    let minutes: MeetingMinutes;
    try {
      minutes = JSON.parse(text);
    } catch (parseError) {
      console.error("Error parsing JSON response:", parseError);
      throw new Error("Failed to parse AI response. Please try again.");
    }
    
    // Validate the structure of the parsed minutes using Zod
    const validatedMinutes = validateMinutesWithZod(minutes);
    
    // Stop timing with success
    stopTiming(true, { inputLength: sanitizedInput.length, outputLength: JSON.stringify(validatedMinutes).length });
    
    return validatedMinutes;
  } catch (error: any) {
    console.error("Error generating meeting minutes:", error);
    
    // Stop timing with failure
    stopTiming(false, { error: error.message });
    
    // Handle specific error cases
    if (error.message.includes("API_KEY")) {
      throw new Error("AI service not properly configured. Please contact support.");
    }
    
    if (error.message.includes("timeout")) {
      throw new Error("Request timed out. Please try again with a shorter input.");
    }
    
    if (error.message.includes("SAFETY")) {
      throw new Error("Input blocked by safety filters. Please modify your input and try again.");
    }
    
    // Re-throw any other errors
    throw error;
  }
}