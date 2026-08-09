import { Preferences } from '@capacitor/preferences';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

const TOKEN_KEY = 'auth_token';

export const tokenStorage = {
  async get(): Promise<string | null> {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value ?? null;
  },
  async set(token: string): Promise<void> {
    await Preferences.set({ key: TOKEN_KEY, value: token });
  },
  async clear(): Promise<void> {
    await Preferences.remove({ key: TOKEN_KEY });
  },
};

interface RequestOptions extends RequestInit {
  /** Jangan ikutkan Authorization header (mis. endpoint login/register). */
  skipAuth?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(body?: unknown) {
    super('Unauthorized', 401, body);
    this.name = 'UnauthorizedError';
  }
}

/**
 * Fetch wrapper yang otomatis:
 * - menyisipkan `Authorization: Bearer <token>` dari Capacitor Preferences
 * - melempar ApiError / UnauthorizedError dengan status & body terstruktur
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = await tokenStorage.get();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
    });
  } catch (error) {
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      0,
    );
  }

  const raw = await response.text();
  let body: unknown = null;
  if (raw) {
    try {
      body = JSON.parse(raw);
    } catch {
      body = raw;
    }
  }

  if (response.status === 401) {
    throw new UnauthorizedError(body);
  }

  if (!response.ok) {
    const message =
      (body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : undefined) ?? `Request gagal dengan status ${response.status}`;
    throw new ApiError(message, response.status, body);
  }

  return body as T;
}
