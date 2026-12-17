import type { AuthRequest, AuthResponse, AuthUser } from '../../../shared/types';
import { apiClient } from './client';

export async function signup(payload: AuthRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/signup', payload);
  return data;
}

export async function login(payload: AuthRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function getMe(): Promise<{ user: AuthUser }> {
  const { data } = await apiClient.get<{ user: AuthUser }>('/auth/me');
  return data;
}
