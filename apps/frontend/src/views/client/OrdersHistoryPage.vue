<template>
  <div class="rounded-[2rem] bg-white p-8 shadow-soft">
    <h1 class="font-display text-3xl font-extrabold">Historique des commandes</h1>
    <div class="mt-8 space-y-4">
      <div v-for="order in orders" :key="order.id" class="flex items-center justify-between rounded-2xl border border-slate-100 p-5">
        <div>
          <p class="font-bold">Commande #{{ order.id }}</p>
          <p class="text-sm text-slate-500">{{ order.items?.[0]?.name ?? 'Commande solaire' }}</p>
        </div>
        <span class="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{{ order.status }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchMyOrders } from '../../services/orders';

const orders = ref<Array<Record<string, any>>>([]);

onMounted(async () => {
  try {
    orders.value = await fetchMyOrders();
  } catch {
    orders.value = [];
  }
});
</script>
