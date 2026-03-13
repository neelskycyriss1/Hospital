import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(process.env.ADMIN_EMAIL || 'admin@hospital.com');
    await page.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD || 'admin123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });
  });

  test('dashboard loads with nav', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByText(/departments|patients|analytics|dashboard|settings/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('departments page loads', async ({ page }) => {
    await page.goto('/admin/departments');
    await expect(page.getByText(/department|departments/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('patients page loads', async ({ page }) => {
    await page.goto('/admin/patients');
    await expect(page.getByText(/patients|search/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('settings page loads', async ({ page }) => {
    await page.goto('/admin/settings');
    await expect(page.getByText(/settings|configuration/i).first()).toBeVisible({ timeout: 10000 });
  });
});
