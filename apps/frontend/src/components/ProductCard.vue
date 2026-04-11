<template>
  <article class="glass-card overflow-hidden rounded-3xl border border-white/70 shadow-soft transition hover:-translate-y-1">
    <img :src="product.image" :alt="product.name" class="h-52 w-full object-cover" />
    <div class="space-y-3 p-5">
      <div class="flex items-center justify-between">
        <span class="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{{ product.category }}</span>
        <span class="text-xs text-slate-500">{{ product.wattage }} W</span>
      </div>
      <h3 class="text-lg font-bold">{{ product.name }}</h3>
      <p class="text-sm text-slate-500">Concu pour les besoins residentiels et professionnels.</p>
      <div class="flex items-center justify-between">
        <span class="text-lg font-extrabold text-slate-900">{{ formatPrice(product.price) }} FCFA</span>
        <RouterLink :to="`/products/${product.id}`" class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
          Voir
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{
  product: {
    id: string;
    name: string;
    category: string;
    price: number;
    wattage: number;
    image: string;
  };
}>();

const formatPrice = (value: number) =>
  new Intl.NumberFormat('fr-FR').format(value);
</script>
