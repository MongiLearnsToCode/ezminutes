import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Google Generative AI client
// Make sure to set the GEMINI_API_KEY environment variable
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Define the structure of our meeting minutes
export interface MeetingMinutes {
  title: string;
  date: string;
  attendees: string[];
  agenda: string[];
  discussion: DiscussionPoint[];
  actionItems: ActionItem[];
  decisions: Decision[];
  nextSteps: NextStep[];
}

export interface DiscussionPoint {
  topic: string;
  summary: string;
}

export interface ActionItem {
  assignee: string;
  task: string;
  deadline?: string;
}

export interface Decision {
  description: string;
  madeBy: string;
  date: string;
}

export interface NextStep {
  description: string;
  owner: string;
  deadline?: string;
}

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

// Function to validate the generated minutes structure
const validateMinutes = (minutes: any): minutes is MeetingMinutes => {
  return (
    typeof minutes === 'object' &&
    typeof minutes.title === 'string' &&
    typeof minutes.date === 'string' &&
    Array.isArray(minutes.attendees) &&
    Array.isArray(minutes.agenda) &&
    Array.isArray(minutes.discussion) &&
    Array.isArray(minutes.actionItems) &&
    Array.isArray(minutes.decisions) &&
    Array.isArray(minutes.nextSteps)
  );
};

export async function generateMeetingMinutes(meetingInput: string): Promise<MeetingMinutes> {
  // Validate input
  if (!meetingInput || typeof meetingInput !== "string") {
    throw new Error("Invalid meeting input provided");
  }

  // Check if input is too short
  if (meetingInput.trim().length < 10) {
    throw new Error("Meeting input is too short. Please provide more details.");
  }

  try {
    // In development mode, return mock data for testing
    if (process.env.NODE_ENV === "development") {
      console.log("In development mode - returning mock response");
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
    const prompt = createPrompt(meetingInput);
    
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
    
    // Validate the structure of the parsed minutes
    if (!validateMinutes(minutes)) {
      throw new Error("AI response does not match expected structure. Please try again.");
    }
    
    return minutes;
  } catch (error: any) {
    console.error("Error generating meeting minutes:", error);
    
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