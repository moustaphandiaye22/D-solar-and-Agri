<template>
  <article
    class="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card-hover"
  >
    <!-- Image -->
    <RouterLink :to="`/products/${product.id}`" class="relative block shrink-0 overflow-hidden bg-slate-100">
      <img
        :src="product.image || 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80'"
        :alt="product.name"
        class="h-52 w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        loading="lazy"
        @error="onImgError"
      />
      <!-- Category badge -->
      <div class="absolute left-3 top-3">
        <span class="flex items-center gap-1.5 rounded-lg border border-white/50 bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest shadow-sm"
              :class="categoryColor">
          <component :is="categoryIcon" class="h-3 w-3" />
          {{ categoryLabel }}
        </span>
      </div>
      <!-- Wattage badge -->
      <div class="absolute right-3 top-3">
        <span class="flex items-center gap-1 rounded-lg bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
          <ZapIcon class="h-2.5 w-2.5" />
          {{ product.wattage }}W
        </span>
      </div>
    </RouterLink>

    <!-- Content -->
    <div class="flex flex-1 flex-col p-5">
      <RouterLink :to="`/products/${product.id}`" class="mb-auto">
        <h3 class="line-clamp-2 text-sm font-bold leading-snug text-slate-900 transition hover:text-brand-600">
          {{ product.name }}
        </h3>
        <p class="mt-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Neuf · Garanti · En stock
        </p>
      </RouterLink>

      <div class="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
        <!-- Price -->
        <div>
          <p class="text-[9px] font-black uppercase tracking-widest text-slate-400">Prix TTC</p>
          <p class="mt-0.5 font-display text-xl font-black tabular-nums text-slate-900">
            {{ formatPrice(product.price) }}
            <span class="text-[10px] font-bold text-slate-400">FCFA</span>
          </p>
        </div>

        <!-- Add to cart -->
        <button
          @click.prevent="handleAddToCart"
          :disabled="added"
          :title="added ? 'Ajouté !' : 'Ajouter au panier'"
          class="flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-sm transition-all duration-200 active:scale-95 disabled:cursor-default"
          :class="added ? 'bg-brand-500' : 'bg-slate-900 hover:bg-brand-600'"
        >
          <CheckIcon v-if="added" class="h-4 w-4" />
          <ShoppingCartIcon v-else class="h-4 w-4" />
          <span class="text-[11px] font-extrabold">{{ added ? 'Ajouté !' : 'Panier' }}</span>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ZapIcon,
  SunIcon,
  BatteryIcon,
  MonitorIcon,
  BoxIcon,
  ShoppingCartIcon,
  CheckIcon,
} from 'lucide-vue-next';
import { useCartStore } from '../stores/cart';
import type { Product } from '../types/models';
import { formatNumber as formatPrice } from '../utils/format';

const props = defineProps<{
  product: Pick<
    Product,
    'id' | 'name' | 'category' | 'price' | 'wattage' | 'image'
  >;
}>();

const cart = useCartStore();
const added = ref(false);

const categoryIcon = computed(() => {
  const cat = props.product.category?.toLowerCase();
  if (cat === 'panel')   return SunIcon;
  if (cat === 'battery') return BatteryIcon;
  if (cat === 'inverter') return MonitorIcon;
  return BoxIcon;
});

const categoryLabel = computed(() => {
  const cat = props.product.category?.toLowerCase();
  if (cat === 'panel')   return 'Panneau';
  if (cat === 'battery') return 'Batterie';
  if (cat === 'inverter') return 'Onduleur';
  if (cat === 'kit')     return 'Kit';
  return props.product.category ?? '—';
});

const categoryColor = computed(() => {
  const cat = props.product.category?.toLowerCase();
  if (cat === 'panel')   return 'text-amber-700';
  if (cat === 'battery') return 'text-emerald-700';
  if (cat === 'inverter') return 'text-blue-700';
  return 'text-slate-700';
});

const handleAddToCart = () => {
  if (added.value) return;
  cart.add({
    id: props.product.id,
    name: props.product.name,
    price: props.product.price,
    quantity: 1,
    image: props.product.image ?? undefined,
  });
  added.value = true;
  setTimeout(() => { added.value = false; }, 1800);
};

const onImgError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80';
};
</script>
