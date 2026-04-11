import { api } from '../lib/axios';

export const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return data;
};

export const fetchProduct = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const createProduct = async (payload: {
  name: string;
  description: string;
  category: 'panel' | 'battery' | 'inverter' | 'kit';
  price: number;
  wattage: number;
  stock: number;
  imageUrl?: string;
  specs?: Array<{ label: string; value: string }>;
}) => {
  const { data } = await api.post('/products', payload);
  return data;
};

export const fetchMyProducts = async () => {
  const { data } = await api.get('/products/mine');
  return data;
};
