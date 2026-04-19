import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

type FavoriteItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
  wattage?: number;
};

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<FavoriteItem[]>(
    JSON.parse(localStorage.getItem('favorites') ?? '[]')
  );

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
    localStorage.setItem('favorites', JSON.stringify(items.value));
  };

  const remove = (id: string) => {
    items.value = items.value.filter((i) => i.id !== id);
    localStorage.setItem('favorites', JSON.stringify(items.value));
  };

  const clear = () => {
    items.value = [];
    localStorage.removeItem('favorites');
  };

  return { items, isFavorite, count, toggle, remove, clear };
});
