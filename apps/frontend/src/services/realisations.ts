import { api } from '../lib/axios';
import type {
  PaginatedResult,
  PaginationMeta,
  Realisation,
  RealisationPayload,
  RealisationQueryParams,
} from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeRealisation = (raw: unknown): Realisation => {
  const record = asApiRecord(raw);

  return {
    id: String(record.id ?? ''),
    title: String(record.title ?? ''),
    description: String(record.description ?? ''),
    videoUrl: String(record.videoUrl ?? ''),
    publicId: typeof record.publicId === 'string' ? record.publicId : null,
    isPublished: Boolean(record.isPublished ?? true),
    createdAt: String(record.createdAt ?? ''),
    updatedAt: String(record.updatedAt ?? ''),
  };
};

const normalizePayload = (payload: RealisationPayload) => ({
  title: payload.title.trim(),
  description: payload.description.trim(),
  videoUrl: payload.videoUrl.trim(),
  publicId: payload.publicId?.trim() || undefined,
  isPublished: payload.isPublished ?? true,
});

const normalizeMeta = (
  raw: unknown,
  fallbackPage: number,
  fallbackPageSize: number,
  total: number,
): PaginationMeta => {
  const record = asApiRecord(raw);
  const normalizedTotal = Number(record.total ?? total);
  const normalizedPageSize = Number(record.pageSize ?? fallbackPageSize);
  const totalPages =
    normalizedPageSize > 0
      ? Math.max(1, Math.ceil(normalizedTotal / normalizedPageSize))
      : 1;

  return {
    total: normalizedTotal,
    page: Number(record.page ?? fallbackPage),
    pageSize: normalizedPageSize,
    totalPages: Number(record.totalPages ?? totalPages),
  };
};

const normalizePaginatedRealisations = (
  raw: unknown,
  params: RealisationQueryParams,
  fallbackLimit: number,
): PaginatedResult<Realisation> => {
  const record = asApiRecord(raw);
  const items = Array.isArray(record.data)
    ? record.data.map(normalizeRealisation)
    : [];
  const fallbackPage = params.page ?? 1;
  const fallbackPageSize = params.limit ?? fallbackLimit;

  return {
    data: items,
    meta: normalizeMeta(record.meta, fallbackPage, fallbackPageSize, items.length),
  };
};

export const fetchRealisations = async (
  params: RealisationQueryParams = {},
): Promise<PaginatedResult<Realisation>> => {
  const { data } = await api.get('/realisations', { params });
  return normalizePaginatedRealisations(data, params, 6);
};

export const fetchAdminRealisations = async (
  params: RealisationQueryParams = {},
): Promise<PaginatedResult<Realisation>> => {
  const { data } = await api.get('/realisations/admin', { params });
  return normalizePaginatedRealisations(data, params, 8);
};

export const createRealisation = async (
  payload: RealisationPayload,
): Promise<Realisation> => {
  const { data } = await api.post('/realisations', normalizePayload(payload));
  return normalizeRealisation(data);
};

export const updateRealisation = async (
  id: string,
  payload: RealisationPayload,
): Promise<Realisation> => {
  const { data } = await api.patch(`/realisations/${id}`, normalizePayload(payload));
  return normalizeRealisation(data);
};

export const deleteRealisation = async (id: string) => {
  const { data } = await api.delete(`/realisations/${id}`);
  return { success: Boolean(data?.success) };
};
