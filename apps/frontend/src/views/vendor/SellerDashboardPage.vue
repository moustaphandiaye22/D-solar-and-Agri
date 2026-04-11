<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-4 rounded-[2rem] bg-white p-8 shadow-soft md:flex-row md:items-center md:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.3em] text-brand-700">Espace vendeur</p>
        <h1 class="mt-2 font-display text-3xl font-extrabold">Pilotage boutique et stock</h1>
      </div>
      <button class="rounded-2xl bg-brand-500 px-5 py-3 font-bold text-white" @click="showForm = !showForm">Ajouter un produit</button>
    </section>
    <section v-if="showForm" class="rounded-[2rem] bg-white p-8 shadow-soft">
      <h2 class="text-xl font-bold">Nouveau produit</h2>
      <form class="mt-6 grid gap-4 md:grid-cols-2" @submit.prevent="submitProduct">
        <input v-model="form.name" type="text" placeholder="Nom du produit" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2" />
        <textarea v-model="form.description" placeholder="Description" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2"></textarea>
        <select v-model="form.category" class="rounded-2xl border border-slate-200 px-4 py-3">
          <option value="panel">Panneau</option>
          <option value="battery">Batterie</option>
          <option value="inverter">Onduleur</option>
          <option value="kit">Kit</option>
        </select>
        <input v-model.number="form.wattage" type="number" placeholder="Puissance" class="rounded-2xl border border-slate-200 px-4 py-3" />
        <input v-model.number="form.price" type="number" placeholder="Prix" class="rounded-2xl border border-slate-200 px-4 py-3" />
        <input v-model.number="form.stock" type="number" placeholder="Stock" class="rounded-2xl border border-slate-200 px-4 py-3" />
        <input v-model="form.imageUrl" type="url" placeholder="Image URL Cloudinary" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2" />
        <button class="rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white md:col-span-2">Publier</button>
      </form>
    </section>
    <div class="grid gap-6 xl:grid-cols-3">
      <div class="rounded-[2rem] bg-ink p-6 text-white shadow-soft">
        <p class="text-sm text-slate-300">CA mensuel</p>
        <p class="mt-3 text-4xl font-extrabold">{{ revenueLabel }}</p>
      </div>
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <p class="text-sm text-slate-500">Produits actifs</p>
        <p class="mt-3 text-4xl font-extrabold">{{ products.length }}</p>
      </div>
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <p class="text-sm text-slate-500">Alertes stock</p>
        <p class="mt-3 text-4xl font-extrabold">{{ lowStockCount }}</p>
      </div>
    </div>
    <section class="rounded-[2rem] bg-white p-8 shadow-soft">
      <h2 class="text-xl font-bold">Gestion produits</h2>
      <div class="mt-6 overflow-hidden rounded-2xl border border-slate-100">
        <table class="min-w-full divide-y divide-slate-100 text-left text-sm">
          <thead class="bg-slate-50">
            <tr>
              <th class="px-4 py-3 font-semibold">Produit</th>
              <th class="px-4 py-3 font-semibold">Categorie</th>
              <th class="px-4 py-3 font-semibold">Stock</th>
              <th class="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product.id" class="border-t border-slate-100">
              <td class="px-4 py-3 font-medium">{{ product.name }}</td>
              <td class="px-4 py-3">{{ product.category }}</td>
              <td class="px-4 py-3">{{ product.stock }}</td>
              <td class="px-4 py-3">{{ product.isApproved ? 'Publie' : 'En attente' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { featuredProducts } from '../../data/mock';
import { createProduct, fetchMyProducts } from '../../services/products';

const showForm = ref(false);
const products = ref<Array<any>>([]);
const form = reactive({
  name: '',
  description: '',
  category: 'kit' as 'panel' | 'battery' | 'inverter' | 'kit',
  wattage: 5000,
  price: 250000,
  stock: 10,
  imageUrl: '',
});

const lowStockCount = computed(() => products.value.filter((product) => Number(product.stock) <= 10).length);
const revenueLabel = computed(() => {
  const total = products.value.reduce((sum, product) => sum + Number(product.price || 0), 0);
  return `${new Intl.NumberFormat('fr-FR').format(total)} FCFA`;
});

const loadProducts = async () => {
  try {
    const response = await fetchMyProducts();
    products.value = response.length ? response : featuredProducts.map((product) => ({
      ...product,
      stock: 18,
      isApproved: true,
    }));
  } catch {
    products.value = featuredProducts.map((product) => ({
      ...product,
      stock: 18,
      isApproved: true,
    }));
  }
};

const submitProduct = async () => {
  const created = await createProduct({
    ...form,
    specs: [],
  });
  products.value = [created, ...products.value];
  showForm.value = false;
};

onMounted(() => {
  void loadProducts();
});
</script>
