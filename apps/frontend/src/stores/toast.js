import { defineStore } from 'pinia';
export const useToastStore = defineStore('toast', {
    state: () => ({
        toasts: [],
    }),
    actions: {
        add(message, type = 'info', duration = 4500) {
            const id = Date.now() + Math.random();
            this.toasts.push({ id, type, message, duration });
            setTimeout(() => this.remove(id), duration);
            return id;
        },
        remove(id) {
            this.toasts = this.toasts.filter((t) => t.id !== id);
        },
        success(message) { return this.add(message, 'success'); },
        error(message) { return this.add(message, 'error', 6000); },
        warning(message) { return this.add(message, 'warning'); },
        info(message) { return this.add(message, 'info'); },
    },
});
