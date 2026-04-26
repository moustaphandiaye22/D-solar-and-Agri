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
    addresses: Array.isArray(record.addresses)
      ? record.addresses.map((item) => {
          const address = asApiRecord(item);
          return {
            id: typeof address.id === 'string' ? address.id : undefined,
            label: String(address.label ?? ''),
            line1: String(address.line1 ?? ''),
            line2: typeof address.line2 === 'string' ? address.line2 : '',
            city: typeof address.city === 'string' ? address.city : '',
            region: typeof address.region === 'string' ? address.region : '',
            country: typeof address.country === 'string' ? address.country : '',
            phone: typeof address.phone === 'string' ? address.phone : '',
            isDefault: Boolean(address.isDefault),
          };
        })
      : [],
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
    addresses: Array.isArray(record.addresses)
      ? record.addresses.map((item) => {
          const address = asApiRecord(item);
          return {
            id: typeof address.id === 'string' ? address.id : undefined,
            label: String(address.label ?? ''),
            line1: String(address.line1 ?? ''),
            line2: typeof address.line2 === 'string' ? address.line2 : '',
            city: typeof address.city === 'string' ? address.city : '',
            region: typeof address.region === 'string' ? address.region : '',
            country: typeof address.country === 'string' ? address.country : '',
            phone: typeof address.phone === 'string' ? address.phone : '',
            isDefault: Boolean(address.isDefault),
          };
        })
      : [],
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

export const requestPasswordReset = async (email: string): Promise<{ success: true }> => {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data as { success: true };
};

export const resetPassword = async (
  token: string,
  password: string,
): Promise<{ success: true }> => {
  const { data } = await api.post('/auth/reset-password', { token, password });
  return data as { success: true };
};

export const updateCurrentUser = async (
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const { data } = await api.patch('/users/me', payload);
  return normalizeUserProfile(data);
};
