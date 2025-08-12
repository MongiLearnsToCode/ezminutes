import { NextRequest, NextResponse } from "next/server";
import { generateMeetingMinutes } from "@/lib/aiProcessor";

export async function POST(request: NextRequest) {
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

    const { meetingInput } = body;

    // Validate input
    if (!meetingInput || typeof meetingInput !== "string") {
      return NextResponse.json(
        { error: "Invalid meeting input provided. Must be a non-empty string." },
        { status: 400 }
      );
    }

    // Process the meeting input using the AI engine
    const minutes = await generateMeetingMinutes(meetingInput);

    // Return the generated minutes
    return NextResponse.json({ minutes });
  } catch (error: any) {
    console.error("Error processing meeting input:", error);
    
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