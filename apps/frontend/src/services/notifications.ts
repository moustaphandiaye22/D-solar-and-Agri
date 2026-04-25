import { api } from '../lib/axios';

export type AppNotification = {
  id: string;
  type: string;
  channel: string;
  status: string;
  recipient: string;
  subject: string;
  message: string;
  orderId?: string | null;
  createdAt: string;
};

export const fetchMyNotifications = async (): Promise<AppNotification[]> => {
  const { data } = await api.get('/notifications/mine');
  return Array.isArray(data) ? data : [];
};
