import { test, expect } from '@playwright/test';

const ADMIN = { email: 'admin@hospital.com', password: 'password123' };
const DOCTOR = { email: 'dr.sharma@hospital.com', password: 'password123' };

test.describe('Staff Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
  });

  test('should display login form with correct elements', async ({ page }) => {
    await expect(page.locator('text=Staff Login')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    await expect(page.locator('text=Forgot password?')).toBeVisible();
  });

  test('should login as Admin and redirect to admin dashboard', async ({ page }) => {
    await page.locator('#email').fill(ADMIN.email);
    await page.locator('#password').fill(ADMIN.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/admin/, { timeout: 15000 });
    await expect(page).toHaveURL(/\/admin/);
  });

  test('should login as Doctor and redirect to doctor dashboard', async ({ page }) => {
    await page.locator('#email').fill(DOCTOR.email);
    await page.locator('#password').fill(DOCTOR.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/doctor/, { timeout: 15000 });
    await expect(page).toHaveURL(/\/doctor/);
  });

  test('should persist auth in localStorage after login', async ({ page }) => {
    await page.locator('#email').fill(ADMIN.email);
    await page.locator('#password').fill(ADMIN.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/admin/, { timeout: 15000 });

    const authData = await page.evaluate(() => localStorage.getItem('hospital-auth'));
    expect(authData).toBeTruthy();
    const parsed = JSON.parse(authData!);
    expect(parsed.state.isAuthenticated).toBe(true);
    expect(parsed.state.user.role).toBe('ADMIN');
  });
});

test.describe('Patient Phone Verification', () => {
  test('should display phone verification page', async ({ page }) => {
    await page.goto('/verify-phone');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('input[type="tel"]').first()).toBeVisible();
    await expect(page.locator('button:has-text("Continue")')).toBeVisible();
  });

  test('should send OTP and show verification form', async ({ page }) => {
    await page.goto('/verify-phone');
    await page.waitForLoadState('networkidle');

    await page.locator('input[type="tel"]').first().fill('9876500099');
    await page.locator('button:has-text("Continue")').first().click();

    await expect(page.getByRole('heading', { name: 'Enter OTP' })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('input[inputmode="numeric"]').first()).toBeVisible();
    await expect(page.getByText('Demo Mode:', { exact: true })).toBeVisible();
  });
});
