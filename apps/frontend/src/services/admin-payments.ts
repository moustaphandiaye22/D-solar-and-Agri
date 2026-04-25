import { api } from '../lib/axios';
import type { PaymentTransaction } from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeTransaction = (raw: unknown): PaymentTransaction => {
  const record = asApiRecord(raw);
  return {
    id: String(record.id ?? ''),
    reference: String(record.reference ?? ''),
    provider: String(record.provider ?? ''),
    status: String(record.status ?? ''),
    amount: Number(record.amount ?? 0),
    currency: String(record.currency ?? 'XOF'),
    orderId: String(record.orderId ?? ''),
    checkoutUrl: typeof record.checkoutUrl === 'string' ? record.checkoutUrl : null,
    instructions: typeof record.instructions === 'string' ? record.instructions : null,
    createdAt: String(record.createdAt ?? ''),
  };
};

export const fetchAdminPaymentTransactions = async (params?: {
  provider?: string;
  status?: string;
}): Promise<PaymentTransaction[]> => {
  const { data } = await api.get('/payments/transactions', { params });
  return Array.isArray(data) ? data.map(normalizeTransaction) : [];
};

export const exportAdminPaymentTransactions = async (): Promise<string> => {
  const { data } = await api.get('/payments/transactions-export', {
    responseType: 'text',
  });
  return typeof data === 'string' ? data : '';
};
