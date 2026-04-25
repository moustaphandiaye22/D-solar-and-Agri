import { defineStore } from 'pinia';
import { fetchMyNotifications, type AppNotification } from '../services/notifications';

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    items: [] as AppNotification[],
    loading: false,
  }),
  getters: {
    count: (state) => state.items.length,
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
  },
});
