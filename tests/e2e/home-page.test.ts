// tests/e2e/home-page.test.ts
import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the main heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'EasyMinutes' })).toBeVisible();
  });

  test('should display the file upload area', async ({ page }) => {
    await expect(page.getByTestId('file-input')).toBeVisible();
  });

  test('should display the text area for meeting notes', async ({ page }) => {
    await expect(page.getByRole('textbox')).toBeVisible();
  });

  test('should enable generate button when text is entered', async ({ page }) => {
    const generateButton = page.getByRole('button', { name: 'Generate Minutes' });
    
    // Initially disabled
    await expect(generateButton).toBeDisabled();
    
    // Enter text
    await page.getByRole('textbox').fill('Test meeting notes');
    
    // Should be enabled now
    await expect(generateButton).toBeEnabled();
  });

  test('should show upgrade prompt after using free generations', async ({ page }) => {
    // Use all free generations
    for (let i = 0; i < 3; i++) {
      await page.getByRole('textbox').fill(`Test meeting notes ${i + 1}`);
      await page.getByRole('button', { name: 'Generate Minutes' }).click();
      
      // Wait for processing to complete
      await page.waitForSelector('[data-testid="minutes-display"]', { timeout: 10000 });
      
      // Go back to input mode
      if (i < 2) { // Don't click edit on the last iteration
        await page.getByRole('button', { name: 'Edit Input' }).click();
      }
    }
    
    // On the third generation, the upgrade prompt should appear
    await expect(page.getByText('You\'ve reached the limit of free generations')).toBeVisible();
  });
});

test.describe('File Upload', () => {
  test('should allow uploading a text file', async ({ page }) => {
    // Create a test file
    const fileContent = 'This is a test meeting file content';
    
    // Upload the file
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByText('Or select a file').click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-meeting.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(fileContent)
    });
    
    // Verify file is uploaded
    await expect(page.getByText('test-meeting.txt')).toBeVisible();
    
    // Verify content is added to text area
    await expect(page.getByRole('textbox')).toHaveValue(fileContent);
  });
});

test.describe('Audio Recording', () => {
  test('should display audio recorder component', async ({ page }) => {
    await page.goto('/');
    
    // Check if audio recorder is visible
    await expect(page.getByText('Audio Recording')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Record' })).toBeVisible();
  });
});