import { api } from '../lib/axios';

export const createOrder = async (payload: {
  items: Array<{ productId: string; quantity: number }>;
  paymentMethod: string;
  shippingAddress?: string;
}) => {
  const { data } = await api.post('/orders', payload);
  return data;
};

export const fetchMyOrders = async () => {
  const { data } = await api.get('/orders/mine');
  return data;
};
