import { test, expect } from '../../fixtures/auth';

test.describe('Ward Management', () => {
  test('should display ward management page with seeded wards', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/wards/);
    await expect(page.locator('text=Ward & Bed Management')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Total Wards')).toBeVisible({ timeout: 10000 });
  });

  test('should show Add Ward button', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('button:has-text("Add Ward")')).toBeVisible({ timeout: 10000 });
  });

  test('should open Add Ward modal and create a ward', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');

    await page.locator('button:has-text("Add Ward")').click();
    await page.waitForTimeout(1000);

    await expect(page.getByRole('heading', { name: 'Create Ward' })).toBeVisible({ timeout: 5000 });

    await page.locator('input[placeholder="Ward Name"]').fill(`PW Ward ${Date.now()}`);

    const selectEl = page.locator('select').first();
    if (await selectEl.isVisible()) {
      await selectEl.selectOption({ index: 1 });
    }

    const floorInput = page.locator('input[type="number"]').first();
    if (await floorInput.isVisible()) {
      await floorInput.clear();
      await floorInput.fill('5');
    }

    const rateInput = page.locator('input[placeholder*="Daily Rate"]');
    if (await rateInput.isVisible()) {
      await rateInput.fill('1000');
    }

    await page.locator('button:has-text("Create Ward")').click();
    await page.waitForTimeout(2000);
  });

  test('should click on a ward to view rooms', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');

    await page.waitForTimeout(2000);
    const wardCard = page.locator('text=General Ward').first();
    await expect(wardCard).toBeVisible({ timeout: 10000 });
    await wardCard.click();
    await page.waitForTimeout(2000);

    const hasAddRoom = await page.locator('text=Add Room').first().isVisible().catch(() => false);
    const hasNoRooms = await page.locator('text=No rooms yet').first().isVisible().catch(() => false);
    const hasBackToWards = await page.locator('text=Back to Wards').first().isVisible().catch(() => false);
    expect(hasAddRoom || hasNoRooms || hasBackToWards).toBeTruthy();
  });
});
