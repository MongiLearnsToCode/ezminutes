// src/app/api/webhooks/lemonsqueezy/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { validateEnvironment } from "@/lib/envValidator";

// Validate environment variables at startup
if (typeof window === 'undefined') {
  // Only run on server-side
  validateEnvironment();
}

// Define schema for Lemon Squeezy webhook payload
const webhookPayloadSchema = z.object({
  meta: z.object({
    event_name: z.string(),
    webhook_id: z.string(),
    custom_data: z.record(z.string(), z.any()).optional(),
  }),
  data: z.object({
    id: z.string(),
    attributes: z.object({
      order_id: z.number().optional(),
      customer_id: z.number().optional(),
      status: z.string().optional(),
      user_email: z.string().email().optional(),
      first_name: z.string().optional(),
      last_name: z.string().optional(),
      // Add other relevant fields as needed
    }),
  }),
});

// Secret key for verifying webhook signatures
// In production, this should be stored in environment variables
const SIGNING_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "";

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature
    const signature = request.headers.get("x-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook signature" },
        { status: 400 }
      );
    }

    // Get raw body for signature verification
    const rawBody = await request.text();
    
    // Verify signature
    const expectedSignature = crypto
      .createHmac("sha256", SIGNING_SECRET)
      .update(rawBody)
      .digest("hex");

    if (signature !== expectedSignature) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    // Parse and validate payload
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    // Validate payload with Zod
    const validatedPayload = webhookPayloadSchema.parse(payload);

    // Process webhook based on event type
    const eventName = validatedPayload.meta.event_name;
    
    switch (eventName) {
      case "order_created":
        await handleOrderCreated(validatedPayload);
        break;
      case "order_updated":
        await handleOrderUpdated(validatedPayload);
        break;
      case "subscription_created":
        await handleSubscriptionCreated(validatedPayload);
        break;
      case "subscription_updated":
        await handleSubscriptionUpdated(validatedPayload);
        break;
      case "subscription_cancelled":
        await handleSubscriptionCancelled(validatedPayload);
        break;
      default:
        console.log(`Unhandled webhook event: ${eventName}`);
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error processing Lemon Squeezy webhook:", error);
    
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    
    // Return a generic error response for other errors
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
}

// Handle order created event
async function handleOrderCreated(payload: any) {
  console.log("Processing order created event:", payload);
  
  // In a real implementation, you would:
  // 1. Update user's account status to Pro
  // 2. Send welcome email
  // 3. Log the event in your database
  // 4. Trigger any other business logic
  
  const orderId = payload.data.id;
  const customerEmail = payload.data.attributes.user_email;
  const customerName = `${payload.data.attributes.first_name || ''} ${payload.data.attributes.last_name || ''}`.trim();
  
  console.log(`Order ${orderId} created for ${customerEmail}`);
  
  // Example: Update user account
  // await updateUserAccount(customerEmail, 'pro');
  
  // Example: Send welcome email
  // await sendWelcomeEmail(customerEmail, customerName);
}

// Handle order updated event
async function handleOrderUpdated(payload: any) {
  console.log("Processing order updated event:", payload);
  
  // In a real implementation, you would:
  // 1. Update order status in your database
  // 2. Handle refunded orders
  // 3. Update user permissions if needed
  
  const orderId = payload.data.id;
  const status = payload.data.attributes.status;
  
  console.log(`Order ${orderId} updated with status: ${status}`);
}

// Handle subscription created event
async function handleSubscriptionCreated(payload: any) {
  console.log("Processing subscription created event:", payload);
  
  // In a real implementation, you would:
  // 1. Create or update subscription record
  // 2. Update user's account status
  // 3. Send subscription confirmation
  
  const subscriptionId = payload.data.id;
  const customerEmail = payload.data.attributes.user_email;
  
  console.log(`Subscription ${subscriptionId} created for ${customerEmail}`);
}

// Handle subscription updated event
async function handleSubscriptionUpdated(payload: any) {
  console.log("Processing subscription updated event:", payload);
  
  // In a real implementation, you would:
  // 1. Update subscription details
  // 2. Handle payment method changes
  // 3. Update billing information
  
  const subscriptionId = payload.data.id;
  const status = payload.data.attributes.status;
  
  console.log(`Subscription ${subscriptionId} updated with status: ${status}`);
}

// Handle subscription cancelled event
async function handleSubscriptionCancelled(payload: any) {
  console.log("Processing subscription cancelled event:", payload);
  
  // In a real implementation, you would:
  // 1. Mark subscription as cancelled
  // 2. Update user's account status
  // 3. Send cancellation confirmation
  // 4. Schedule account downgrade
  
  const subscriptionId = payload.data.id;
  const customerEmail = payload.data.attributes.user_email;
  
  console.log(`Subscription ${subscriptionId} cancelled for ${customerEmail}`);
  
  // Example: Downgrade user account after grace period
  // await scheduleAccountDowngrade(customerEmail);
}