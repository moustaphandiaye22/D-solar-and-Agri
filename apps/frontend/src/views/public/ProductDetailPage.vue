<template>
  <div class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
    <div class="glass-card rounded-[2rem] border border-white/70 p-5 shadow-soft">
      <img :src="product.image" :alt="product.name" class="h-[420px] w-full rounded-[1.5rem] object-cover" />
    </div>
    <div class="space-y-6">
      <span class="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">{{ product.category }}</span>
      <h1 class="font-display text-4xl font-extrabold text-slate-900">{{ product.name }}</h1>
      <p class="text-lg leading-8 text-slate-600">
        Solution optimisee pour les foyers et installations commerciales recherchant autonomie, fiabilite et suivi simplifie.
      </p>
      <div class="grid gap-4 rounded-[2rem] bg-white p-6 shadow-soft sm:grid-cols-3">
        <div>
          <p class="text-sm text-slate-500">Prix</p>
          <p class="mt-2 text-2xl font-extrabold">{{ formatPrice(product.price) }} FCFA</p>
        </div>
        <div>
          <p class="text-sm text-slate-500">Puissance</p>
          <p class="mt-2 text-2xl font-extrabold">{{ product.wattage }} W</p>
        </div>
        <div>
          <p class="text-sm text-slate-500">Stock</p>
          <p class="mt-2 text-2xl font-extrabold">Disponible</p>
        </div>
      </div>
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <h2 class="text-lg font-bold">Caracteristiques</h2>
        <ul class="mt-4 space-y-3 text-sm text-slate-600">
          <li>Rendement eleve adapte aux fortes chaleurs</li>
          <li>Compatibilite Mobile Money pour achat rapide</li>
          <li>Support vendeur, garantie et service apres-vente</li>
        </ul>
      </div>
      <button class="rounded-2xl bg-brand-500 px-6 py-3 font-bold text-white" @click="addToCart()">
        Ajouter au panier
      </button>
    </div>
  </div>
  <section class="mt-10 rounded-[2rem] bg-white p-8 shadow-soft">
    <h2 class="text-xl font-bold">Avis clients</h2>
    <div class="mt-6 space-y-4">
      <div v-for="review in reviews" :key="review.id" class="rounded-2xl border border-slate-100 p-4">
        <div class="flex items-center justify-between">
          <p class="font-bold">{{ review.author?.firstName ?? 'Client' }}</p>
          <p class="text-sm text-amber-600">{{ review.rating }}/5</p>
        </div>
        <p class="mt-2 text-sm text-slate-600">{{ review.comment }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { featuredProducts } from '../../data/mock';
import { fetchProduct } from '../../services/products';
import { fetchReviewsByProduct } from '../../services/reviews';
import { useCartStore } from '../../stores/cart';

const route = useRoute();
const cart = useCartStore();
const productState = ref(featuredProducts.find((item) => item.id === route.params.id) ?? featuredProducts[0]);
const reviews = ref<Array<any>>([]);
const product = computed(() => productState.value);
const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);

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
    reviews.value = await fetchReviewsByProduct(id);
  } catch {
    productState.value = featuredProducts.find((item) => item.id === route.params.id) ?? featuredProducts[0];
    reviews.value = [];
  }
});
</script>
