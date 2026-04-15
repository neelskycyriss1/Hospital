import { test, expect } from '../../fixtures/auth';

test.describe('Doctor Dashboard', () => {
  test('should display doctor dashboard', async ({ doctorPage: page }) => {
    await expect(page).toHaveURL(/\/doctor/);
  });

  test('should show sidebar with doctor navigation links', async ({ doctorPage: page }) => {
    const sidebar = page.locator('nav, aside, [class*="sidebar"]').first();
    await expect(sidebar).toBeVisible();

    const expectedLinks = ['Dashboard', 'Patient Queue', 'My Patients', 'In-Patient'];
    for (const linkText of expectedLinks) {
      const link = sidebar.locator('a, button').filter({ hasText: new RegExp(linkText, 'i') }).first();
      await expect(link).toBeVisible({ timeout: 5000 });
    }
  });

  test('should navigate to patient queue', async ({ doctorPage: page }) => {
    await page.locator('a[href*="/doctor/queue"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/doctor\/queue/);
  });

  test('should navigate to my patients', async ({ doctorPage: page }) => {
    await page.locator('a[href*="/doctor/patients"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/doctor\/patients/);
  });

  test('should navigate to in-patient admissions', async ({ doctorPage: page }) => {
    await page.locator('a[href*="/admin/admissions"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/admissions/);
  });
});
