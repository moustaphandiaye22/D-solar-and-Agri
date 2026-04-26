import { defineStore } from 'pinia';
import {
  fetchMyNotifications,
  markNotificationRead,
  type AppNotification,
} from '../services/notifications';

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    items: [] as AppNotification[],
    loading: false,
  }),
  getters: {
    count: (state) => state.items.filter((item) => !item.readAt).length,
  },
  actions: {
    async hydrate() {
      this.loading = true;
      try {
        this.items = await fetchMyNotifications();
      } finally {
        this.loading = false;
      }
    },
    clear() {
      this.items = [];
    },
    async markRead(id: string) {
      await markNotificationRead(id);
      this.items = this.items.map((item) =>
        item.id === id ? { ...item, readAt: new Date().toISOString() } : item,
      );
    },
  },
});
