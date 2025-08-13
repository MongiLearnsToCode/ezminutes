// src/app/api/resend-verification/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resendEmailVerification } from "@/lib/emailVerification";

// Define schema for the request body
const requestBodySchema = z.object({
  email: z.string().email("Invalid email address"),
});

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

    // Validate request body using Zod
    const validatedBody = requestBodySchema.parse(body);
    
    // Resend the verification email
    const result = await resendEmailVerification(validatedBody.email);
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ 
      message: "Verification email sent successfully" 
    });
  } catch (error: any) {
    console.error("Error resending verification email:", error);
    
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    
    // Return a generic error response for other errors
    return NextResponse.json(
      { error: "Failed to resend verification email" },
      { status: 500 }
    );
  }
}