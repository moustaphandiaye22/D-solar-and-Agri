import { defineStore } from 'pinia';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
}

export const useToastStore = defineStore('toast', {
  state: () => ({
    toasts: [] as Toast[],
  }),
  actions: {
    add(message: string, type: ToastType = 'info', duration = 4500) {
      const id = Date.now() + Math.random();
      this.toasts.push({ id, type, message, duration });
      setTimeout(() => this.remove(id), duration);
      return id;
    },
    remove(id: number) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
    },
    success(message: string) { return this.add(message, 'success'); },
    error(message: string)   { return this.add(message, 'error', 6000); },
    warning(message: string) { return this.add(message, 'warning'); },
    info(message: string)    { return this.add(message, 'info'); },
  },
});
