// ─── API CLIENT ─────────────────────────────────────────────────────────────
// Real fetch() calls against the Zoiko Local backend (zoiko-local-platform).
// Base URL of the backend API origin; no trailing slash. See .env.example.
// NEXT_PUBLIC_API_URL is baked in at build time; the production fallback
// keeps a missing build env from shipping localhost to visitors.
const DEFAULT_API_ORIGIN =
  process.env.NODE_ENV === "production" ? "https://api.zoikolocal.com" : "http://localhost:8010";
const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_ORIGIN).replace(/\/+$/, "");

// ─── TYPES ───────────────────────────────────────────────────────────────────

export type Subscription = {
  plan_code: string;
  billing_period: "monthly" | "annual";
  trial_ends_at: string | null;
  status: "active" | "trialing" | "canceled" | "past_due";
};

export type PublicStatus = {
  overall: string;
  components: { name: string; status: string }[];
};

// ─── ERROR ───────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// ─── ENDPOINTS ───────────────────────────────────────────────────────────────

// GET /billing/subscription — current account's subscription (auth required).
// `token` is the JWT access token stored under "zoiko_token" (see lib/auth.ts).
export async function getSubscription(token: string): Promise<Subscription> {
  const res = await fetch(`${BASE_URL}/billing/subscription`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new ApiError("Failed to fetch subscription", res.status);
  return res.json();
}

// GET /ops/status — public service status (no auth).
export async function getPublicStatus(): Promise<PublicStatus> {
  const res = await fetch(`${BASE_URL}/ops/status`);
  if (!res.ok) throw new ApiError("Failed to fetch status", res.status);
  return res.json();
}
