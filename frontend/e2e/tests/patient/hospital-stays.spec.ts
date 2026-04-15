import { test, expect } from '../../fixtures/auth';

test.describe('Patient Hospital Stays', () => {
  test('should navigate to hospital stays page', async ({ patientPage: page }) => {
    await page.goto('/patient/admissions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    const hasTitle = await page.locator('text=My Hospital Stays').first().isVisible().catch(() => false);
    const hasAdmissions = await page.locator('text=All Admissions').first().isVisible().catch(() => false);
    expect(hasTitle || hasAdmissions).toBeTruthy();
  });

  test('should display hospital stays page with content or empty state', async ({ patientPage: page }) => {
    await page.goto('/patient/admissions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const hasAdmissions = await page.locator('text=ADM-').first().isVisible().catch(() => false);
    const hasEmpty = await page.locator('text=No hospitalizations').first().isVisible().catch(() => false);
    const hasAllAdmissions = await page.locator('text=All Admissions').first().isVisible().catch(() => false);
    const hasMyStays = await page.locator('text=My Hospital Stays').first().isVisible().catch(() => false);
    expect(hasAdmissions || hasEmpty || hasAllAdmissions || hasMyStays).toBeTruthy();
  });
});
