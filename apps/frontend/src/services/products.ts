import { api } from '../lib/axios';

export const fetchProducts = async (params?: Record<string, any>) => {
  const { data } = await api.get('/products', { params });
  return data;
};

export const fetchProduct = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const createProduct = async (payload: {
  name: string;
  description: string;
  category: string;
  price: number;
  wattage: number;
  stock: number;
  imageUrl?: string;
  pdfUrl?: string;
  specs?: Array<{ label: string; value: string }>;
}) => {
  const { data } = await api.post('/products', payload);
  return data;
};

export const updateProduct = async (id: string, payload: any) => {
  const { data } = await api.patch(`/products/${id}`, payload);
  return data;
};

export const deleteProduct = async (id: string) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};
