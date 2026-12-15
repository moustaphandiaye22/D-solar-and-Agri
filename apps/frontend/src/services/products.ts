import { api } from '../lib/axios';
import type {
  PaginatedResult,
  PaginationMeta,
  Product,
  ProductFamily,
  ProductPayload,
  ProductQueryParams,
  ProductSpec,
} from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeSpecs = (raw: unknown): ProductSpec[] => {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(
      (item): item is { label?: unknown; value?: unknown } =>
        typeof item === 'object' && item !== null,
    )
    .map((item) => ({
      label: String(item.label ?? ''),
      value: String(item.value ?? ''),
    }))
    .filter((item) => item.label.length > 0 || item.value.length > 0);
};

const normalizeProduct = (raw: unknown): Product => {
  const record = asApiRecord(raw);

  return {
    id: String(record.id ?? ''),
    name: String(record.name ?? ''),
    description: String(record.description ?? ''),
    category: String(record.category ?? 'panel'),
    family: (String(record.family ?? 'solar') as ProductFamily),
    price: Number(record.price ?? 0),
    wattage: Number(record.wattage ?? 0),
    stock: Number(record.stock ?? 0),
    image: typeof record.imageUrl === 'string' ? record.imageUrl : null,
    pdfUrl: typeof record.pdfUrl === 'string' ? record.pdfUrl : null,
    specs: normalizeSpecs(record.specs),
    isApproved: Boolean(record.isApproved ?? true),
    createdAt: record.createdAt ? String(record.createdAt) : undefined,
    updatedAt: record.updatedAt ? String(record.updatedAt) : undefined,
  };
};

const normalizeProductPayload = (
  payload: ProductPayload | Partial<ProductPayload>,
) => ({
  ...payload,
  imageUrl: payload.imageUrl?.trim() || undefined,
  pdfUrl: payload.pdfUrl?.trim() || undefined,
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

const fetchProductsFrom = async (
  endpoint: string,
  params: ProductQueryParams = {},
): Promise<PaginatedResult<Product>> => {
  const { data } = await api.get(endpoint, { params });
  const items = Array.isArray(data?.data) ? data.data.map(normalizeProduct) : [];
  const fallbackPage = params.page ?? 1;
  const fallbackPageSize = params.limit ?? (items.length || 12);

  return {
    data: items,
    meta: normalizeMeta(data?.meta, fallbackPage, fallbackPageSize, items.length),
  };
};

export const fetchProducts = (params: ProductQueryParams = {}) =>
  fetchProductsFrom('/products', params);

export const fetchAdminProducts = (params: ProductQueryParams = {}) =>
  fetchProductsFrom('/products/admin', params);

export const fetchProduct = async (id: string): Promise<Product | null> => {
  const { data } = await api.get(`/products/${id}`);
  if (!data) {
    return null;
  }
  return normalizeProduct(data);
};

export const fetchProductCategories = async (): Promise<string[]> => {
  const { data } = await api.get('/products/categories');
  return Array.isArray(data)
    ? data
        .map((value) => String(value ?? '').trim())
        .filter(Boolean)
    : [];
};

export const createProductCategory = async (name: string): Promise<string> => {
  const { data } = await api.post('/products/categories', { name });
  return String(data?.name ?? name).trim();
};

export const updateProductCategory = async (
  currentName: string,
  name: string,
): Promise<string> => {
  const { data } = await api.patch(
    `/products/categories/${encodeURIComponent(currentName)}`,
    { name },
  );
  return String(data?.name ?? name).trim();
};

export const deleteProductCategory = async (name: string) => {
  const { data } = await api.delete(
    `/products/categories/${encodeURIComponent(name)}`,
  );
  return { success: Boolean(data?.success) };
};

export const fetchLowStockAlerts = async (): Promise<
  Array<{ id: string; name: string; stock: number; level: string }>
> => {
  const { data } = await api.get('/products/alerts/low-stock');
  return Array.isArray(data)
    ? data.map((item) => ({
        id: String(item?.id ?? ''),
        name: String(item?.name ?? ''),
        stock: Number(item?.stock ?? 0),
        level: String(item?.level ?? 'warning'),
      }))
    : [];
};

export const createProduct = async (payload: ProductPayload): Promise<Product> => {
  const { data } = await api.post('/products', normalizeProductPayload(payload));
  return normalizeProduct(data);
};

export const updateProduct = async (
  id: string,
  payload: Partial<ProductPayload>,
): Promise<Product> => {
  const { data } = await api.patch(
    `/products/${id}`,
    normalizeProductPayload(payload),
  );
  return normalizeProduct(data);
};

export const deleteProduct = async (id: string) => {
  const { data } = await api.delete(`/products/${id}`);
  return { success: Boolean(data?.success) };
};
