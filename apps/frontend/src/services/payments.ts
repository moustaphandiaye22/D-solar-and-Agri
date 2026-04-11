import { api } from '../lib/axios';

export const fetchPaymentProviders = async () => {
  const { data } = await api.get('/payments/providers');
  return data;
};

export const initiatePayment = async (payload: {
  provider: 'orange-money' | 'wave';
  amount: number;
  currency: string;
  items: Array<{ name: string; quantity: number }>;
  orderId?: string;
}) => {
  const { data } = await api.post('/payments/initiate', payload);
  return data;
};
