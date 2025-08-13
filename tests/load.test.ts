// tests/load.test.ts
import { test, expect } from '@playwright/test';

test.describe('Load Testing', () => {
  test('should handle concurrent requests within 10 seconds', async ({ request }) => {
    // Create multiple concurrent requests
    const startTime = Date.now();
    
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(request.post('/api/generate', {
        data: {
          meetingInput: `
            Test meeting ${i}
            
            Attendee: Person ${i}
            
            Discussion:
            - Topic ${i}A
            - Topic ${i}B
            
            Action items:
            - Person ${i}: Task ${i}A
            - Person ${i}: Task ${i}B
          `
        }
      }));
    }
    
    const responses = await Promise.all(promises);
    const endTime = Date.now();
    
    // All requests should complete successfully
    for (const response of responses) {
      expect(response.status()).toBe(200);
    }
    
    // Total time should be less than 10 seconds (our guarantee)
    const totalTime = endTime - startTime;
    expect(totalTime).toBeLessThan(10000);
    
    console.log(`Processed ${promises.length} requests in ${totalTime}ms`);
  });

  test('should maintain response time under 10 seconds for single requests', async ({ request }) => {
    const startTime = Date.now();
    
    const response = await request.post('/api/generate', {
      data: {
        meetingInput: `
          Large meeting input to test processing time
          
          Attendees:
          - John Doe
          - Jane Smith
          - Mike Johnson
          - Sarah Williams
          - Tom Brown
          - Lisa Davis
          
          Agenda:
          1. Project status update
          2. Resource allocation
          3. Timeline review
          4. Risk assessment
          5. Next steps
          
          Discussion:
          John reported that the frontend implementation is 80% complete. The login feature is done, 
          and he's working on the dashboard now. He should finish by Thursday.
          
          Jane mentioned that the backend API is fully functional and has been deployed to staging. 
          All endpoints are working as expected.
          
          Mike raised concerns about the database performance under load. He suggested implementing 
          caching for frequently accessed data.
          
          Sarah shared that the marketing materials are ready for review. She's sent them to Mike 
          for feedback. They need to be approved before the launch.
          
          Tom discussed the security audit results. No major vulnerabilities were found, but 
          there are some minor issues that should be addressed.
          
          Lisa talked about the user testing feedback. Most users found the interface intuitive, 
          but there were some suggestions for improvement.
          
          Decisions:
          - Launch is scheduled for next Friday
          - Mike will implement caching for database queries
          - Tom will address the minor security issues
          - Sarah will incorporate feedback into marketing materials
          
          Action items:
          - John: Finish frontend implementation by Thursday
          - Jane: Deploy backend to production by Wednesday
          - Mike: Implement caching by Friday
          - Sarah: Get marketing materials approved by Wednesday
          - Tom: Address security issues by Tuesday
          - Lisa: Update user interface based on feedback by Thursday
          
          Next steps:
          - Schedule final review meeting for Tuesday
          - Conduct load testing before launch
          - Prepare launch announcement
        `
      }
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    expect(response.status()).toBe(200);
    expect(responseTime).toBeLessThan(10000); // 10 seconds guarantee
    
    console.log(`Single request processed in ${responseTime}ms`);
  });
});