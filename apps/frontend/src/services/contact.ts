import { api } from '../lib/axios';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const submitContactForm = async (payload: ContactPayload) => {
  const { data } = await api.post('/contact', payload);
  return data;
};
