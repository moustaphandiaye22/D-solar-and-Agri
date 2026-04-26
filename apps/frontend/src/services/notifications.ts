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
  readAt?: string | null;
  createdAt: string;
};

export const fetchMyNotifications = async (): Promise<AppNotification[]> => {
  const { data } = await api.get('/notifications/mine');
  return Array.isArray(data)
    ? data.map((item) => ({
        id: String(item?.id ?? ''),
        type: String(item?.type ?? ''),
        channel: String(item?.channel ?? ''),
        status: String(item?.status ?? ''),
        recipient: String(item?.recipient ?? ''),
        subject: String(item?.subject ?? ''),
        message: String(item?.message ?? ''),
        orderId: typeof item?.orderId === 'string' ? item.orderId : null,
        readAt: typeof item?.readAt === 'string' ? item.readAt : null,
        createdAt: String(item?.createdAt ?? ''),
      }))
    : [];
};

export const markNotificationRead = async (id: string): Promise<{ success: true }> => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data as { success: true };
};
