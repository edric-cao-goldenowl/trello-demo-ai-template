import { api } from '@/lib/api';
import type { AuthUser } from '@/types';

export interface AuthResponseBody {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function register(payload: RegisterPayload): Promise<AuthResponseBody> {
  const { data } = await api.post<AuthResponseBody>('/auth/register', payload);
  return data;
}

export async function login(payload: LoginPayload): Promise<AuthResponseBody> {
  const { data } = await api.post<AuthResponseBody>('/auth/login', payload);
  return data;
}

export async function refresh(): Promise<AuthResponseBody> {
  const { data } = await api.post<AuthResponseBody>('/auth/refresh');
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function me(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>('/auth/me');
  return data;
}
