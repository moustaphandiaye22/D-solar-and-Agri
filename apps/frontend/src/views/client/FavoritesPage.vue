<template>
  <div class="mx-auto max-w-5xl">
    <!-- Header -->
    <div class="mb-10">
      <p class="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 mb-2">Mes Favoris</p>
      <h1 class="font-display text-4xl font-extrabold text-slate-900">
        Liste de souhaits
        <span v-if="favorites.count > 0" class="ml-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-sm font-black text-rose-600">
          {{ favorites.count }}
        </span>
      </h1>
    </div>

    <!-- Empty State -->
    <div v-if="!favorites.items.length" class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-28 text-center">
      <div class="h-20 w-20 rounded-3xl bg-slate-50 flex items-center justify-center mb-6 border border-slate-100">
        <HeartIcon class="h-10 w-10 text-slate-200" />
      </div>
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Aucun favori pour l'instant</h2>
      <p class="text-slate-500 font-medium mb-8 max-w-sm">
        Explorez notre catalogue et cliquez sur le cœur pour sauvegarder vos produits préférés.
      </p>
      <RouterLink
        to="/products"
        class="flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-brand-700 shadow-xl shadow-brand-200 active:scale-95"
      >
        <ZapIcon class="h-5 w-5" />
        Découvrir le catalogue
      </RouterLink>
    </div>

    <!-- Favorites Grid -->
    <div v-else>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="item in favorites.items"
          :key="item.id"
          class="group relative rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm transition hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1"
        >
          <!-- Image -->
          <div class="relative h-48 overflow-hidden bg-slate-50">
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.name"
              class="h-full w-full object-cover group-hover:scale-105 transition duration-500"
              @error="(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400' }"
            />
            <div v-else class="h-full w-full flex items-center justify-center">
              <SunIcon class="h-14 w-14 text-slate-100" />
            </div>
            <!-- Remove from favorites -->
            <button
              @click="favorites.remove(item.id)"
              class="absolute right-3 top-3 h-9 w-9 flex items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-md backdrop-blur-sm transition hover:bg-rose-50 hover:scale-110 active:scale-90"
              title="Retirer des favoris"
            >
              <HeartIcon class="h-5 w-5 fill-current" />
            </button>
          </div>

          <!-- Content -->
          <div class="p-5">
            <span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
              {{ item.category ?? '—' }}
            </span>
            <h3 class="mt-2.5 text-base font-extrabold text-slate-900 group-hover:text-brand-600 transition line-clamp-1">
              {{ item.name }}
            </h3>
            <div class="mt-2 flex items-center justify-between">
              <p v-if="!isKitProduct(item)" class="text-lg font-black text-slate-900 tabular-nums">
                {{ formatPrice(item.price) }}
                <span class="text-xs font-medium text-slate-400">FCFA</span>
              </p>
              <p v-else class="text-xs font-bold leading-snug text-slate-600">Prix sur devis</p>
              <p v-if="item.wattage" class="text-xs font-bold text-slate-400">{{ item.wattage }}W</p>
            </div>

            <!-- Actions -->
            <div class="mt-4 flex items-center gap-2">
              <button
                v-if="!isKitProduct(item)"
                @click="addToCart(item)"
                class="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700 active:scale-95"
              >
                <ShoppingCartIcon class="h-4 w-4" />
                Ajouter au panier
              </button>
              <a
                v-else
                :href="getKitQuoteWhatsAppUrl(item.name, settingsStore.company.whatsapp)"
                target="_blank"
                rel="noopener"
                class="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-95"
              >
                <MessageCircleIcon class="h-4 w-4" />
                Devis WhatsApp
              </a>
              <RouterLink
                :to="`/products/${item.id}`"
                class="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-brand-200 hover:text-brand-600 transition"
              >
                <ArrowRightIcon class="h-4 w-4" />
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Clear All -->
      <div class="mt-10 text-center">
        <button
          @click="favorites.clear()"
          class="text-xs font-bold text-slate-400 hover:text-rose-500 transition uppercase tracking-widest"
        >
          Vider la liste de souhaits
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { HeartIcon, ZapIcon, SunIcon, ShoppingCartIcon, ArrowRightIcon, MessageCircleIcon } from 'lucide-vue-next';
import { useFavoritesStore } from '../../stores/favorites';
import { useCartStore } from '../../stores/cart';
import { useSettingsStore } from '../../stores/settings';
import { useToastStore } from '../../stores/toast';
import { formatNumber as formatPrice } from '../../utils/format';
import { getKitQuoteWhatsAppUrl, isKitProduct } from '../../utils/product-quotes';

const favorites = useFavoritesStore();
const cart = useCartStore();
const settingsStore = useSettingsStore();
const toast = useToastStore();

const addToCart = (
  item: {
    id: string;
    name: string;
    price: number;
    image?: string;
    category?: string;
  },
) => {
  if (isKitProduct(item)) {
    toast.info('Les kits sont disponibles uniquement sur devis.');
    return;
  }

  cart.add({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image ?? undefined,
    quantity: 1,
  });
  toast.success(`${item.name} ajouté au panier !`);
};
</script>
