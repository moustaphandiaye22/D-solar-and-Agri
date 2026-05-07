import { api } from '../lib/axios';
import type { ContactMessage } from '../types/models';
import { asApiRecord } from '../utils/api';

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

const normalizeContactMessage = (raw: unknown): ContactMessage => {
  const record = asApiRecord(raw);
  return {
    id: String(record.id ?? ''),
    name: String(record.name ?? ''),
    email: String(record.email ?? ''),
    subject: String(record.subject ?? ''),
    message: String(record.message ?? ''),
    createdAt: String(record.createdAt ?? ''),
  };
};

export const fetchAdminContactMessages = async (): Promise<ContactMessage[]> => {
  const { data } = await api.get('/contact');
  return Array.isArray(data) ? data.map(normalizeContactMessage) : [];
};
