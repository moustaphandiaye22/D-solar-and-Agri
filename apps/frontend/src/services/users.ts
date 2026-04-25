import { api } from '../lib/axios';
import type {
  PaginatedResult,
  PaginationMeta,
  UserProfile,
  UserQueryParams,
} from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeUser = (raw: unknown): UserProfile => {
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

const normalizeMeta = (
  raw: unknown,
  fallbackPage: number,
  fallbackPageSize: number,
  total: number,
): PaginationMeta => {
  const record = asApiRecord(raw);
  const normalizedTotal = Number(record.total ?? total);
  const normalizedPageSize = Number(record.pageSize ?? fallbackPageSize);
  const computedTotalPages =
    normalizedPageSize > 0
      ? Math.max(1, Math.ceil(normalizedTotal / normalizedPageSize))
      : 1;

  return {
    total: normalizedTotal,
    page: Number(record.page ?? fallbackPage),
    pageSize: normalizedPageSize,
    totalPages: Number(record.totalPages ?? computedTotalPages),
  };
};

export const fetchUsers = async (
  params: UserQueryParams = {},
): Promise<PaginatedResult<UserProfile>> => {
  const { data } = await api.get('/users', { params });
  const users = Array.isArray(data?.data) ? data.data.map(normalizeUser) : [];
  const fallbackPage = params.page ?? 1;
  const fallbackPageSize = params.limit ?? (users.length || 20);

  return {
    data: users,
    meta: normalizeMeta(data?.meta, fallbackPage, fallbackPageSize, users.length),
  };
};
