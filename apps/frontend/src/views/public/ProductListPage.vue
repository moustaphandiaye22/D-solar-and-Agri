<template>
  <div class="grid gap-8 lg:grid-cols-[300px_1fr]">
    <aside class="glass-card h-fit rounded-[2rem] border border-white/70 p-6 shadow-soft">
      <h1 class="font-display text-2xl font-extrabold">Filtres produits</h1>
      <div class="mt-6 space-y-5">
        <div>
          <label class="text-sm font-semibold text-slate-700">Categorie</label>
          <select class="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3">
            <option>Toutes</option>
            <option>Panneaux</option>
            <option>Batteries</option>
            <option>Onduleurs</option>
            <option>Kits</option>
          </select>
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Puissance minimale</label>
          <input type="range" min="100" max="10000" class="mt-3 w-full" />
        </div>
        <div>
          <label class="text-sm font-semibold text-slate-700">Budget</label>
          <input type="range" min="100000" max="3000000" class="mt-3 w-full" />
        </div>
      </div>
    </aside>
    <section>
      <SectionHeader
        eyebrow="Catalogue"
        title="Solutions solaires pour tous les usages"
        description="Comparez les prix, la puissance et les usages avant d'ajouter au panier."
      />
      <p v-if="loading" class="mb-4 text-sm text-slate-500">Chargement des produits...</p>
      <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <ProductCard v-for="product in products" :key="product.id" :product="product" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ProductCard from '../../components/ProductCard.vue';
import SectionHeader from '../../components/SectionHeader.vue';
import { featuredProducts } from '../../data/mock';
import { fetchProducts } from '../../services/products';

const loading = ref(false);
const products = ref(featuredProducts);

onMounted(async () => {
  loading.value = true;
  try {
    const response = await fetchProducts();
    if (response.data?.length) {
      products.value = response.data.map((product: Record<string, unknown>) => ({
        id: String(product.id),
        name: String(product.name),
        category: String(product.category),
        price: Number(product.price),
        wattage: Number(product.wattage),
        image: String(product.imageUrl || featuredProducts[0].image),
      }));
    }
  } finally {
    loading.value = false;
  }
});
</script>
