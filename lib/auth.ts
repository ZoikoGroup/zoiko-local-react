// ─── AUTH HELPERS ─────────────────────────────────────────────────────────────
// Real auth: the backend issues a JWT access token on login/signup/password
// reset (`access_token` in the response body); the app stores it in
// localStorage under TOKEN_KEY and sends it as `Authorization: Bearer <token>`.
// The key matches zoiko-local-platform/frontend's lib/auth.ts.

// Actual token storage key.
const TOKEN_KEY = "zoiko_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null; // SSR-safe: no localStorage

  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  if (typeof window === "undefined") return;

  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
}
