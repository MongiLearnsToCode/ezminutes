// tests/api/generate.test.ts
import { test, expect } from '@playwright/test';

test.describe('Generate API', () => {
  test('should return error for empty input', async ({ request }) => {
    const response = await request.post('/api/generate', {
      data: {
        meetingInput: ''
      }
    });
    
    expect(response.status()).toBe(400);
    
    const body = await response.json();
    expect(body.error).toContain('required');
  });

  test('should return error for short input', async ({ request }) => {
    const response = await request.post('/api/generate', {
      data: {
        meetingInput: 'Short'
      }
    });
    
    expect(response.status()).toBe(400);
    
    const body = await response.json();
    expect(body.error).toContain('too short');
  });

  test('should generate minutes for valid input', async ({ request }) => {
    const response = await request.post('/api/generate', {
      data: {
        meetingInput: `
          Team meeting, June 15th.
          
          John: I've completed 80% of the frontend implementation. The login feature is done, 
          and I'm working on the dashboard now. I should finish by Thursday.
          
          Sarah: The marketing materials are ready for review. I've sent them to Mike for feedback. 
          We need to get them approved before the launch.
          
          Mike: I've reviewed the materials and they look good. I suggest we schedule the launch 
          for next Friday as planned.
          
          Decision: Launch is scheduled for next Friday.
          
          Action items:
          - John: Finish frontend implementation by Thursday
          - Sarah: Get marketing materials approved by Wednesday
          - Mike: Schedule final review meeting for Tuesday
        `
      }
    });
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.minutes).toBeDefined();
    expect(body.minutes.title).toBeDefined();
    expect(body.minutes.attendees).toBeInstanceOf(Array);
    expect(body.minutes.actionItems).toBeInstanceOf(Array);
  });

  test('should have rate limiting', async ({ request }) => {
    // Make multiple requests quickly to test rate limiting
    const requests = [];
    for (let i = 0; i < 10; i++) {
      requests.push(request.post('/api/generate', {
        data: {
          meetingInput: `Test input ${i}`
        }
      }));
    }
    
    const responses = await Promise.all(requests);
    
    // At least some requests should be rate limited (429)
    const rateLimited = responses.filter(r => r.status() === 429);
    expect(rateLimited.length).toBeGreaterThan(0);
  });
});