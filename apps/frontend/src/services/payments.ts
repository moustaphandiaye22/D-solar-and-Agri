import { api } from '../lib/axios';
import type { PaymentInitiationResult, PaymentProviderCode } from '../types/models';

export type PaymentProviderDefinition = {
  code: PaymentProviderCode | string;
  label: string;
  status?: 'enabled' | 'disabled' | string;
  message?: string;
};

export const fetchPaymentProviders = async (): Promise<PaymentProviderDefinition[]> => {
  const { data } = await api.get('/payments/providers');
  return Array.isArray(data) ? data : (data?.data ?? []);
};

export const initiatePayment = async (payload: {
  provider: PaymentProviderCode;
  amount: number;
  currency: string;
  items: Array<{ name: string; quantity: number }>;
  orderId?: string;
}): Promise<PaymentInitiationResult> => {
  const { data } = await api.post('/payments/initiate', payload);
  return {
    provider: String(data?.provider ?? ''),
    label: String(data?.label ?? ''),
    amount: Number(data?.amount ?? 0),
    currency: String(data?.currency ?? 'XOF'),
    status: String(data?.status ?? 'pending'),
    paymentReference: String(data?.paymentReference ?? ''),
    providerReference:
      typeof data?.providerReference === 'string' ? data.providerReference : null,
    checkoutUrl: typeof data?.checkoutUrl === 'string' ? data.checkoutUrl : null,
    instructions: typeof data?.instructions === 'string' ? data.instructions : null,
    expiresAt: typeof data?.expiresAt === 'string' ? data.expiresAt : null,
    orderId: String(data?.orderId ?? ''),
    orderPaymentStatus: String(data?.orderPaymentStatus ?? 'pending'),
  };
};
