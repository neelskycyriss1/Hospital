import { test, expect } from '@playwright/test';

test.describe('Patient Card - 360 Profile', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(process.env.DOCTOR_EMAIL || 'doctor@hospital.com');
    await page.getByLabel(/password/i).fill(process.env.DOCTOR_PASSWORD || 'doctor123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page).toHaveURL(/\/(doctor|admin)/, { timeout: 10000 });
  });

  test('Patient Card tab is visible when viewing a patient profile', async ({ page }) => {
    await page.goto('/doctor/patients');
    await expect(page.getByText(/my patients|all patients/i).first()).toBeVisible({ timeout: 10000 });
    const firstPatientCard = page.locator('[class*="cursor-pointer"]').first();
    if (await firstPatientCard.count() > 0) {
      await firstPatientCard.click();
      await expect(page.getByRole('button', { name: /patient card/i })).toBeVisible({ timeout: 10000 });
    } else {
      test.skip();
    }
  });

  test('clicking Patient Card tab shows card UI', async ({ page }) => {
    await page.goto('/doctor/patients');
    const firstPatientLink = page.locator('a[href*="/doctor/patients/"]').first();
    if (await firstPatientLink.count() === 0) {
      test.skip();
      return;
    }
    await firstPatientLink.click();
    await page.getByRole('button', { name: /patient card/i }).click();
    await expect(page.getByText(/patient info|invoice|basic details/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('Save button is visible when Patient Card tab is open', async ({ page }) => {
    await page.goto('/doctor/patients');
    const firstPatientCard = page.locator('[class*="cursor-pointer"]').first();
    if (await firstPatientCard.count() === 0) {
      test.skip();
      return;
    }
    await firstPatientCard.click();
    await page.getByRole('button', { name: /patient card/i }).click();
    await expect(page.getByRole('button', { name: /save/i })).toBeVisible({ timeout: 10000 });
  });
});
