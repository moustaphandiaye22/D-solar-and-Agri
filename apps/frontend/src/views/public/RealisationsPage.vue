<template>
  <div class="space-y-10">
    <section class="overflow-hidden rounded-4xl bg-ink px-6 py-12 text-white shadow-soft sm:px-10">
      <div class="max-w-3xl">
        <span class="section-label rounded-full border border-brand-700/40 bg-brand-900/60 px-3 py-1 text-brand-300">
          Installations solaires
        </span>
        <h1 class="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
          Nos réalisations photovoltaïques
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
          Des projets concrets installés pour des maisons, villas et bâtiments résidentiels.
        </p>
      </div>
    </section>

    <section class="grid gap-6 lg:grid-cols-2">
      <article
        v-for="realisation in realisations"
        :key="realisation.id"
        class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card"
      >
        <video
          :src="realisation.videoUrl"
          controls
          preload="metadata"
          class="aspect-video w-full bg-slate-950 object-cover"
        />
        <div class="p-6">
          <h2 class="font-display text-2xl font-extrabold text-slate-900">
            {{ realisation.title }}
          </h2>
          <p class="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
            {{ realisation.description }}
          </p>
        </div>
      </article>
    </section>

    <section
      v-if="!loading && !realisations.length"
      class="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center"
    >
      <ClapperboardIcon class="mx-auto h-12 w-12 text-slate-300" />
      <p class="mt-4 text-sm font-semibold text-slate-500">Aucune réalisation publiée pour le moment.</p>
    </section>

    <div
      v-if="meta.totalPages > 1"
      class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="text-xs font-semibold text-slate-500">
        Page {{ currentPage }} sur {{ meta.totalPages }} · {{ meta.total }} réalisation(s)
      </p>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage <= 1 || loading"
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
          title="Page précédente"
        >
          <ChevronLeftIcon class="h-4 w-4" />
        </button>
        <span class="min-w-10 text-center text-sm font-black text-slate-700">{{ currentPage }}</span>
        <button
          type="button"
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage >= meta.totalPages || loading"
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
          title="Page suivante"
        >
          <ChevronRightIcon class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ChevronLeftIcon, ChevronRightIcon, ClapperboardIcon } from 'lucide-vue-next';
import { fetchRealisations } from '../../services/realisations';
import type { PaginationMeta, Realisation } from '../../types/models';

const realisations = ref<Realisation[]>([]);
const loading = ref(false);
const currentPage = ref(1);
const PAGE_SIZE = 6;
const meta = ref<PaginationMeta>({
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE,
  totalPages: 1,
});

const loadData = async () => {
  loading.value = true;
  try {
    const response = await fetchRealisations({
      page: currentPage.value,
      limit: PAGE_SIZE,
    });
    realisations.value = response.data;
    meta.value = response.meta;
  } catch (error) {
    console.error('Failed to load realisations', error);
  } finally {
    loading.value = false;
  }
};

const goToPage = (page: number) => {
  if (page < 1 || page > meta.value.totalPages) return;
  currentPage.value = page;
  void loadData();
};

onMounted(loadData);
</script>
