import { api } from '../lib/axios';
import type {
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  UserProfile,
} from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeAuthUser = (raw: unknown): AuthUser => {
  const record = asApiRecord(raw);

  return {
    sub: String(record.sub ?? record.id ?? ''),
    email: String(record.email ?? ''),
    role: String(record.role ?? 'client') as AuthUser['role'],
    firstName: typeof record.firstName === 'string' ? record.firstName : undefined,
    lastName: typeof record.lastName === 'string' ? record.lastName : undefined,
    country: typeof record.country === 'string' ? record.country : null,
    phone: typeof record.phone === 'string' ? record.phone : null,
  };
};

const normalizeSession = (raw: unknown): AuthSession => {
  const record = asApiRecord(raw);

  return {
    accessToken: String(record.accessToken ?? ''),
    refreshToken: String(record.refreshToken ?? ''),
    user: normalizeAuthUser(record.user),
  };
};

const normalizeUserProfile = (raw: unknown): UserProfile => {
  const record = asApiRecord(raw);

  return {
    id: String(record.id ?? ''),
    firstName: String(record.firstName ?? ''),
    lastName: String(record.lastName ?? ''),
    email: String(record.email ?? ''),
    role: String(record.role ?? 'client') as UserProfile['role'],
    country: typeof record.country === 'string' ? record.country : null,
    phone: typeof record.phone === 'string' ? record.phone : null,
    isActive: Boolean(record.isActive ?? true),
    createdAt: String(record.createdAt ?? ''),
    updatedAt: String(record.updatedAt ?? ''),
  };
};

export const loginUser = async (payload: LoginPayload): Promise<AuthSession> => {
  const { data } = await api.post('/auth/login', payload);
  return normalizeSession(data);
};

export const registerUser = async (
  payload: RegisterPayload,
): Promise<AuthSession> => {
  const { data } = await api.post('/auth/register', payload);
  return normalizeSession(data);
};

export const refreshUserSession = async (
  refreshToken: string,
): Promise<AuthSession> => {
  const { data } = await api.post('/auth/refresh', { refreshToken });
  return normalizeSession(data);
};

export const logoutUserSession = async (refreshToken: string) => {
  const { data } = await api.post('/auth/logout', { refreshToken });
  return data as { success: true };
};

export const fetchCurrentUser = async (): Promise<UserProfile> => {
  const { data } = await api.get('/users/me');
  return normalizeUserProfile(data);
};

export const updateCurrentUser = async (
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const { data } = await api.patch('/users/me', payload);
  return normalizeUserProfile(data);
};
