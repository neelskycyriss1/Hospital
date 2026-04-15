import { test as base, expect, Page } from '@playwright/test';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const AUTH_FILE = join(__dirname, '..', '.auth-tokens.json');

export const TEST_USERS = {
  admin: { email: 'admin@hospital.com', password: 'password123' },
  doctor: { email: 'dr.sharma@hospital.com', password: 'password123' },
  patientPhone: '9876500001',
  dummyOtp: '123456',
};

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; role: string; firstName: string; lastName: string };
}

function loadTokens(): { admin: AuthTokens; doctor: AuthTokens } {
  const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function injectAuth(page: Page, tokens: AuthTokens) {
  const storeValue = JSON.stringify({
    state: {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: tokens.user,
      isAuthenticated: true,
    },
    version: 0,
  });

  await page.addInitScript((val) => {
    window.localStorage.setItem('hospital-auth', val);
  }, storeValue);
}

type AuthFixtures = {
  adminPage: Page;
  doctorPage: Page;
  patientPage: Page;
};

export const test = base.extend<AuthFixtures>({
  adminPage: async ({ page }, use) => {
    const tokens = loadTokens();
    await injectAuth(page, tokens.admin);
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');
    await use(page);
  },

  doctorPage: async ({ page }, use) => {
    const tokens = loadTokens();
    await injectAuth(page, tokens.doctor);
    await page.goto('/doctor');
    await page.waitForLoadState('networkidle');
    await use(page);
  },

  patientPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('/verify-phone');
    await page.waitForLoadState('networkidle');

    const phoneInput = page.locator('input[type="tel"]').first();
    await phoneInput.fill(TEST_USERS.patientPhone);

    await page.locator('button:has-text("Continue")').first().click();
    await page.waitForTimeout(2000);

    const otpBoxes = page.locator('input[inputmode="numeric"]');
    await otpBoxes.first().waitFor({ state: 'visible', timeout: 10000 });

    const digits = TEST_USERS.dummyOtp.split('');
    for (let i = 0; i < digits.length; i++) {
      await otpBoxes.nth(i).fill(digits[i]);
    }

    await page.locator('button:has-text("Verify")').first().click();
    await page.waitForTimeout(3000);

    const isRegistration = await page.locator('#firstName').isVisible().catch(() => false);
    if (isRegistration) {
      await page.locator('#firstName').fill('Test');
      await page.locator('#lastName').fill('Patient');
      await page.locator('#email').fill(`testpatient_${Date.now()}@test.com`);
      await page.locator('#dateOfBirth').fill('1990-01-15');
      const genderSelect = page.locator('select#gender, #gender');
      if (await genderSelect.isVisible()) await genderSelect.selectOption('MALE');
      const addressInput = page.locator('#address');
      if (await addressInput.isVisible()) await addressInput.fill('123 Test Street');
      await page.locator('button[type="submit"]').click();
      await page.waitForTimeout(3000);
    }

    await page.waitForURL(/\/patient/, { timeout: 15000 }).catch(() => {});
    await use(page);
    await context.close();
  },
});

export { expect };
