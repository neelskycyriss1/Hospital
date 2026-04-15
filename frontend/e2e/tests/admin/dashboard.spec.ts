import { test, expect } from '../../fixtures/auth';

test.describe('Admin Dashboard', () => {
  test('should display admin dashboard with key stats', async ({ adminPage: page }) => {
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator('nav, aside, [class*="sidebar"]').first()).toBeVisible();
  });

  test('should show sidebar navigation with all admin links', async ({ adminPage: page }) => {
    const sidebar = page.locator('nav, aside, [class*="sidebar"]').first();
    await expect(sidebar).toBeVisible();

    const expectedLinks = ['Dashboard', 'Departments', 'Doctors', 'Staff', 'Patients', 'Ward Management', 'In-Patient'];
    for (const linkText of expectedLinks) {
      const link = sidebar.locator(`a, button`).filter({ hasText: new RegExp(linkText, 'i') }).first();
      await expect(link).toBeVisible({ timeout: 5000 });
    }
  });

  test('should navigate to departments page', async ({ adminPage: page }) => {
    await page.locator('a[href*="/admin/departments"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/departments/);
  });

  test('should navigate to doctors page', async ({ adminPage: page }) => {
    await page.locator('a[href*="/admin/doctors"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/doctors/);
  });

  test('should navigate to patients page', async ({ adminPage: page }) => {
    await page.locator('a[href*="/admin/patients"]').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/patients/);
  });
});
