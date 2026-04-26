import { defineStore } from 'pinia';
import {
  readStorageJson,
  removeStorageItem,
  STORAGE_KEYS,
  writeStorageJson,
} from '../lib/storage';

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: readStorageJson(STORAGE_KEYS.cart, [] as CartItem[]),
  }),
  getters: {
    total: (state) =>
      state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  },
  actions: {
    add(item: CartItem) {
      const existing = this.items.find((entry) => entry.id === item.id);
      if (existing) {
        existing.quantity += item.quantity;
        this.persist();
        return;
      }
      this.items.push(item);
      this.persist();
    },
    remove(id: string) {
      this.items = this.items.filter((item) => item.id !== id);
      this.persist();
    },
    updateQuantity(id: string, quantity: number) {
      const item = this.items.find((i) => i.id === id);
      if (item) {
        item.quantity = Math.max(1, quantity);
        this.persist();
      }
    },
    clear() {
      this.items = [];
      removeStorageItem(STORAGE_KEYS.cart);
    },
    persist() {
      if (!this.items.length) {
        removeStorageItem(STORAGE_KEYS.cart);
        return;
      }

      writeStorageJson(STORAGE_KEYS.cart, this.items);
    },
  },
});
