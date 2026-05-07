<template>
  <div class="mx-auto max-w-7xl">
    <AdminNav />

    <header class="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div class="mb-2 flex items-center gap-2 text-slate-500">
          <MailIcon class="h-4 w-4" />
          <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Administration</p>
        </div>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Messages de contact</h1>
        <p class="mt-2 text-sm text-slate-500">Demandes reçues depuis le formulaire public.</p>
      </div>
      <button
        @click="loadMessages"
        class="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-brand-200 hover:text-brand-700"
      >
        Actualiser
      </button>
    </header>

    <div class="mb-6 grid gap-4 md:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 bg-white p-5">
        <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Total messages</p>
        <p class="mt-2 text-3xl font-extrabold text-slate-900">{{ messages.length }}</p>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 md:col-span-2">
        <label class="relative block">
          <SearchIcon class="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="text"
            placeholder="Rechercher par nom, email, sujet ou message..."
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
          />
        </label>
      </div>
    </div>

    <section class="rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="flex items-center justify-center py-24">
        <Loader2Icon class="h-8 w-8 animate-spin text-brand-500" />
      </div>

      <div v-else-if="!filteredMessages.length" class="py-24 text-center">
        <MailIcon class="mx-auto mb-4 h-12 w-12 text-slate-200" />
        <p class="text-sm font-bold text-slate-500">Aucun message trouvé.</p>
      </div>

      <div v-else class="divide-y divide-slate-100">
        <article
          v-for="message in filteredMessages"
          :key="message.id"
          class="grid gap-4 p-6 transition hover:bg-slate-50/70 lg:grid-cols-[260px_minmax(0,1fr)_140px]"
        >
          <div>
            <p class="text-sm font-extrabold text-slate-900">{{ message.name }}</p>
            <a
              :href="replyUrl(message)"
              target="_blank"
              rel="noopener"
              class="mt-1 block break-all text-xs font-semibold text-brand-600 hover:underline"
            >
              {{ message.email }}
            </a>
          </div>

          <div class="min-w-0">
            <p class="text-sm font-bold text-slate-900">{{ message.subject }}</p>
            <p class="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{{ message.message }}</p>
          </div>

          <div class="flex items-start justify-between gap-3 lg:block lg:text-right">
            <p class="text-xs font-semibold text-slate-400">{{ formatDate(message.createdAt) }}</p>
            <a
              :href="replyUrl(message)"
              target="_blank"
              rel="noopener"
              class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              <ReplyIcon class="h-3.5 w-3.5" />
              Répondre
            </a>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  Loader2Icon,
  MailIcon,
  ReplyIcon,
  SearchIcon,
} from 'lucide-vue-next';
import AdminNav from '../../components/AdminNav.vue';
import { fetchAdminContactMessages } from '../../services/contact';
import { useSettingsStore } from '../../stores/settings';
import { useToastStore } from '../../stores/toast';
import type { ContactMessage } from '../../types/models';
import { formatDate as formatLocaleDate } from '../../utils/format';
import { getGmailComposeUrl } from '../../utils/mail-links';

const toast = useToastStore();
const settingsStore = useSettingsStore();
const messages = ref<ContactMessage[]>([]);
const loading = ref(false);
const search = ref('');

const filteredMessages = computed(() => {
  const query = search.value.trim().toLowerCase();
  if (!query) return messages.value;

  return messages.value.filter((message) =>
    [message.name, message.email, message.subject, message.message]
      .some((value) => value.toLowerCase().includes(query)),
  );
});

const formatDate = (value: string) =>
  formatLocaleDate(value, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const replyUrl = (message: ContactMessage) => {
  const subject = `Re: ${message.subject}`;
  const body = `Bonjour ${message.name},\n\n`;
  return getGmailComposeUrl({
    to: message.email,
    subject,
    body,
    from: settingsStore.company.email,
  });
};

const loadMessages = async () => {
  loading.value = true;
  try {
    messages.value = await fetchAdminContactMessages();
  } catch {
    toast.error('Erreur lors du chargement des messages.');
  } finally {
    loading.value = false;
  }
};

onMounted(loadMessages);
</script>
