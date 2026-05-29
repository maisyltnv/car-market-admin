import { AuthError, getValidAccessToken, refreshSession } from "@/lib/auth";

/** ໃຊ້ /api = proxy ຜ່ານ Next.js → http://localhost:8080/v1 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

function apiUrl(path: string) {
  const base = API_BASE_URL.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  if (base === "/api") return `${base}${p}`;
  if (base.endsWith("/v1")) return `${base}${p}`;
  return `${base}/v1${p}`;
}

async function apiFetch(path: string, init?: RequestInit, token?: string | null) {
  const url = apiUrl(path);
  const headers = new Headers(init?.headers);
  if (token) headers.set("authorization", `Bearer ${token}`);
  try {
    const res = await fetch(url, { ...init, headers, cache: "no-store" });
    return res;
  } catch {
    throw new Error(
      "ຕໍ່ API ບໍ່ໄດ້ — ກວດວ່າ Go API ຮັນຢູ່ port 8080 (cd car-market-api/api && go run ./cmd/api)",
    );
  }
}

async function parseJson(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    if (res.status === 404) {
      throw new Error(
        "API ບໍ່ມີ endpoint ນີ້ (404) — ປິດ process ເກົ່າຢູ່ port 8080 ແລ້ວຮັນ car-market-api ໃໝ່",
      );
    }
    throw new Error(`API ຕອບບໍ່ຖືກຮູບແບບ (${res.status})`);
  }
}

export type Car = {
  id: string;
  brand: string;
  model: string;
  year: number;
  body_type?: string;
  transmission?: string;
  fuel_type?: string;
  mileage_km: number;
  price_usd: number;
  price_lak: number;
  location?: string;
  seller_type?: string;
  condition_grade?: string;
  certified?: boolean;
  is_recommended?: boolean;
  is_popular?: boolean;
  is_ev?: boolean;
  image_url?: string;
  color_lo?: string;
  color_en?: string;
  description_lo?: string;
  description_en?: string;
  status?: string;
  seller_name?: string;
  seller_phone?: string;
  images?: string[];
};

export type Shop = {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  province?: string;
  status?: string;
  verified?: boolean;
  cars?: Car[];
};

export type AdminDashboard = {
  pending_shops: number;
  pending_cars: number;
  new_inquiries: number;
  published_cars: number;
};

export type Inquiry = {
  id: string;
  car_id: string;
  brand?: string;
  model?: string;
  name: string;
  phone: string;
  message?: string;
  status: string;
  created_at?: string;
};

export async function fetchMyCars(): Promise<Car[]> {
  const token = await getValidAccessToken();
  let res = await apiFetch("/me/cars", {}, token);
  if (res.status === 401) {
    const t = await refreshSession();
    res = await apiFetch("/me/cars", {}, t);
  }
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed to load your cars"));
  return json.data as Car[];
}

export async function fetchCarById(id: string): Promise<Car> {
  const res = await apiFetch(`/cars/${encodeURIComponent(id)}`);
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Car not found"));
  return json.data as Car;
}

export async function fetchCars(params?: {
  brand?: string;
  max_price_usd?: number;
  include_demo?: boolean;
}): Promise<Car[]> {
  const q = new URLSearchParams();
  if (params?.brand) q.set("brand", params.brand);
  if (params?.max_price_usd) q.set("max_price_usd", String(params.max_price_usd));
  if (params?.include_demo) q.set("include_demo", "1");
  const res = await apiFetch(`/cars?${q}`);
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed to load cars"));
  return json.data as Car[];
}

export async function financeCalc(body: {
  price_usd: number;
  down_payment_usd: number;
  annual_rate_percent: number;
  months: number;
  processing_fee_usd?: number;
}) {
  const res = await apiFetch("/finance/calc", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Calc failed"));
  return json.data;
}

export async function financePresets() {
  const res = await apiFetch("/finance/presets");
  const json = await parseJson(res);
  return json.data as Array<{
    id: string;
    name: string;
    annual_rate_percent: number;
    default_months: number;
    processing_fee_usd: number;
  }>;
}

export type AuthTokens = { access_token: string; refresh_token: string };

export type AuthResult = {
  user: { id?: string; name?: string; phone?: string; role?: string };
  tokens: AuthTokens;
};

export async function apiRegister(input: {
  name: string;
  phone: string;
  password: string;
}): Promise<AuthResult> {
  const res = await apiFetch("/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Register failed"));
  return json.data as AuthResult;
}

export async function apiLogin(input: {
  phone: string;
  password: string;
}): Promise<AuthResult> {
  const res = await apiFetch("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Login failed"));
  return json.data as AuthResult;
}

export type CreateCarInput = {
  brand: string;
  model: string;
  year: number;
  price_usd: number;
  mileage_km?: number;
  transmission?: string;
  fuel_type?: string;
  body_type?: string;
  location?: string;
  color_lo?: string;
  color_en?: string;
  description_lo?: string;
  description_en?: string;
  image_url?: string;
  image_urls?: string[];
  seller_type?: string;
};

export async function createCar(input: CreateCarInput): Promise<Car> {
  const body = JSON.stringify({
    ...input,
    seller_type: input.seller_type ?? "private",
  });

  async function postWithToken(token: string) {
    return apiFetch(
      "/cars",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      },
      token,
    );
  }

  let token = await getValidAccessToken();
  let res = await postWithToken(token);

  if (res.status === 401) {
    token = await refreshSession();
    res = await postWithToken(token);
  }

  const json = await parseJson(res);
  if (!res.ok) {
    const detail = String(json?.detail ?? "");
    if (res.status === 401) {
      throw new AuthError(
        "ເຊດຊັນໝົດອາຍຸ — ກະລຸນາ login ໃໝ່ (ບໍ່ແມ່ນລິ້ງຮູບຜິດ)",
        "session_expired",
      );
    }
    throw new Error(detail || "ລົງຂາຍລົດບໍ່ສຳເລັດ");
  }
  return json.data as Car;
}

export async function submitInquiry(
  carId: string,
  input: { name: string; phone: string; message?: string },
  token?: string | null,
): Promise<void> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await apiFetch(`/cars/${encodeURIComponent(carId)}/inquiries`, {
    method: "POST",
    headers,
    body: JSON.stringify(input),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "ສົ່ງຄຳຖາມບໍ່ສຳເລັດ"));
}

export async function fetchFavorites(): Promise<Car[]> {
  const token = await getValidAccessToken();
  let res = await apiFetch("/me/favorites", {}, token);
  if (res.status === 401) {
    const t = await refreshSession();
    res = await apiFetch("/me/favorites", {}, t);
  }
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed to load favorites"));
  const data = json.data;
  return Array.isArray(data) ? (data as Car[]) : [];
}

export async function addFavorite(carId: string): Promise<void> {
  const token = await getValidAccessToken();
  let res = await apiFetch(`/me/favorites/${encodeURIComponent(carId)}`, { method: "POST" }, token);
  if (res.status === 401) {
    const t = await refreshSession();
    res = await apiFetch(`/me/favorites/${encodeURIComponent(carId)}`, { method: "POST" }, t);
  }
  if (!res.ok) {
    const json = await parseJson(res);
    throw new Error(String(json?.detail ?? "Could not save favorite"));
  }
}

export async function removeFavorite(carId: string): Promise<void> {
  const token = await getValidAccessToken();
  let res = await apiFetch(`/me/favorites/${encodeURIComponent(carId)}`, { method: "DELETE" }, token);
  if (res.status === 401) {
    const t = await refreshSession();
    res = await apiFetch(`/me/favorites/${encodeURIComponent(carId)}`, { method: "DELETE" }, t);
  }
  if (!res.ok && res.status !== 204) {
    const json = await parseJson(res);
    throw new Error(String(json?.detail ?? "Could not remove favorite"));
  }
}

export async function uploadImage(file: File): Promise<string> {
  const token = await getValidAccessToken();
  const fd = new FormData();
  fd.append("file", file);
  const url = apiUrl("/uploads");
  const headers = new Headers();
  if (token) headers.set("authorization", `Bearer ${token}`);
  let res = await fetch(url, { method: "POST", headers, body: fd, cache: "no-store" });
  if (res.status === 401) {
    const t = await refreshSession();
    headers.set("authorization", `Bearer ${t}`);
    res = await fetch(url, { method: "POST", headers, body: fd, cache: "no-store" });
  }
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "ອັບໂຫຼດຮູບບໍ່ສຳເລັດ"));
  return (json.data as { url: string }).url;
}

export async function fetchShopById(id: string): Promise<Shop> {
  const res = await apiFetch(`/shops/${encodeURIComponent(id)}`);
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Shop not found"));
  return json.data as Shop;
}

async function adminFetch(path: string, init?: RequestInit) {
  const token = await getValidAccessToken();
  let res = await apiFetch(path, init, token);
  if (res.status === 401) {
    const t = await refreshSession();
    res = await apiFetch(path, init, t);
  }
  return res;
}

export async function fetchAdminDashboard(): Promise<AdminDashboard> {
  const res = await adminFetch("/admin/dashboard");
  const json = await parseJson(res);
  if (res.status === 403) throw new Error("ຕ້ອງ login ດ້ວຍບັນຊີ Admin");
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
  return json.data as AdminDashboard;
}

export async function fetchAdminCars(status = "pending"): Promise<Car[]> {
  const res = await adminFetch(`/admin/cars?status=${encodeURIComponent(status)}`);
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
  return json.data as Car[];
}

export async function patchAdminCar(id: string, status: string): Promise<void> {
  const res = await adminFetch(`/admin/cars/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
}

export async function fetchAdminShops(status = "pending") {
  const res = await adminFetch(`/admin/shops?status=${encodeURIComponent(status)}`);
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
  return json.data as Shop[];
}

export async function patchAdminShop(id: string, body: { status?: string; verified?: boolean }) {
  const res = await adminFetch(`/admin/shops/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
}

export async function fetchAdminInquiries(): Promise<Inquiry[]> {
  const res = await adminFetch("/admin/inquiries");
  const json = await parseJson(res);
  if (!res.ok) throw new Error(String(json?.detail ?? "Failed"));
  return json.data as Inquiry[];
}
