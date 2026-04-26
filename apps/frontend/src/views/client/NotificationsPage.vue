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
      <div v-if="store.loading" class="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
        <svg class="h-8 w-8 animate-spin text-brand-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <p class="text-sm font-medium italic">Chargement des notifications…</p>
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
          class="px-6 py-5 transition"
          :class="[
            notification.readAt ? 'bg-white' : 'bg-brand-50/40 hover:bg-brand-50',
            !notification.readAt ? 'cursor-pointer' : ''
          ]"
          @click="!notification.readAt && markRead(notification.id)"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-sm font-extrabold text-slate-900">{{ notification.subject }}
                <span v-if="!notification.readAt" class="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-700">Nouveau</span>
              </p>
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
const markRead = async (id: string) => {
  await store.markRead(id);
};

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
