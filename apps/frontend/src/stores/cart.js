import { defineStore } from 'pinia';
export const useCartStore = defineStore('cart', {
    state: () => ({
        items: JSON.parse(localStorage.getItem('cartItems') ?? '[]'),
    }),
    getters: {
        total: (state) => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    },
    actions: {
        add(item) {
            const existing = this.items.find((entry) => entry.id === item.id);
            if (existing) {
                existing.quantity += item.quantity;
                this.persist();
                return;
            }
            this.items.push(item);
            this.persist();
        },
        remove(id) {
            this.items = this.items.filter((item) => item.id !== id);
            this.persist();
        },
        updateQuantity(id, quantity) {
            const item = this.items.find((i) => i.id === id);
            if (item) {
                item.quantity = Math.max(1, quantity);
                this.persist();
            }
        },
        clear() {
            this.items = [];
            this.persist();
        },
        persist() {
            localStorage.setItem('cartItems', JSON.stringify(this.items));
        },
    },
});
