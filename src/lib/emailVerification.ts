// src/lib/emailVerification.ts
import { sendTransactionalEmail } from "@/lib/emailService";
import { z } from "zod";

// Schema for email verification
const emailVerificationSchema = z.object({
  email: z.string().email("Invalid email address"),
  token: z.string().min(1, "Token is required"),
  expiresAt: z.number().positive("Expiration time is required"),
});

// Email verification token interface
export interface EmailVerificationToken {
  email: string;
  token: string;
  expiresAt: number; // Unix timestamp
}

// In-memory store for email verification tokens
// In production, this should be stored in a database
class EmailVerificationStore {
  private tokens: Map<string, EmailVerificationToken> = new Map();
  
  // Generate and store a verification token
  generateToken(email: string): string {
    // Remove any existing tokens for this email
    this.removeTokenByEmail(email);
    
    // Generate a random token
    const token = Math.random().toString(36).substring(2, 15) + 
                  Math.random().toString(36).substring(2, 15);
    
    // Set expiration (24 hours from now)
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
    
    // Store the token
    const verificationToken: EmailVerificationToken = {
      email,
      token,
      expiresAt
    };
    
    this.tokens.set(token, verificationToken);
    
    return token;
  }
  
  // Verify a token
  verifyToken(token: string): { success: boolean; email?: string; error?: string } {
    const verificationToken = this.tokens.get(token);
    
    if (!verificationToken) {
      return { success: false, error: "Invalid verification token" };
    }
    
    // Check if token has expired
    if (Date.now() > verificationToken.expiresAt) {
      this.tokens.delete(token);
      return { success: false, error: "Verification token has expired" };
    }
    
    // Token is valid
    // Remove it since it's been used
    this.tokens.delete(token);
    
    return { success: true, email: verificationToken.email };
  }
  
  // Remove a token
  removeToken(token: string): boolean {
    return this.tokens.delete(token);
  }
  
  // Remove tokens by email
  removeTokenByEmail(email: string): number {
    let count = 0;
    for (const [token, verificationToken] of this.tokens.entries()) {
      if (verificationToken.email === email) {
        this.tokens.delete(token);
        count++;
      }
    }
    return count;
  }
  
  // Clean up expired tokens
  cleanupExpiredTokens(): number {
    let count = 0;
    const now = Date.now();
    
    for (const [token, verificationToken] of this.tokens.entries()) {
      if (now > verificationToken.expiresAt) {
        this.tokens.delete(token);
        count++;
      }
    }
    
    return count;
  }
}

// Create singleton instance
const emailVerificationStore = new EmailVerificationStore();

// Clean up expired tokens periodically
setInterval(() => {
  const cleanedCount = emailVerificationStore.cleanupExpiredTokens();
  if (cleanedCount > 0) {
    console.log(`Cleaned up ${cleanedCount} expired email verification tokens`);
  }
}, 60 * 60 * 1000); // Run every hour

/**
 * Sends an email verification email
 * @param email - The email address to verify
 * @returns Promise resolving to the email sending result
 */
export async function sendEmailVerification(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate email
    const validatedEmail = z.string().email().parse(email);
    
    // Generate verification token
    const token = emailVerificationStore.generateToken(validatedEmail);
    
    // Create verification link
    const verificationLink = `${process.env.BASE_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    
    // Send verification email
    const result = await sendTransactionalEmail(validatedEmail, 'email_verification', {
      verificationLink,
      email: validatedEmail
    });
    
    return result;
  } catch (error) {
    console.error("Error sending email verification:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to send verification email" 
    };
  }
}

/**
 * Verifies an email verification token
 * @param token - The verification token
 * @returns Promise resolving to the verification result
 */
export async function verifyEmailToken(token: string): Promise<{ success: boolean; email?: string; error?: string }> {
  try {
    // Validate token
    if (!token || typeof token !== 'string') {
      return { success: false, error: "Invalid verification token" };
    }
    
    // Verify the token
    const result = emailVerificationStore.verifyToken(token);
    
    return result;
  } catch (error) {
    console.error("Error verifying email token:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to verify email token" 
    };
  }
}

/**
 * Resends an email verification
 * @param email - The email address to verify
 * @returns Promise resolving to the email sending result
 */
export async function resendEmailVerification(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate email
    const validatedEmail = z.string().email().parse(email);
    
    // Remove any existing tokens for this email
    emailVerificationStore.removeTokenByEmail(validatedEmail);
    
    // Send new verification email
    return await sendEmailVerification(validatedEmail);
  } catch (error) {
    console.error("Error resending email verification:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to resend verification email" 
    };
  }
}

/**
 * Checks if an email is verified
 * @param email - The email address to check
 * @returns Boolean indicating if email is verified
 */
export function isEmailVerified(email: string): boolean {
  // In a real implementation, this would check a database
  // For now, we'll assume all emails that have gone through
  // the verification process are verified
  return true;
}