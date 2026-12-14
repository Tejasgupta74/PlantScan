/**
 * PlantScan API Service
 * Centralized Vanilla JS fetch utilities for backend endpoints
 */

export async function getCurrentUser() {
  try {
    const res = await fetch('/api/user', { credentials: 'same-origin' });
    if (!res.ok) return { user: null };
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch user status:', err);
    return { user: null };
  }
}

export async function loginUser(email, password) {
  const res = await fetch('/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function signupUser(name, email, password, confirmPassword) {
  const res = await fetch('/signup', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, confirmPassword }),
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function logoutUser() {
  return await fetch('/logout', { credentials: 'same-origin' });
}

export async function forgotPassword(email) {
  const res = await fetch('/forgot', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function resetPassword(email, otp, password, confirmPassword) {
  const res = await fetch('/reset', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, password, confirmPassword }),
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function analyzeImage(formData) {
  const res = await fetch('/analyze', {
    method: 'POST',
    credentials: 'same-origin',
    body: formData,
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function downloadReport(result, image, language = 'en') {
  const res = await fetch('/download', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ result, image, language }),
  });
  return res;
}
