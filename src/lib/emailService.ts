// src/lib/emailService.ts
import { Resend } from 'resend';
import { validateEnvironment } from '@/lib/envValidator';

// Validate environment variables at startup
if (typeof window === 'undefined') {
  // Only run on server-side
  validateEnvironment();
}

// Initialize Resend client
const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

/**
 * Checks if the email service is properly configured
 * @returns Boolean indicating if email service is ready
 */
export function isEmailServiceConfigured(): boolean {
  return !!resend && !!process.env.RESEND_API_KEY;
}

/**
 * Gets the email service status for debugging
 * @returns Object with configuration status
 */
export function getEmailServiceStatus(): { configured: boolean; hasApiKey: boolean; hasFromEmail: boolean } {
  return {
    configured: !!resend,
    hasApiKey: !!process.env.RESEND_API_KEY,
    hasFromEmail: !!process.env.FROM_EMAIL
  };
}

// Email templates
export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

// Transactional email types
export type EmailType = 
  | 'welcome'
  | 'upgrade'
  | 'minutes_generated'
  | 'account_created'
  | 'password_reset'
  | 'email_verification';

/**
 * Sends a transactional email
 * @param to - Recipient email address
 * @param type - Type of email to send
 * @param data - Data to include in the email
 * @returns Promise resolving to the email sending result
 */
export async function sendTransactionalEmail(
  to: string,
  type: EmailType,
  data: Record<string, any> = {}
): Promise<{ success: boolean; error?: string }> {
  // Validate email address
  if (!to || !to.includes('@')) {
    console.error('[EMAIL SERVICE] Invalid recipient email address:', to);
    return { 
      success: false, 
      error: 'Invalid recipient email address' 
    };
  }

  // If no API key is configured, return error for production
  if (!resend) {
    const errorMsg = 'Email service not configured - missing RESEND_API_KEY';
    console.error('[EMAIL SERVICE]', errorMsg);
    
    // In development, we can log what would be sent for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log(`[EMAIL SERVICE] Would send ${type} email to ${to} with data:`, data);
    }
    
    return { 
      success: false, 
      error: errorMsg 
    };
  }

  try {
    const template = getEmailTemplate(type, data);
    
    const response = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    
    console.log(`Email sent successfully to ${to}`, response);
    return { success: true };
  } catch (error) {
    console.error(`Failed to send ${type} email to ${to}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Generates email template based on type and data
 * @param type - Type of email template
 * @param data - Data to include in the template
 * @returns Email template object
 */
function getEmailTemplate(type: EmailType, data: Record<string, any>): EmailTemplate {
  switch (type) {
    case 'welcome':
      return {
        subject: 'Welcome to EasyMinutes!',
        html: `
          <h1>Welcome to EasyMinutes!</h1>
          <p>Hi ${data.name || 'there'},</p>
          <p>Thank you for trying EasyMinutes. You can generate up to ${data.maxGenerations || 3} meeting minutes for free.</p>
          <p>Simply paste your meeting notes or upload a document, and we'll transform them into professional minutes in seconds.</p>
          <p><a href="${process.env.BASE_URL || 'http://localhost:3000'}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Get Started</a></p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Welcome to EasyMinutes!
        
Hi ${data.name || 'there'},

Thank you for trying EasyMinutes. You can generate up to ${data.maxGenerations || 3} meeting minutes for free.

Simply paste your meeting notes or upload a document, and we'll transform them into professional minutes in seconds.

Get started: ${process.env.BASE_URL || 'http://localhost:3000'}

Best regards,
The EasyMinutes Team`
      };
      
    case 'upgrade':
      return {
        subject: 'Upgrade to EasyMinutes Pro',
        html: `
          <h1>Upgrade to EasyMinutes Pro</h1>
          <p>Hi ${data.name || 'there'},</p>
          <p>You've used all your free generations. Upgrade to Pro for unlimited meeting minutes generation!</p>
          <p>With Pro, you get:</p>
          <ul>
            <li>Unlimited minutes generation</li>
            <li>Priority processing</li>
            <li>Advanced formatting options</li>
            <li>Export to PDF, Word, and other formats</li>
          </ul>
          <p><a href="${process.env.BASE_URL || 'http://localhost:3000'}/upgrade" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Upgrade Now</a></p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Upgrade to EasyMinutes Pro
        
Hi ${data.name || 'there'},

You've used all your free generations. Upgrade to Pro for unlimited meeting minutes generation!

With Pro, you get:
- Unlimited minutes generation
- Priority processing
- Advanced formatting options
- Export to PDF, Word, and other formats

Upgrade now: ${process.env.BASE_URL || 'http://localhost:3000'}/upgrade

Best regards,
The EasyMinutes Team`
      };
      
    case 'minutes_generated':
      return {
        subject: 'Your Meeting Minutes are Ready',
        html: `
          <h1>Your Meeting Minutes are Ready</h1>
          <p>Hi ${data.name || 'there'},</p>
          <p>Your meeting minutes titled "${data.title}" have been generated successfully.</p>
          <p><a href="${process.env.BASE_URL || 'http://localhost:3000'}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Minutes</a></p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Your Meeting Minutes are Ready
        
Hi ${data.name || 'there'},

Your meeting minutes titled "${data.title}" have been generated successfully.

View minutes: ${process.env.BASE_URL || 'http://localhost:3000'}

Best regards,
The EasyMinutes Team`
      };
      
    case 'account_created':
      return {
        subject: 'Welcome! Your EasyMinutes Account is Ready',
        html: `
          <h1>Welcome to EasyMinutes!</h1>
          <p>Hi ${data.name || 'there'},</p>
          <p>Your EasyMinutes account has been created successfully.</p>
          <p>You can now generate meeting minutes and access all your previous minutes from your account dashboard.</p>
          <p><a href="${process.env.BASE_URL || 'http://localhost:3000'}/dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a></p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Welcome to EasyMinutes!
        
Hi ${data.name || 'there'},

Your EasyMinutes account has been created successfully.

You can now generate meeting minutes and access all your previous minutes from your account dashboard.

Go to dashboard: ${process.env.BASE_URL || 'http://localhost:3000'}/dashboard

Best regards,
The EasyMinutes Team`
      };
      
    case 'password_reset':
      return {
        subject: 'Reset Your EasyMinutes Password',
        html: `
          <h1>Reset Your Password</h1>
          <p>Hi ${data.name || 'there'},</p>
          <p>You requested to reset your EasyMinutes password. Click the link below to set a new password:</p>
          <p><a href="${data.resetLink}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Reset Your Password
        
Hi ${data.name || 'there'},

You requested to reset your EasyMinutes password. Use the link below to set a new password:

${data.resetLink}

This link will expire in 1 hour.

If you didn't request this, please ignore this email.

Best regards,
The EasyMinutes Team`
      };
      
    case 'email_verification':
      return {
        subject: 'Verify Your EasyMinutes Email Address',
        html: `
          <h1>Verify Your Email Address</h1>
          <p>Hi there,</p>
          <p>Thank you for signing up for EasyMinutes. Please verify your email address by clicking the button below:</p>
          <p><a href="${data.verificationLink}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email Address</a></p>
          <p>Or copy and paste this link into your browser:</p>
          <p>${data.verificationLink}</p>
          <p>This link will expire in 24 hours.</p>
          <p>Best regards,<br>The EasyMinutes Team</p>
        `,
        text: `Verify Your Email Address
        
Hi there,

Thank you for signing up for EasyMinutes. Please verify your email address by clicking the link below:

${data.verificationLink}

This link will expire in 24 hours.

Best regards,
The EasyMinutes Team`
      };
      
    default:
      return {
        subject: 'EasyMinutes Notification',
        html: `<p>${JSON.stringify(data)}</p>`,
        text: JSON.stringify(data)
      };
  }
}

/**
 * Sends a welcome email to new users
 * @param email - User's email address
 * @param name - User's name
 * @param maxGenerations - Number of free generations
 * @returns Promise resolving to the email sending result
 */
export async function sendWelcomeEmail(
  email: string,
  name?: string,
  maxGenerations?: number
): Promise<{ success: boolean; error?: string }> {
  return sendTransactionalEmail(email, 'welcome', { name, maxGenerations });
}

/**
 * Sends an upgrade prompt email
 * @param email - User's email address
 * @param name - User's name
 * @returns Promise resolving to the email sending result
 */
export async function sendUpgradeEmail(
  email: string,
  name?: string
): Promise<{ success: boolean; error?: string }> {
  return sendTransactionalEmail(email, 'upgrade', { name });
}

/**
 * Sends a minutes generated notification
 * @param email - User's email address
 * @param name - User's name
 * @param title - Title of the generated minutes
 * @returns Promise resolving to the email sending result
 */
export async function sendMinutesGeneratedEmail(
  email: string,
  name?: string,
  title?: string
): Promise<{ success: boolean; error?: string }> {
  return sendTransactionalEmail(email, 'minutes_generated', { name, title });
}