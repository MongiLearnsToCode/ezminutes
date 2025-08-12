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
    
    Please provide only the JSON output, without any additional text or markdown formatting.
  `;
};

export async function generateMeetingMinutes(meetingInput: string): Promise<MeetingMinutes> {
  // For now, we'll return a mock response to demonstrate the structure
  // In a real implementation, we would call the Gemini API here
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

  try {
    // In a real implementation, we would use the following code:
    /*
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = createPrompt(meetingInput);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    const minutes: MeetingMinutes = JSON.parse(text);
    return minutes;
    */
    
    // For now, we'll throw an error indicating this needs to be implemented
    throw new Error("Gemini API integration not yet implemented. Please set up the API key and implement the integration.");
  } catch (error) {
    console.error("Error generating meeting minutes:", error);
    throw new Error("Failed to generate meeting minutes. Please try again.");
  }
}