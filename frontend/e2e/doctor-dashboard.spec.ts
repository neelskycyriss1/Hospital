import { test, expect } from '@playwright/test';

test.describe('Doctor Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(process.env.DOCTOR_EMAIL || 'doctor@hospital.com');
    await page.getByLabel(/password/i).fill(process.env.DOCTOR_PASSWORD || 'doctor123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page).toHaveURL(/\/(doctor|admin)/, { timeout: 10000 });
  });

  test('dashboard loads with nav', async ({ page }) => {
    await page.goto('/doctor');
    await expect(page.getByText(/my patients|patient queue|dashboard|appointments/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('patients list page loads', async ({ page }) => {
    await page.goto('/doctor/patients');
    await expect(page.getByText(/my patients|all patients|patients/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('queue page loads', async ({ page }) => {
    await page.goto('/doctor/queue');
    await expect(page.getByText(/queue|call next|waiting/i).first()).toBeVisible({ timeout: 10000 });
  });
});
