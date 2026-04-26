import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  readStorageJson,
  removeStorageItem,
  STORAGE_KEYS,
  writeStorageJson,
} from '../lib/storage';

type FavoriteItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
  wattage?: number;
};

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<FavoriteItem[]>(readStorageJson(STORAGE_KEYS.favorites, [] as FavoriteItem[]));

  const isFavorite = computed(() => (id: string) =>
    items.value.some((item) => item.id === id)
  );

  const count = computed(() => items.value.length);

  const toggle = (product: FavoriteItem) => {
    const index = items.value.findIndex((i) => i.id === product.id);
    if (index >= 0) {
      items.value.splice(index, 1);
    } else {
      items.value.push(product);
    }
    if (!items.value.length) {
      removeStorageItem(STORAGE_KEYS.favorites);
      return;
    }

    writeStorageJson(STORAGE_KEYS.favorites, items.value);
  };

  const remove = (id: string) => {
    items.value = items.value.filter((i) => i.id !== id);
    if (!items.value.length) {
      removeStorageItem(STORAGE_KEYS.favorites);
      return;
    }

    writeStorageJson(STORAGE_KEYS.favorites, items.value);
  };

  const clear = () => {
    items.value = [];
    removeStorageItem(STORAGE_KEYS.favorites);
  };

  return { items, isFavorite, count, toggle, remove, clear };
});
