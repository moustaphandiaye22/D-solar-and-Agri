export const STORAGE_KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  authUser: 'authUser',
  cart: 'cartItems',
  favorites: 'favorites',
} as const;

const getStorage = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage;
};

export const getStorageItem = (key: string) => getStorage()?.getItem(key) ?? null;

export const setStorageItem = (key: string, value: string) => {
  getStorage()?.setItem(key, value);
};

export const removeStorageItem = (key: string) => {
  getStorage()?.removeItem(key);
};

export const readStorageJson = <T>(key: string, fallback: T): T => {
  const rawValue = getStorageItem(key);
  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return fallback;
  }
};

export const writeStorageJson = (key: string, value: unknown) => {
  setStorageItem(key, JSON.stringify(value));
};
