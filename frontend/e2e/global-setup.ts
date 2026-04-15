import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const BASE_API = 'http://localhost:8080/api';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const AUTH_FILE = join(__dirname, '.auth-tokens.json');

const USERS = {
  admin: { email: 'admin@hospital.com', password: 'password123' },
  doctor: { email: 'dr.sharma@hospital.com', password: 'password123' },
};

async function loginViaApi(email: string, password: string) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login failed for ${email}: ${res.status}`);
  const json = await res.json();
  const d = json.data;
  return {
    accessToken: d.accessToken,
    refreshToken: d.refreshToken,
    user: { id: d.userId, email: d.email, role: d.role, firstName: d.firstName, lastName: d.lastName },
  };
}

export default async function globalSetup() {
  console.log('Global setup: logging in to get auth tokens...');

  const adminTokens = await loginViaApi(USERS.admin.email, USERS.admin.password);
  await new Promise(r => setTimeout(r, 500));
  const doctorTokens = await loginViaApi(USERS.doctor.email, USERS.doctor.password);

  const data = { admin: adminTokens, doctor: doctorTokens };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(data, null, 2));
  console.log('Global setup: auth tokens saved.');
}
