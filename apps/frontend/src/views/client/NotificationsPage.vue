<template>
  <div class="mx-auto max-w-4xl space-y-8">
    <header class="flex items-center justify-between">
      <div>
        <p class="section-label mb-2">Centre de notifications</p>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Mes notifications</h1>
      </div>
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-card">
        <BellIcon class="h-6 w-6 text-slate-400" />
      </div>
    </header>

    <section class="rounded-3xl border border-slate-200 bg-white shadow-card">
      <div v-if="store.loading" class="flex items-center justify-center py-20 text-slate-400">
        Chargement des notifications...
      </div>

      <div v-else-if="!store.items.length" class="py-20 text-center">
        <BellOffIcon class="mx-auto mb-4 h-12 w-12 text-slate-200" />
        <p class="font-bold text-slate-700">Aucune notification pour le moment</p>
        <p class="mt-1 text-sm text-slate-400">Les confirmations de commande et de paiement apparaîtront ici.</p>
      </div>

      <div v-else class="divide-y divide-slate-100">
        <article
          v-for="notification in store.items"
          :key="notification.id"
          class="px-6 py-5"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-extrabold text-slate-900">{{ notification.subject }}</p>
              <p class="mt-1 text-sm leading-relaxed text-slate-600">{{ notification.message }}</p>
              <p class="mt-2 text-xs font-medium text-slate-400">{{ formatDate(notification.createdAt) }}</p>
            </div>
            <span class="rounded-full bg-brand-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-brand-700">
              {{ notification.channel }}
            </span>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { BellIcon, BellOffIcon } from 'lucide-vue-next';
import { useNotificationsStore } from '../../stores/notifications';
import { formatDate as formatLocaleDate } from '../../utils/format';

const store = useNotificationsStore();

const formatDate = (value: string) =>
  formatLocaleDate(value, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

onMounted(async () => {
  await store.hydrate();
});
</script>
