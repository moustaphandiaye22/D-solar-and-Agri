import { defineStore } from 'pinia';
import {
  getStorageItem,
  removeStorageItem,
  readStorageJson,
  setStorageItem,
  STORAGE_KEYS,
  writeStorageJson,
} from '../lib/storage';
import {
  fetchCurrentUser,
  loginUser,
  logoutUserSession,
  refreshUserSession,
  registerUser,
  updateCurrentUser,
} from '../services/auth';
import type {
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from '../types/models';
import { useCartStore } from './cart';
import { useFavoritesStore } from './favorites';
import { useNotificationsStore } from './notifications';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: readStorageJson<AuthUser | null>(STORAGE_KEYS.authUser, null),
    accessToken: getStorageItem(STORAGE_KEYS.accessToken) ?? '',
    refreshToken: getStorageItem(STORAGE_KEYS.refreshToken) ?? '',
    loading: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken,
  },
  actions: {
    async login(payload: LoginPayload) {
      this.loading = true;
      try {
        this.persistSession(await loginUser(payload));
      } finally {
        this.loading = false;
      }
    },
    async register(payload: RegisterPayload) {
      this.loading = true;
      try {
        this.persistSession(await registerUser(payload));
      } finally {
        this.loading = false;
      }
    },
    async hydrateProfile() {
      if (!this.accessToken) return;
      try {
        const data = await fetchCurrentUser();
        this.user = {
          sub: data.id,
          email: data.email,
          role: data.role,
          firstName: data.firstName,
          lastName: data.lastName,
          country: data.country,
          phone: data.phone,
          addresses: data.addresses,
        };
        writeStorageJson(STORAGE_KEYS.authUser, this.user);
        void useNotificationsStore().hydrate();
      } catch {
        this.logout();
      }
    },
    async refreshSession() {
      if (!this.refreshToken) return;
      this.persistSession(await refreshUserSession(this.refreshToken));
    },
    async logout() {
      const refreshToken = this.refreshToken;
      const cartStore = useCartStore();
      const favoritesStore = useFavoritesStore();
      const notificationsStore = useNotificationsStore();

      try {
        if (this.accessToken && refreshToken) {
          await logoutUserSession(refreshToken);
        }
      } catch { /* silently ignore network errors */ } finally {
        this.clearLocalSession();
      }
    },
    clearLocalSession() {
      useCartStore().clear();
      useFavoritesStore().clear();
      useNotificationsStore().clear();
      this.user = null;
      this.accessToken = '';
      this.refreshToken = '';
      removeStorageItem(STORAGE_KEYS.accessToken);
      removeStorageItem(STORAGE_KEYS.refreshToken);
      removeStorageItem(STORAGE_KEYS.authUser);
    },
    persistSession(data: AuthSession) {
      this.user = data.user;
      this.accessToken = data.accessToken;
      this.refreshToken = data.refreshToken;
      setStorageItem(STORAGE_KEYS.accessToken, data.accessToken);
      setStorageItem(STORAGE_KEYS.refreshToken, data.refreshToken);
      writeStorageJson(STORAGE_KEYS.authUser, data.user);
      void useNotificationsStore().hydrate();
    },
    async updateProfile(payload: UpdateProfilePayload) {
      const data = await updateCurrentUser(payload);
      this.user = {
        sub: data.id,
        email: data.email,
        role: data.role,
        firstName: data.firstName,
        lastName: data.lastName,
        country: data.country,
        phone: data.phone,
        addresses: data.addresses,
      };
      writeStorageJson(STORAGE_KEYS.authUser, this.user);
      return data;
    },
  },
});
