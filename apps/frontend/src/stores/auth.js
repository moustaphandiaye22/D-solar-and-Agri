import { defineStore } from 'pinia';
import { api } from '../lib/axios';
export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('authUser') ?? 'null'),
        accessToken: localStorage.getItem('accessToken') ?? '',
        refreshToken: localStorage.getItem('refreshToken') ?? '',
        loading: false,
    }),
    getters: {
        isAuthenticated: (state) => !!state.accessToken,
    },
    actions: {
        async login(payload) {
            this.loading = true;
            try {
                const { data } = await api.post('/auth/login', payload);
                this.persistSession(data);
            }
            finally {
                this.loading = false;
            }
        },
        async register(payload) {
            this.loading = true;
            try {
                const { data } = await api.post('/auth/register', payload);
                this.persistSession(data);
            }
            finally {
                this.loading = false;
            }
        },
        async hydrateProfile() {
            if (!this.accessToken)
                return;
            try {
                const { data } = await api.get('/users/me');
                this.user = {
                    sub: data.id,
                    email: data.email,
                    role: data.role,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    country: data.country,
                    phone: data.phone,
                };
                localStorage.setItem('authUser', JSON.stringify(this.user));
            }
            catch {
                this.logout();
            }
        },
        async refreshSession() {
            if (!this.refreshToken)
                return;
            const { data } = await api.post('/auth/refresh', {
                refreshToken: this.refreshToken,
            });
            this.persistSession(data);
        },
        async logout() {
            try {
                if (this.accessToken && this.refreshToken) {
                    await api.post('/auth/logout', { refreshToken: this.refreshToken });
                }
            }
            catch { /* silently ignore network errors */ }
            finally {
                this.user = null;
                this.accessToken = '';
                this.refreshToken = '';
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('authUser');
                localStorage.removeItem('cart');
                localStorage.removeItem('favorites');
            }
        },
        persistSession(data) {
            this.user = data.user;
            this.accessToken = data.accessToken;
            this.refreshToken = data.refreshToken;
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('authUser', JSON.stringify(data.user));
        },
        async updateProfile(payload) {
            const { data } = await api.patch('/users/me', payload);
            this.user = {
                sub: data.id,
                email: data.email,
                role: data.role,
                firstName: data.firstName,
                lastName: data.lastName,
                country: data.country,
                phone: data.phone,
            };
            localStorage.setItem('authUser', JSON.stringify(this.user));
            return data;
        },
    },
});
