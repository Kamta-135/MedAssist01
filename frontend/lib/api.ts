import { useAuthStore } from "@/store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, setTokens, clearAuth } = useAuthStore.getState();
  if (!refreshToken) return null;

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!res.ok) {
    clearAuth();
    return null;
  }

  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  isFormData?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { accessToken } = useAuthStore.getState();
  const { skipAuth, isFormData, headers, ...rest } = options;

  const buildHeaders = (token: string | null) => {
    const h: Record<string, string> = { ...(headers as Record<string, string>) };
    if (!isFormData) h["Content-Type"] = "application/json";
    if (token && !skipAuth) h["Authorization"] = `Bearer ${token}`;
    return h;
  };

  let res = await fetch(`${API_URL}${path}`, { ...rest, headers: buildHeaders(accessToken) });

  if (res.status === 401 && !skipAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await fetch(`${API_URL}${path}`, { ...rest, headers: buildHeaders(newToken) });
    }
  }

  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      // ignore parse failure, use default detail
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("audio")) {
    return (await res.blob()) as unknown as T;
  }

  return res.json();
}

export { ApiError, API_URL };
