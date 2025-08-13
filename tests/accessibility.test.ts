// tests/accessibility.test.ts
import { test, expect } from '@playwright/test';

test.describe('Accessibility', () => {
  test('should have proper heading structure', async ({ page }) => {
    await page.goto('/');
    
    // Check for main heading
    const mainHeading = page.getByRole('heading', { name: 'EasyMinutes', level: 1 });
    await expect(mainHeading).toBeVisible();
    
    // Check for section headings
    const sectionHeadings = page.getByRole('heading', { level: 2 });
    const count = await sectionHeadings.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should have accessible form elements', async ({ page }) => {
    await page.goto('/');
    
    // Textarea should have a label
    const textarea = page.getByRole('textbox');
    await expect(textarea).toBeVisible();
    
    // Generate button should be accessible
    const generateButton = page.getByRole('button', { name: 'Generate Minutes' });
    await expect(generateButton).toBeVisible();
    await expect(generateButton).toBeEnabled();
  });

  test('should be navigable by keyboard', async ({ page }) => {
    await page.goto('/');
    
    // Focus should be manageable
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Or select a file' })).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByRole('textbox')).toBeFocused();
  });
});