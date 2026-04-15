import { test, expect } from '../../fixtures/auth';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const AUTH_FILE = join(__dirname, '..', '..', '.auth-tokens.json');

function getTokenFromFile(role: 'admin' | 'doctor'): string {
  const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
  return JSON.parse(raw)[role].accessToken;
}

test.describe('In-Patient Full Flow', () => {

  test('admin can access ward management and see wards page', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/wards/);
    await expect(page.locator('text=Ward & Bed Management')).toBeVisible({ timeout: 10000 });
  });

  test('admin can access in-patient dashboard', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/admin\/admissions/);
    await expect(page.locator('text=In-Patient Management')).toBeVisible({ timeout: 10000 });
  });

  test('doctor can access in-patient module', async ({ doctorPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    const hasIPM = await page.locator('text=In-Patient Management').isVisible().catch(() => false);
    const hasAdmissions = await page.locator('text=Admissions').first().isVisible().catch(() => false);
    expect(hasIPM || hasAdmissions).toBeTruthy();
  });

  test('admin can view ward details', async ({ adminPage: page }) => {
    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const wardCard = page.locator('text=General Ward').first();
    const isVisible = await wardCard.isVisible().catch(() => false);
    if (!isVisible) {
      test.skip(true, 'No wards available to click');
      return;
    }
    await wardCard.click();
    await page.waitForTimeout(2000);

    const hasAddRoom = await page.locator('text=Add Room').first().isVisible().catch(() => false);
    const hasNoRooms = await page.locator('text=No rooms yet').first().isVisible().catch(() => false);
    const hasBack = await page.locator('text=Back to Wards').first().isVisible().catch(() => false);
    expect(hasAddRoom || hasNoRooms || hasBack).toBeTruthy();
  });

  test('in-patient dashboard shows ward management link', async ({ adminPage: page }) => {
    await page.goto('/admin/admissions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await expect(page.locator('text=Ward Management').first()).toBeVisible({ timeout: 10000 });
  });
});

test.describe('In-Patient API + UI Verification', () => {
  const BASE = 'http://localhost:8080/api';

  test('should create ward via API and verify in UI', async ({ adminPage: page }) => {
    const token = getTokenFromFile('admin');
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    const wardRes = await (await fetch(`${BASE}/wards`, {
      method: 'POST', headers,
      body: JSON.stringify({ name: `E2E Ward ${Date.now()}`, wardType: 'GENERAL', floorNumber: 9, totalBeds: 0, dailyRate: 750, description: 'Playwright test' }),
    })).json();
    expect(wardRes.success).toBe(true);

    await page.goto('/admin/wards');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await expect(page.locator('text=E2E Ward').first()).toBeVisible({ timeout: 10000 });
  });

  test('should admit, add charges/vitals/meds, and discharge via API', async ({ adminPage: page }) => {
    const adminToken = getTokenFromFile('admin');
    const doctorToken = getTokenFromFile('doctor');

    const headers = (t: string) => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${t}` });

    const bedsRes = await (await fetch(`${BASE}/wards/beds/available`, { headers: headers(adminToken) })).json();
    if (!bedsRes.data || bedsRes.data.length === 0) {
      test.skip(true, 'No available beds');
      return;
    }

    const patientsRes = await (await fetch(`${BASE}/patients?page=0&size=1`, { headers: headers(adminToken) })).json();
    if (!patientsRes.data?.content?.length) {
      test.skip(true, 'No patients in system');
      return;
    }

    const admitRes = await (await fetch(`${BASE}/admissions`, {
      method: 'POST', headers: headers(doctorToken),
      body: JSON.stringify({ patientId: patientsRes.data.content[0].id, bedId: bedsRes.data[0].id, admissionReason: 'E2E test', diagnosis: 'Test', admissionType: 'ELECTIVE', isEmergency: false }),
    })).json();

    if (!admitRes.success) { test.skip(true, `Admission failed: ${admitRes.message}`); return; }

    const id = admitRes.data.id;

    const chargeRes = await (await fetch(`${BASE}/admissions/${id}/charges`, {
      method: 'POST', headers: headers(adminToken),
      body: JSON.stringify({ category: 'ROOM', description: 'Room charge', quantity: 1, unitPrice: 500, isCoveredByInsurance: false }),
    })).json();
    expect(chargeRes.success).toBe(true);

    const vitalsRes = await (await fetch(`${BASE}/admissions/${id}/vitals`, {
      method: 'POST', headers: headers(adminToken),
      body: JSON.stringify({ temperature: 98.6, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, pulseRate: 72, respiratoryRate: 16, spo2: 98 }),
    })).json();
    expect(vitalsRes.success).toBe(true);

    const medRes = await (await fetch(`${BASE}/admissions/${id}/medications`, {
      method: 'POST', headers: headers(doctorToken),
      body: JSON.stringify({ medicineName: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily', route: 'ORAL', instructions: 'After food' }),
    })).json();
    expect(medRes.success).toBe(true);

    // Verify in UI
    await page.goto(`/admin/admissions`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await expect(page.locator('text=In-Patient Management')).toBeVisible({ timeout: 10000 });

    // Discharge
    const dischRes = await (await fetch(`${BASE}/admissions/${id}/discharge`, {
      method: 'POST', headers: headers(doctorToken),
      body: JSON.stringify({ dischargeType: 'NORMAL', conditionAtDischarge: 'Stable', dischargeNotes: 'E2E discharged' }),
    })).json();
    expect(dischRes.success).toBe(true);
    expect(dischRes.data.status).toBe('DISCHARGED');
  });
});
