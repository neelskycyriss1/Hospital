import { test, expect } from '../../fixtures/auth';

test.describe('Patient Dashboard', () => {
  test('should display patient dashboard after OTP login', async ({ patientPage: page }) => {
    await expect(page).toHaveURL(/\/patient/);
  });

  test('should show patient sidebar navigation', async ({ patientPage: page }) => {
    const sidebar = page.locator('nav, aside, [class*="sidebar"]').first();
    await expect(sidebar).toBeVisible();

    const expectedLinks = ['Dashboard', 'Book Appointment', 'My Appointments', 'Hospital Stays'];
    for (const linkText of expectedLinks) {
      const link = sidebar.locator('a, button').filter({ hasText: new RegExp(linkText, 'i') }).first();
      await expect(link).toBeVisible({ timeout: 5000 });
    }
  });

  test('should navigate to book appointment page', async ({ patientPage: page }) => {
    await page.locator('a[href*="/patient/book-appointment"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/patient\/book-appointment/);
  });

  test('should navigate to my appointments page', async ({ patientPage: page }) => {
    await page.locator('a[href*="/patient/appointments"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/patient\/appointments/);
  });

  test('should navigate to prescriptions page', async ({ patientPage: page }) => {
    await page.locator('a[href*="/patient/prescriptions"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/patient\/prescriptions/);
  });

  test('should navigate to lab reports page', async ({ patientPage: page }) => {
    await page.locator('a[href*="/patient/lab-reports"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/patient\/lab-reports/);
  });

  test('should navigate to payments page', async ({ patientPage: page }) => {
    await page.locator('a[href*="/patient/payments"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/patient\/payments/);
  });
});
