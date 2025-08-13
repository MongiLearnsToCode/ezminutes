import { z } from 'zod';

const envSchema = z.object({
  // Google Gemini API
  GEMINI_API_KEY: z.string().min(1, "Google Gemini API key is required"),
  
  // Supabase Configuration
  NEXT_PUBLIC_SUPABASE_URL: z.string().url("Supabase URL must be a valid URL"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "Supabase anon key is required"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "Supabase service role key is required"),
  
  // Lemon Squeezy
  LEMONSQUEEZY_WEBHOOK_SECRET: z.string().min(1, "Lemon Squeezy webhook secret is required"),
  
  // Email Service
  RESEND_API_KEY: z.string().min(1, "Resend API key is required"),
  FROM_EMAIL: z.string().email("From email must be a valid email").optional(),
  
  // Application Settings
  NEXT_PUBLIC_APP_URL: z.string().url("App URL must be a valid URL").optional(),
  NEXT_PUBLIC_TRIAL_GENERATIONS_LIMIT: z.string().regex(/^\d+$/, "Trial generations limit must be a number").optional(),
  
  // Redis (for production)
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z.string().regex(/^\d+$/, "Redis port must be a number").optional(),
  REDIS_PASSWORD: z.string().optional(),
});

export function validateEnvironment() {
  // Skip validation during Vercel builds
  if (process.env.VERCEL) {
    console.log('⏭️ Skipping environment validation during Vercel build');
    return true;
  }
  
  try {
    envSchema.parse(process.env);
    console.log('✅ Environment variables validation passed');
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment variables validation failed:');
      error.issues.forEach(err => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
      // Don't exit during build, just warn
      if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️ Environment validation failed, but continuing...');
        return false;
      }
      process.exit(1);
    }
    return false;
  }
}
