import { NextRequest, NextResponse } from "next/server";
import { generateMeetingMinutes } from "@/lib/aiProcessor";

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json();
    const { meetingInput } = body;

    // Validate input
    if (!meetingInput || typeof meetingInput !== "string") {
      return NextResponse.json(
        { error: "Invalid meeting input provided" },
        { status: 400 }
      );
    }

    // Process the meeting input using the AI engine
    const minutes = await generateMeetingMinutes(meetingInput);

    // Return the generated minutes
    return NextResponse.json({ minutes });
  } catch (error) {
    console.error("Error processing meeting input:", error);
    
    // Return an error response
    return NextResponse.json(
      { error: "Failed to process meeting input" },
      { status: 500 }
    );
  }
}