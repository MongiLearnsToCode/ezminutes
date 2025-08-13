// src/app/api/verify-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyEmailToken } from "@/lib/emailVerification";

// Define schema for the request query parameters
const querySchema = z.object({
  token: z.string().min(1, "Verification token is required"),
});

export async function GET(request: NextRequest) {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    
    // Validate query parameters
    const validatedQuery = querySchema.parse({ token });
    
    // Verify the email token
    const verificationResult = await verifyEmailToken(validatedQuery.token);
    
    if (!verificationResult.success) {
      return NextResponse.json(
        { error: verificationResult.error },
        { status: 400 }
      );
    }
    
    // In a real implementation, you would:
    // 1. Update the user's email verification status in the database
    // 2. Log the user in or redirect to a success page
    // 3. Send a welcome email
    
    console.log(`Email verified for ${verificationResult.email}`);
    
    // Redirect to a success page
    const redirectUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/email-verified?email=${encodeURIComponent(verificationResult.email || '')}`;
    
    return NextResponse.redirect(redirectUrl);
  } catch (error: any) {
    console.error("Error verifying email:", error);
    
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    
    // Return a generic error response for other errors
    return NextResponse.json(
      { error: "Failed to verify email" },
      { status: 500 }
    );
  }
}