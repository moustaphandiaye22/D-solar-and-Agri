<template>
  <div class="space-y-8">
    <h1 class="font-display text-3xl font-extrabold">Administration</h1>
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <p class="text-sm text-slate-500">Utilisateurs</p>
        <p class="mt-3 text-4xl font-extrabold">{{ stats.users }}</p>
      </div>
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <p class="text-sm text-slate-500">Vendeurs</p>
        <p class="mt-3 text-4xl font-extrabold">{{ stats.vendors }}</p>
      </div>
      <div class="rounded-[2rem] bg-white p-6 shadow-soft">
        <p class="text-sm text-slate-500">Produits en attente</p>
        <p class="mt-3 text-4xl font-extrabold">{{ stats.pendingProducts }}</p>
      </div>
      <div class="rounded-[2rem] bg-ink p-6 text-white shadow-soft">
        <p class="text-sm text-slate-300">Ventes mensuelles</p>
        <p class="mt-3 text-4xl font-extrabold">{{ stats.revenue }}</p>
      </div>
    </div>
    <section class="rounded-[2rem] bg-white p-8 shadow-soft">
      <h2 class="text-xl font-bold">Moderation produits</h2>
      <div class="mt-6 space-y-4">
        <div class="flex items-center justify-between rounded-2xl border border-slate-100 p-5">
          <div>
            <p class="font-bold">Kit agricole 7.5 kW</p>
            <p class="text-sm text-slate-500">Soumis par SunFarm Tech</p>
          </div>
          <div class="flex gap-3">
            <button class="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">Approuver</button>
            <button class="rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700">Rejeter</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { api } from '../../lib/axios';

const stats = reactive({
  users: 0,
  vendors: 0,
  pendingProducts: 0,
  revenue: '0 FCFA',
});

onMounted(async () => {
  try {
    const [usersRes, vendorsRes, productsRes, ordersRes] = await Promise.all([
      api.get('/users'),
      api.get('/vendors'),
      api.get('/products'),
      api.get('/orders'),
    ]);
    stats.users = usersRes.data.length ?? usersRes.data?.meta?.total ?? 0;
    stats.vendors = vendorsRes.data.meta?.total ?? vendorsRes.data.length ?? 0;
    const products = productsRes.data.data ?? productsRes.data;
    stats.pendingProducts = products.filter((product: Record<string, unknown>) => !product.isApproved).length;
    const orders = ordersRes.data.data ?? ordersRes.data;
    const revenue = orders.reduce((sum: number, order: Record<string, unknown>) => sum + Number(order.totalAmount || 0), 0);
    stats.revenue = `${new Intl.NumberFormat('fr-FR').format(revenue)} FCFA`;
  } catch {
    stats.users = 0;
  }
});
</script>
