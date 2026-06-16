import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { Router } from 'vue-router';
import type { AuthSession } from '../types/models';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { getStorageItem, STORAGE_KEYS } from './storage';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

api.interceptors.request.use((config) => {
  const token = getStorageItem(STORAGE_KEYS.accessToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<AuthSession> | null = null;

export const setupAuthInterceptors = (router: Router) => {
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const response = error.response as AxiosResponse | undefined;
      const originalRequest = error.config as RetriableRequestConfig | undefined;

      if (
        response?.status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        originalRequest.url?.includes('/auth/login') ||
        originalRequest.url?.includes('/auth/register') ||
        originalRequest.url?.includes('/auth/refresh')
      ) {
        return Promise.reject(error);
      }

      const auth = useAuthStore();
      const refreshToken = auth.refreshToken || getStorageItem(STORAGE_KEYS.refreshToken);

      if (!refreshToken) {
        await redirectToLogin(router);
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        refreshPromise ??= axios
          .post<AuthSession>(
            `${api.defaults.baseURL}/auth/refresh`,
            { refreshToken },
          )
          .then((res) => res.data)
          .finally(() => {
            refreshPromise = null;
          });

        const session = await refreshPromise;
        auth.persistSession(session);
        originalRequest.headers.Authorization = `Bearer ${session.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        await redirectToLogin(router);
        return Promise.reject(refreshError);
      }
    },
  );
};

const redirectToLogin = async (router: Router) => {
  useAuthStore().clearLocalSession();
  useToastStore().warning("Veuillez vous connecter d'abord.");

  if (router.currentRoute.value.path !== '/login') {
    await router.push({
      path: '/login',
      query: { redirect: router.currentRoute.value.fullPath },
    });
  }
};
