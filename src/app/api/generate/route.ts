import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateMeetingMinutes } from "@/lib/aiProcessor";
import { meetingInputSchema } from "@/lib/schemas/trialSchema";
import { rateLimit } from "@/lib/rateLimiter";

// Define request body schema
const requestBodySchema = z.object({
  meetingInput: z.string().min(1, "Meeting input is required"),
});

// Define rate limiting middleware
const limiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many requests, please try again later."
});

// Apply rate limiting to all requests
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
    
    // Further validate meeting input using our specific schema
    meetingInputSchema.parse(validatedBody);

    // Process the meeting input using the AI engine
    const minutes = await generateMeetingMinutes(validatedBody.meetingInput);

    // Return the generated minutes
    return NextResponse.json({ minutes });
  } catch (error: any) {
    console.error("Error processing meeting input:", error);
    
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    
    // Handle specific error cases
    if (error.message.includes("Invalid meeting input")) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    if (error.message.includes("timeout")) {
      return NextResponse.json(
        { error: "Request timed out. Please try again with a shorter input." },
        { status: 408 }
      );
    }
    
    // Return a generic error response for other errors
    return NextResponse.json(
      { error: "Failed to process meeting input. Please try again." },
      { status: 500 }
    );
  }
}