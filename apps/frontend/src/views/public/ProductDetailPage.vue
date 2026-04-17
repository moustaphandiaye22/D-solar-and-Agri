<template>
  <div class="mx-auto max-w-6xl">
    <!-- Back Button -->
    <div class="mb-6">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour
      </button>
    </div>

    <div class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <img :src="product.image" :alt="product.name" class="h-[480px] w-full rounded-2xl object-cover" />
      </div>

      <div class="flex flex-col">
        <div class="mb-6 space-y-4">
          <span class="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.2 text-xs font-bold text-brand-700 uppercase tracking-wider">
            <component :is="categoryIcon" class="h-3.5 w-3.5" />
            {{ product.category }}
          </span>
          <h1 class="font-display text-4xl font-extrabold text-slate-900">{{ product.name }}</h1>
          <p class="text-base leading-relaxed text-slate-500">
            Solution solaire haute technologie optimisée pour les climats africains. Ce produit offre une efficacité énergétique maximale avec une installation simplifiée pour les foyers et les entreprises.
          </p>
        </div>

        <div class="mb-8 grid gap-4 sm:grid-cols-3">
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <BanknoteIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Prix</p>
            <p class="mt-1 text-xl font-extrabold text-slate-900">{{ formatPrice(product.price) }}</p>
            <p class="text-[10px] font-bold text-slate-500">FCFA</p>
          </div>
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <ZapIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Puissance</p>
            <p class="mt-1 text-xl font-extrabold text-slate-900">{{ product.wattage }}</p>
            <p class="text-[10px] font-bold text-slate-500">Watts</p>
          </div>
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <ShieldCheckIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Garantie</p>
            <p class="mt-1 text-xl font-extrabold text-slate-900">2 ans</p>
            <p class="text-[10px] font-bold text-slate-500 text-emerald-600">Incluse</p>
          </div>
        </div>

        <div class="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div class="flex items-center gap-2">
             <InfoIcon class="h-4 w-4 text-brand-600" />
             <h2 class="text-sm font-bold text-slate-900">Points clés</h2>
          </div>
          <ul class="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-xs font-medium text-slate-600">
            <li class="flex items-center gap-2">
              <CheckIcon class="h-3.5 w-3.5 text-emerald-500" />
              Rendement élevé > 20%
            </li>
            <li class="flex items-center gap-2">
              <CheckIcon class="h-3.5 w-3.5 text-emerald-500" />
              Résistant à la chaleur
            </li>
            <li class="flex items-center gap-2">
              <CheckIcon class="h-3.5 w-3.5 text-emerald-500" />
              Support technique Sénégal
            </li>
            <li class="flex items-center gap-2">
              <CheckIcon class="h-3.5 w-3.5 text-emerald-500" />
              Installation rapide
            </li>
          </ul>
        </div>

        <div class="mt-auto flex gap-4">
          <button
            class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-brand-700 shadow-lg shadow-brand-100"
            @click="addToCart"
          >
            <ShoppingCartIcon class="h-5 w-5" />
            Ajouter au panier
          </button>
          <button class="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-rose-600">
            <HeartIcon class="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- Reviews Section -->
    <section class="mt-16 rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex items-center justify-between mb-8">
        <h2 class="font-display text-2xl font-extrabold text-slate-900">Avis clients</h2>
        <div class="flex items-center gap-1.5 text-amber-500">
          <StarIcon v-for="i in 5" :key="i" class="h-4 w-4 fill-current" />
          <span class="ml-1 text-sm font-bold text-slate-900">4.8 (24 avis)</span>
        </div>
      </div>

      <div class="grid gap-6 md:grid-cols-2">
        <div v-for="review in reviews" :key="review.id" class="rounded-2xl border border-slate-100 bg-slate-50 p-6 transition hover:bg-white hover:shadow-md">
          <div class="mb-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 flex items-center justify-center rounded-full bg-brand-100 text-brand-700 font-bold text-sm">
                {{ review.author?.firstName?.charAt(0) ?? 'C' }}
              </div>
              <div>
                <p class="text-sm font-bold text-slate-900">{{ review.author?.firstName ?? 'Client vérifié' }}</p>
                <div class="flex text-amber-400">
                  <StarIcon v-for="i in 5" :key="i" class="h-3 w-3" :class="{ 'fill-current text-amber-500': i <= (review.rating ?? 5) }" />
                </div>
              </div>
            </div>
          </div>
          <p class="text-sm leading-relaxed text-slate-600 italic">"{{ review.comment }}"</p>
        </div>
        
        <div v-if="!reviews.length" class="col-span-2 py-12 text-center text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          Aucun avis pour ce produit pour le moment.
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeftIcon,
  ZapIcon,
  BanknoteIcon,
  ShieldCheckIcon,
  CheckIcon,
  ShoppingCartIcon,
  HeartIcon,
  StarIcon,
  InfoIcon,
  SunIcon,
  BatteryIcon,
  MonitorIcon,
  BoxIcon,
} from 'lucide-vue-next';
import { featuredProducts } from '../../data/mock';
import { fetchProduct } from '../../services/products';
import { fetchReviewsByProduct } from '../../services/reviews';
import { useCartStore } from '../../stores/cart';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const productState = ref(featuredProducts.find((item) => item.id === route.params.id) ?? featuredProducts[0]);
const reviews = ref<Array<any>>([]);
const product = computed(() => productState.value);

const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);

const categoryIcon = computed(() => {
  const cat = product.value.category?.toLowerCase();
  if (cat === 'panel') return SunIcon;
  if (cat === 'battery') return BatteryIcon;
  if (cat === 'inverter') return MonitorIcon;
  return BoxIcon;
});

const addToCart = () => {
  cart.add({
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    quantity: 1,
  });
};

onMounted(async () => {
  const id = String(route.params.id);
  try {
    const data = await fetchProduct(id);
    if (data) {
      productState.value = {
        id: data.id,
        name: data.name,
        category: data.category,
        price: Number(data.price),
        wattage: Number(data.wattage),
        image: data.imageUrl || featuredProducts[0].image,
      };
    }
    const reviewsData = await fetchReviewsByProduct(id);
    reviews.value = Array.isArray(reviewsData) ? reviewsData : (reviewsData?.data ?? []);
  } catch {
    // Fallback already handled by productState initial value
  }
});
</script>
