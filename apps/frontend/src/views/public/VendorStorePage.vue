<template>
  <div class="space-y-10">
    <section class="glass-card rounded-[2.5rem] border border-white/70 p-8 shadow-soft">
      <p class="text-sm font-semibold uppercase tracking-[0.3em] text-brand-700">Boutique vendeur</p>
      <h1 class="mt-3 font-display text-4xl font-extrabold">{{ vendor.storeName }}</h1>
      <p class="mt-4 max-w-3xl text-slate-600">
        {{ vendor.description }}
      </p>
    </section>
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import ProductCard from '../../components/ProductCard.vue';
import { featuredProducts } from '../../data/mock';
import { fetchVendorById } from '../../services/vendors';

const route = useRoute();
const vendor = reactive({
  storeName: 'Sahel Solar Pro',
  description:
    'Vendeur verifie specialise dans les kits residentiels, solutions agricoles et onduleurs hybrides pour zones a reseau instable.',
});
const products = ref(featuredProducts);

onMounted(async () => {
  try {
    const data = await fetchVendorById(String(route.params.id));
    if (data) {
      vendor.storeName = data.storeName ?? vendor.storeName;
      vendor.description = data.description ?? vendor.description;
      if (Array.isArray(data.products) && data.products.length) {
        products.value = data.products.map((product: any) => ({
          id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          wattage: Number(product.wattage),
          image: product.imageUrl || featuredProducts[0].image,
        }));
      }
    }
  } catch {
    products.value = featuredProducts;
  }
});
</script>
