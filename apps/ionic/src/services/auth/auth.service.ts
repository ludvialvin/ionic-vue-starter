import { request, tokenStorage, ApiError, UnauthorizedError } from '@/services/api/http';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
  user?: User;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  [key: string]: unknown;
}

let cachedUser: User | null = null;

function normalizeTokenPayload(
  data: AuthResponse,
): { token: string; user?: User } {
  const token = data.access_token ?? (data as unknown as { token?: string }).token;
  if (!token) {
    throw new ApiError('Response login tidak mengandung access token.', 0, data);
  }
  return { token, user: data.user };
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const data = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(credentials),
    });
    const { token, user } = normalizeTokenPayload(data);
    await tokenStorage.set(token);
    cachedUser = user ?? null;
    return user ?? this.fetchMe();
  },

  async register(payload: RegisterPayload): Promise<User> {
    const data = await request<AuthResponse>('/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    });
    const { token, user } = normalizeTokenPayload(data);
    await tokenStorage.set(token);
    cachedUser = user ?? null;
    return user ?? this.fetchMe();
  },

  async fetchMe(): Promise<User> {
    cachedUser = await request<User>('/auth/me', { method: 'GET' });
    return cachedUser;
  },

  /** Ambil user tersimpan, validasi via /auth/me bila token ada. */
  async getUser(force = false): Promise<User | null> {
    const token = await tokenStorage.get();
    if (!token) {
      cachedUser = null;
      return null;
    }
    if (!force && cachedUser) {
      return cachedUser;
    }
    try {
      return await this.fetchMe();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        await this.logout();
        return null;
      }
      throw error;
    }
  },

  async isAuthenticated(): Promise<boolean> {
    return (await tokenStorage.get()) !== null;
  },

  async logout(): Promise<void> {
    try {
      await request<void>('/auth/logout', { method: 'POST' });
    } catch (error) {
      if (!(error instanceof ApiError)) {
        throw error;
      }
    } finally {
      await tokenStorage.clear();
      cachedUser = null;
    }
  },
};
