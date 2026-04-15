import { test, expect } from '../../fixtures/auth';

test.describe('Admission Management (Admin)', () => {
  test('should display in-patient admissions page', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/admissions/);
  });

  test('should show In-Patient Management heading', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=In-Patient Management')).toBeVisible({ timeout: 10000 });
  });

  test('should show admission tabs', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await expect(page.locator('text=In-Patient Management')).toBeVisible({ timeout: 10000 });
    const hasCurrently = await page.locator('text=Currently Admitted').isVisible().catch(() => false);
    const hasAll = await page.locator('text=All Admissions').isVisible().catch(() => false);
    expect(hasCurrently || hasAll).toBeTruthy();
  });

  test('should show Ward Management link', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Ward Management').first()).toBeVisible({ timeout: 10000 });
  });
});
