import { api } from '../lib/axios';
import type {
  PaginatedResult,
  PaginationMeta,
  UserAddress,
  UserProfile,
  UserQueryParams,
  UserRole,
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

export const updateMyAddresses = async (
  addresses: UserAddress[],
): Promise<UserProfile> => {
  const { data } = await api.patch('/users/me/addresses', { addresses });
  return normalizeUser(data);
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

export const updateAdminUser = async (
  userId: string,
  payload: { role?: UserRole; isActive?: boolean },
): Promise<UserProfile> => {
  const { data } = await api.patch(`/users/${userId}/admin`, payload);
  return normalizeUser(data);
};
