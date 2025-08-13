// src/lib/rateLimiter.ts
import { NextRequest, NextFetchEvent } from "next/server";

// In-memory store for rate limiting
// Note: In production, you should use Redis or another external store
class InMemoryStore {
  private hits: Map<string, { count: number; resetTime: number }> = new Map();

  increment(key: string, windowMs: number): { totalHits: number; resetTime: number } {
    const now = Date.now();
    const windowResetTime = now + windowMs;
    
    const current = this.hits.get(key);
    
    if (!current || current.resetTime <= now) {
      // First hit or window has expired
      this.hits.set(key, {
        count: 1,
        resetTime: windowResetTime
      });
      return { totalHits: 1, resetTime: windowResetTime };
    }
    
    // Increment existing count
    const newCount = current.count + 1;
    this.hits.set(key, {
      count: newCount,
      resetTime: current.resetTime
    });
    
    return { totalHits: newCount, resetTime: current.resetTime };
  }
  
  resetKey(key: string) {
    this.hits.delete(key);
  }
}

const store = new InMemoryStore();

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  standardHeaders?: boolean;
  legacyHeaders?: boolean;
}

export function rateLimit(options: RateLimitOptions) {
  const {
    windowMs = 60000, // 1 minute
    max = 5, // limit each IP to 5 requests per windowMs
    message = "Too many requests, please try again later.",
    standardHeaders = true,
    legacyHeaders = true
  } = options;

  return async function (request: NextRequest, event: NextFetchEvent) {
    // Get IP address
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    
    // Create a unique key for this IP
    const key = `rate-limit:${ip}`;
    
    // Increment the hit count
    const { totalHits, resetTime } = store.increment(key, windowMs);
    
    // Calculate remaining requests
    const remaining = Math.max(0, max - totalHits);
    
    // Check if rate limit is exceeded
    if (totalHits > max) {
      const retryAfter = Math.ceil((resetTime - Date.now()) / 1000);
      
      // Prepare headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-RateLimit-Limit': max.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': new Date(resetTime).toISOString()
      };
      
      if (legacyHeaders) {
        headers['X-RateLimit-Reset'] = Math.ceil(resetTime / 1000).toString();
      }
      
      if (standardHeaders) {
        headers['Retry-After'] = retryAfter.toString();
      }
      
      return new Response(
        JSON.stringify({ error: message }),
        {
          status: 429,
          headers
        }
      );
    }
    
    // Add rate limit headers to the response
    const response = new Response(null, { status: 200 });
    
    if (standardHeaders) {
      response.headers.set('X-RateLimit-Limit', max.toString());
      response.headers.set('X-RateLimit-Remaining', remaining.toString());
      response.headers.set('X-RateLimit-Reset', new Date(resetTime).toISOString());
    }
    
    if (legacyHeaders) {
      response.headers.set('X-RateLimit-Reset', Math.ceil(resetTime / 1000).toString());
    }
    
    return response;
  };
}