import { api } from '../lib/axios';
import type {
  CreateOrderPayload,
  Order,
  OrderQueryParams,
  OrderStatus,
  PaginatedResult,
  PaginationMeta,
} from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeOrder = (raw: unknown): Order => {
  const record = asApiRecord(raw);
  const customer = asApiRecord(record.customer);

  return {
    id: String(record.id ?? ''),
    customerId: String(record.customerId ?? ''),
    customer: record.customer
      ? {
          id: String(customer.id ?? ''),
          firstName: String(customer.firstName ?? ''),
          lastName: String(customer.lastName ?? ''),
          email: String(customer.email ?? ''),
          role: String(customer.role ?? 'client') as NonNullable<Order['customer']>['role'],
          phone: typeof customer.phone === 'string' ? customer.phone : null,
          country: typeof customer.country === 'string' ? customer.country : null,
        }
      : null,
    items: Array.isArray(record.items)
      ? record.items.map((item) => {
          const itemRecord = asApiRecord(item);
          return {
            productId: String(itemRecord.productId ?? ''),
            name: String(itemRecord.name ?? 'Produit'),
            quantity: Number(itemRecord.quantity ?? 0),
            unitPrice: Number(itemRecord.unitPrice ?? 0),
          };
        })
      : [],
    totalAmount: Number(record.totalAmount ?? 0),
    status: String(record.status ?? 'pending') as Order['status'],
    paymentMethod: String(record.paymentMethod ?? ''),
    paymentStatus: String(record.paymentStatus ?? 'pending'),
    shippingAddress:
      typeof record.shippingAddress === 'string' ? record.shippingAddress : null,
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

export const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
  const { data } = await api.post('/orders', payload);
  return normalizeOrder(data);
};

export const fetchMyOrders = async (
  params: OrderQueryParams = {},
): Promise<PaginatedResult<Order>> => {
  const { data } = await api.get('/orders/mine', { params });
  const items = Array.isArray(data?.data) ? data.data.map(normalizeOrder) : [];
  const fallbackPage = params.page ?? 1;
  const fallbackPageSize = params.limit ?? (items.length || 20);

  return {
    data: items,
    meta: normalizeMeta(data?.meta, fallbackPage, fallbackPageSize, items.length),
  };
};

export const fetchAdminOrders = async (
  params: OrderQueryParams = {},
): Promise<PaginatedResult<Order>> => {
  const { data } = await api.get('/orders', { params });
  const items = Array.isArray(data?.data) ? data.data.map(normalizeOrder) : [];
  const fallbackPage = params.page ?? 1;
  const fallbackPageSize = params.limit ?? (items.length || 20);

  return {
    data: items,
    meta: normalizeMeta(data?.meta, fallbackPage, fallbackPageSize, items.length),
  };
};

export type AdminOrderSummary = {
  revenue: number;
  paidOrders: number;
  totalOrders: number;
  statusCounts: Partial<Record<OrderStatus, number>>;
};

export const fetchAdminOrderSummary = async (): Promise<AdminOrderSummary> => {
  const { data } = await api.get('/orders/summary');
  return {
    revenue: Number(data?.revenue ?? 0),
    paidOrders: Number(data?.paidOrders ?? 0),
    totalOrders: Number(data?.totalOrders ?? 0),
    statusCounts: asApiRecord(data?.statusCounts) as Partial<Record<OrderStatus, number>>,
  };
};

export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus,
): Promise<Order> => {
  const { data } = await api.patch(`/orders/${orderId}/status`, { status });
  return normalizeOrder(data);
};
