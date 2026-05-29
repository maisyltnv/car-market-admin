export type UserSession = {
  access_token: string;
  refresh_token: string;
  name?: string;
  phone?: string;
  role?: string;
};

const STORAGE_KEY = "car_market_session";

export function saveSession(session: UserSession): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function getSession(): UserSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as UserSession;
    if (!s.access_token) return null;
    return s;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function isLoggedIn(): boolean {
  return getSession() !== null;
}

export function getAccessToken(): string | null {
  return getSession()?.access_token ?? null;
}

/** ກວດວ່າ JWT ໝົດອາຍຸ (buffer 2 ນາທີ) */
export function isAccessTokenExpired(token: string): boolean {
  try {
    const part = token.split(".")[1];
    if (!part) return true;
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as {
      exp?: number;
    };
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000 - 120_000;
  } catch {
    return true;
  }
}

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly code: "login_required" | "session_expired",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/** Refresh token ແລ້ວຄືນ access token ໃໝ່ */
export async function refreshSession(): Promise<string> {
  const session = getSession();
  if (!session?.refresh_token) {
    clearSession();
    throw new AuthError("ກະລຸນາ login ໃໝ່", "login_required");
  }

  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";
  const url = base === "/api" ? "/api/auth/refresh" : `${base.replace(/\/$/, "")}/auth/refresh`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
    cache: "no-store",
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* ignore */
  }

  if (!res.ok) {
    clearSession();
    throw new AuthError(
      "ເຊດຊັນໝົດອາຍຸ — ກະລຸນາ login ໃໝ່",
      "session_expired",
    );
  }

  const data = json.data as {
    tokens: { access_token: string; refresh_token: string };
  };
  saveSession({
    ...session,
    access_token: data.tokens.access_token,
    refresh_token: data.tokens.refresh_token,
  });
  return data.tokens.access_token;
}

/** ໃຊ້ token ທີ່ຍັງໃຊ້ໄດ້; refresh ອັດຕະໂນມັດຖ້າໃກ້ໝົດອາຍຸ */
export async function getValidAccessToken(): Promise<string> {
  const session = getSession();
  if (!session?.access_token) {
    throw new AuthError("ກະລຸນາ login ກ່ອນ", "login_required");
  }
  if (!isAccessTokenExpired(session.access_token)) {
    return session.access_token;
  }
  return refreshSession();
}
