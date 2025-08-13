// src/app/api/transcribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { rateLimit } from "@/lib/rateLimiter";
import { validateAndSanitizeTranscription } from "@/lib/inputSanitizer";
import { addJobToQueue, audioTranscriptionQueue, AudioTranscriptionJobData } from "@/lib/jobQueue";

// Initialize Google AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');

// Define rate limiting middleware
const limiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 3, // limit each IP to 3 requests per windowMs (audio processing is more resource intensive)
  message: "Too many requests, please try again later."
});

// Define schema for the request body
const requestBodySchema = z.object({
  audioData: z.string().min(1, "Audio data is required"),
  fileName: z.string().min(1, "File name is required"),
  fileType: z.string().min(1, "File type is required"),
});

export async function POST(request: NextRequest) {
  // Apply rate limiting
  const rateLimitResponse = await limiter(request, { waitUntil: () => Promise.resolve() } as any);
  if (rateLimitResponse && rateLimitResponse.status === 429) {
    return rateLimitResponse;
  }
  try {
    // Parse the request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    // Validate request body using Zod
    const validatedBody = requestBodySchema.parse(body);

    // Add job to queue for background processing
    const jobData: AudioTranscriptionJobData = {
      audioBlob: validatedBody.audioData,
      fileName: validatedBody.fileName,
      fileType: validatedBody.fileType
    };
    
    const job = await addJobToQueue(audioTranscriptionQueue, jobData);
    
    // Return job ID to client for status tracking
    return NextResponse.json({ 
      jobId: job.id,
      message: "Audio transcription job queued successfully"
    });
  } catch (error: any) {
    console.error("Error processing audio transcription:", error);
    
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    
    // Handle specific error cases
    if (error.message.includes("API_KEY")) {
      return NextResponse.json(
        { error: "AI service not properly configured. Please contact support." },
        { status: 500 }
      );
    }
    
    if (error.message.includes("timeout")) {
      return NextResponse.json(
        { error: "Request timed out. Please try again with a shorter audio file." },
        { status: 408 }
      );
    }
    
    // Return a generic error response for other errors
    return NextResponse.json(
      { error: "Failed to process audio transcription. Please try again." },
      { status: 500 }
    );
  }
}

// Function to process transcription with AI
async function processTranscriptionWithAI(transcription: string) {
  try {
    // Validate and sanitize the transcription
    const sanitizedTranscription = validateAndSanitizeTranscription(transcription);
    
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
    const prompt = `
      You are an AI assistant that specializes in transforming messy meeting notes into professional, structured minutes. 
      Please analyze the following meeting transcription and generate well-structured minutes in JSON format.
      
      Meeting Transcription:
      ${transcription}
      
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
      1. Extract all relevant information from the meeting transcription
      2. Be concise but comprehensive
      3. Use professional language
      4. If information is not available, use appropriate placeholders
      5. Ensure the JSON is valid and properly formatted
      6. For action items, try to identify the assignee by looking for patterns like "John: do this" or "Action for John"
      7. For decisions, look for keywords like "decided", "agreed", "resolution", etc.
      8. For next steps, look for future-oriented tasks or follow-ups
      
      Please provide only the JSON output, without any additional text or markdown formatting.
    `;
    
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
    let minutes: any;
    try {
      minutes = JSON.parse(text);
    } catch (parseError) {
      console.error("Error parsing JSON response:", parseError);
      throw new Error("Failed to parse AI response. Please try again.");
    }
    
    return minutes;
  } catch (error: any) {
    console.error("Error generating meeting minutes from transcription:", error);
    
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