<template>
  <article
    class="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:border-brand-100"
  >
    <!-- Product image -->
    <RouterLink :to="`/products/${product.id}`" class="relative block overflow-hidden bg-slate-50">
      <img
        :src="product.image"
        :alt="product.name"
        class="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
        @error="onImgError"
      />
      <!-- Category Badge -->
      <div class="absolute left-3 top-3">
        <span class="flex items-center gap-1 rounded-lg bg-white/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-extrabold text-brand-700 shadow-sm uppercase tracking-widest border border-slate-100">
          <component :is="categoryIcon" class="h-3 w-3" />
          {{ product.category }}
        </span>
      </div>
    </RouterLink>

    <!-- Content -->
    <div class="p-5">
      <RouterLink :to="`/products/${product.id}`" class="block">
        <div class="h-10 mb-2">
          <h3 class="text-sm font-bold leading-tight text-slate-900 line-clamp-2 hover:text-brand-600 transition">{{ product.name }}</h3>
        </div>
        
        <div class="flex items-center gap-3 mb-5">
          <div class="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 border border-amber-100/50">
            <ZapIcon class="h-2.5 w-2.5 text-amber-600" />
            <span class="text-[10px] font-bold text-amber-700">{{ product.wattage }}W</span>
          </div>
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Neuf • Garanti</p>
        </div>
      </RouterLink>

      <div class="flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <p class="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Prix total</p>
          <p class="text-lg font-black text-slate-900 tabular-nums">
            {{ formatPrice(product.price) }} 
            <span class="text-[10px] font-bold text-slate-400 ml-0.5">FCFA</span>
          </p>
        </div>

        <div class="flex gap-2">
          <!-- Direct Add to Cart Button -->
          <button 
            @click="handleAddToCart"
            class="flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-3 text-white transition duration-200 hover:bg-brand-600 active:scale-95 shadow-lg shadow-slate-100 group/btn"
            title="Ajouter au panier"
          >
            <ShoppingCartIcon class="h-4 w-4 transition group-hover/btn:scale-110" />
            <span v-if="added" class="text-[10px] font-bold">Ajouté !</span>
          </button>
        </div>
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
  ShoppingCartIcon
} from 'lucide-vue-next';
import { useCartStore } from '../stores/cart';

const props = defineProps<{
  product: {
    id: string;
    name: string;
    category: string;
    price: number;
    wattage: number;
    image: string;
  };
}>();

const cart = useCartStore();
const added = ref(false);

const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);

const categoryIcon = computed(() => {
  const cat = props.product.category?.toLowerCase();
  if (cat === 'panel') return SunIcon;
  if (cat === 'battery') return BatteryIcon;
  if (cat === 'inverter') return MonitorIcon;
  return BoxIcon;
});

const handleAddToCart = () => {
  cart.add({
    id: props.product.id,
    name: props.product.name,
    price: props.product.price,
    quantity: 1,
  });
  
  // Feedback
  added.value = true;
  setTimeout(() => { added.value = false; }, 1500);
};

const onImgError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80';
};
</script>
