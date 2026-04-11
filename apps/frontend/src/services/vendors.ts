import { api } from '../lib/axios';

export const fetchVendorStore = async () => {
  const { data } = await api.get('/vendors/me/store');
  return data;
};

export const createVendorStore = async (payload: {
  storeName: string;
  description: string;
  city?: string;
}) => {
  const { data } = await api.post('/vendors', payload);
  return data;
};

export const fetchVendors = async () => {
  const { data } = await api.get('/vendors');
  return data;
};

export const fetchVendorById = async (id: string) => {
  const { data } = await api.get(`/vendors/${id}`);
  return data;
};
