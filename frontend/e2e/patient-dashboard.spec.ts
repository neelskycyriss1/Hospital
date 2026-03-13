import { test, expect } from '@playwright/test';

test.describe('Patient Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(process.env.PATIENT_EMAIL || 'patient@hospital.com');
    await page.getByLabel(/password/i).fill(process.env.PATIENT_PASSWORD || 'patient123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page).toHaveURL(/\/patient/, { timeout: 10000 });
  });

  test('dashboard loads with quick links', async ({ page }) => {
    await page.goto('/patient');
    await expect(page.getByText(/book appointment|my appointments|dashboard/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('book appointment page loads', async ({ page }) => {
    await page.goto('/patient/book-appointment');
    await expect(page.getByText(/book|appointment|doctor|department/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('my appointments page loads', async ({ page }) => {
    await page.goto('/patient/appointments');
    await expect(page.getByText(/appointments|schedule|no appointments/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('lab reports page loads', async ({ page }) => {
    await page.goto('/patient/lab-reports');
    await expect(page.getByText(/lab|reports|results/i).first()).toBeVisible({ timeout: 10000 });
  });
});
