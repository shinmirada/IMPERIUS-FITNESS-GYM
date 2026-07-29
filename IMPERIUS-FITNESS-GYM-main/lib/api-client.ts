// lib/api-client.ts
// Cliente HTTP centralizado para el backend Spring Boot

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const ACCESS_TOKEN_KEY = "imperius_access_token";
const REFRESH_TOKEN_KEY = "imperius_refresh_token";

/* ─── Token Helpers ─────────────────────────────────────────────────── */
export const tokenStorage = {
  getAccess: (): string | null =>
    typeof window !== "undefined" ? localStorage.getItem(ACCESS_TOKEN_KEY) : null,
  getRefresh: (): string | null =>
    typeof window !== "undefined" ? localStorage.getItem(REFRESH_TOKEN_KEY) : null,
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

/* ─── Core Fetch ────────────────────────────────────────────────────── */
async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = tokenStorage.getAccess();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Si el access token expiró, intentar refresh automático
  if (res.status === 401 && retry) {
    const refreshToken = tokenStorage.getRefresh();
    if (refreshToken) {
      const refreshed = await tryRefresh(refreshToken);
      if (refreshed) {
        return apiFetch<T>(path, options, false);
      }
    }
    tokenStorage.clear();
    window.dispatchEvent(new CustomEvent("session-expired"));
    throw new Error("Sesión expirada");
  }

  const body = await res.json();

  if (!res.ok) {
    // Si es error de validación, extraer los detalles de los campos
    if (body?.data && typeof body.data === 'object' && body?.message === 'Error de validación') {
      const fieldErrors = Object.values(body.data).join('. ');
      throw new Error(fieldErrors || body.message);
    }
    throw new Error(body?.message || `Error ${res.status}`);
  }

  return body.data as T;
}

export const fetcher = (url: string) => apiFetch(url);

async function tryRefresh(refreshToken: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const body = await res.json();
    tokenStorage.setTokens(body.data.accessToken, body.data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

/* ─── Auth API ──────────────────────────────────────────────────────── */
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<any>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (data: {
    name: string; lastName: string; documentType: string;
    documentNumber: string; email: string; password: string;
    securityQuestion?: string; securityAnswer?: string;
  }) =>
    apiFetch<any>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () =>
    apiFetch<any>("/api/auth/logout", { method: "POST" }),

  refresh: (refreshToken: string) =>
    apiFetch<any>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<any>("/api/auth/change-password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  recoverPassword: (email: string, securityAnswer: string, newPassword: string) =>
    apiFetch<any>("/api/auth/recover-password", {
      method: "POST",
      body: JSON.stringify({ email, securityAnswer, newPassword }),
    }),

  forgotPassword: (email: string) =>
    apiFetch<any>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email: string, code: string, newPassword: string) =>
    apiFetch<any>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, code, newPassword }),
    }),
};

/* ─── Products API ──────────────────────────────────────────────────── */
export const productsApi = {
  getAll: () => apiFetch<any[]>("/api/products"),
  getFeatured: () => apiFetch<any[]>("/api/products/featured"),
  getById: (id: string) => apiFetch<any>(`/api/products/${id}`),
};

/* ─── Offers API ────────────────────────────────────────────────────── */
export const offersApi = {
  getAll: () => apiFetch<any[]>("/api/offers"),
  getActive: () => apiFetch<any[]>("/api/offers/active"),
  create: (data: any) =>
    apiFetch<any>("/api/offers", { method: "POST", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<void>(`/api/offers/${id}`, { method: "DELETE" }),
};

/* ─── Reviews API ───────────────────────────────────────────────────── */
export const reviewsApi = {
  getByProduct: (productId: string) =>
    apiFetch<any[]>(`/api/reviews/product/${productId}`),
  create: (data: { productId: string; rating: number; comment: string }) =>
    apiFetch<any>("/api/reviews", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: { productId: string; rating: number; comment: string }) =>
    apiFetch<any>(`/api/reviews/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<void>(`/api/reviews/${id}`, { method: "DELETE" }),
  reply: (id: number, comment: string) =>
    apiFetch<any>(`/api/reviews/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ comment }),
    }),
};

/* ─── Cart API ──────────────────────────────────────────────────────── */
export const cartApi = {
  get: () => apiFetch<any>("/api/cart"),
  add: (productId: string, quantity = 1) =>
    apiFetch<any>("/api/cart", { method: "POST", body: JSON.stringify({ productId, quantity }) }),
  update: (itemId: number, quantity: number) =>
    apiFetch<any>(`/api/cart/${itemId}?quantity=${quantity}`, { method: "PUT" }),
  remove: (itemId: number) =>
    apiFetch<any>(`/api/cart/${itemId}`, { method: "DELETE" }),
  clear: () =>
    apiFetch<void>("/api/cart", { method: "DELETE" }),
};

/* ─── Wishlist API ──────────────────────────────────────────────────── */
export const wishlistApi = {
  get: () => apiFetch<any[]>("/api/wishlist"),
  add: (productId: string) =>
    apiFetch<any>(`/api/wishlist/${productId}`, { method: "POST" }),
  remove: (productId: string) =>
    apiFetch<void>(`/api/wishlist/${productId}`, { method: "DELETE" }),
};

/* ─── Purchases API ─────────────────────────────────────────────────── */
export const purchasesApi = {
  getHistory: () => apiFetch<any[]>("/api/purchases"),
  create: (data: { items: { productId: string; quantity: number }[]; paymentMethod?: string }) =>
    apiFetch<any>("/api/purchases", { method: "POST", body: JSON.stringify(data) }),
};

/* ─── Notifications API ─────────────────────────────────────────────── */
export const notificationsApi = {
  getAll: () => apiFetch<any[]>("/api/notifications"),
  markAsRead: (id: number) =>
    apiFetch<any>(`/api/notifications/${id}/read`, { method: "PUT" }),
  markAllAsRead: () =>
    apiFetch<void>("/api/notifications/read-all", { method: "PUT" }),
};

/* ─── Users API ───────────────────────────────────────────────────── */
export const usersApi = {
  getProfile: () => apiFetch<any>("/api/users/me"),
  updateProfile: (data: { name: string; lastName: string; documentType: string; documentNumber: string }) =>
    apiFetch<any>("/api/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

/* ─── Admin Users API ─────────────────────────────────────────────── */
export const adminUsersApi = {
  getAll: () => apiFetch<any[]>("/api/admin/users"),
  getById: (id: number) => apiFetch<any>(`/api/admin/users/${id}`),
  delete: (id: number) => apiFetch<void>(`/api/admin/users/${id}`, { method: "DELETE" }),
};

/* ─── Admin Products API ────────────────────────────────────────────── */
export const adminProductsApi = {
  getAll: () => apiFetch<any[]>("/api/admin/products"),
  create: (data: any) =>
    apiFetch<any>("/api/products", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    apiFetch<any>(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch<void>(`/api/products/${id}`, { method: "DELETE" }),
};

/* ─── Admin Purchases API ───────────────────────────────────────────── */
export const adminPurchasesApi = {
  getAll: () => apiFetch<any[]>("/api/admin/purchases"),
};
