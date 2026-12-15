<template>
  <div>
    <!-- Page header -->
    <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="section-label mb-2">Catalogue</p>
        <h1 class="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Tous nos produits
        </h1>
        <p class="mt-2 text-sm text-slate-500">
          Matériel solaire, agricole, de plomberie et d’électricité pour vos projets au Sénégal.
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-3">
        <!-- Mobile filter toggle -->
        <button
          class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-card transition hover:border-brand-200 hover:text-brand-700 lg:hidden"
          @click="filterOpen = !filterOpen"
        >
          <FilterIcon class="h-4 w-4" />
          Filtres
          <span v-if="activeFilterCount > 0" class="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">
            {{ activeFilterCount }}
          </span>
        </button>

        <!-- View toggle -->
        <div class="hidden sm:flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          <button
            @click="viewMode = 'grid'"
            :class="viewMode === 'grid' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'"
            class="h-8 w-8 flex items-center justify-center rounded-lg transition"
            title="Affichage grille"
          >
            <LayoutGridIcon class="h-4 w-4" />
          </button>
          <button
            @click="viewMode = 'list'"
            :class="viewMode === 'list' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'"
            class="h-8 w-8 flex items-center justify-center rounded-lg transition"
            title="Affichage liste"
          >
            <ListIcon class="h-4 w-4" />
          </button>
        </div>

        <span class="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 shadow-card">
          {{ meta.total }} résultat{{ meta.total !== 1 ? 's' : '' }}
        </span>
      </div>
    </div>

    <nav class="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Sections du catalogue" role="group">
      <button
        v-for="section in familySections"
        :key="section.value"
        type="button"
        :aria-pressed="filters.family === section.value"
        @click="selectFamily(section.value)"
        class="shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold transition"
        :class="filters.family === section.value
          ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700'"
      >
        {{ section.label }}
      </button>
    </nav>

    <!-- Mobile filter drawer -->
    <Transition name="dropdown">
      <div v-if="filterOpen" class="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card lg:hidden">
        <FilterPanel
          :filters="filters"
          :categories="categories"
          @update:filters="Object.assign(filters, $event); currentPage = 1; loadProducts()"
          @reset="resetFilters"
        />
      </div>
    </Transition>

    <div class="grid gap-8 lg:grid-cols-[280px_1fr]">

      <!-- Desktop sidebar -->
      <aside class="hidden h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-card lg:block">
        <div class="mb-6 flex items-center gap-2">
          <FilterIcon class="h-4 w-4 text-slate-400" />
          <h2 class="font-display text-lg font-extrabold text-slate-900">Filtres</h2>
          <span v-if="activeFilterCount > 0" class="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white">
            {{ activeFilterCount }}
          </span>
        </div>
        <FilterPanel
          :filters="filters"
          :categories="categories"
          @update:filters="Object.assign(filters, $event); currentPage = 1; loadProducts()"
          @reset="resetFilters"
        />
      </aside>

      <!-- Products section -->
      <section>
        <!-- Loading -->
        <div
          v-if="loading"
          class="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-24 shadow-card"
        >
          <Loader2Icon class="mb-3 h-8 w-8 animate-spin text-brand-500" />
          <p class="text-sm font-medium italic text-slate-400">Chargement du catalogue…</p>
        </div>

        <template v-else>
          <!-- GRID VIEW -->
          <div v-if="viewMode === 'grid' && products.length" class="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>

          <!-- LIST VIEW -->
          <div v-else-if="viewMode === 'list' && products.length" class="space-y-4">
            <div
              v-for="product in products"
              :key="product.id"
              class="group flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:border-brand-200"
            >
              <!-- Image -->
              <div class="h-24 w-24 sm:h-20 sm:w-20 shrink-0 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                <img
                  v-if="product.image"
                  :src="product.image"
                  :alt="product.name"
                  class="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                  @error="(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=200' }"
                />
                <div v-else class="h-full w-full flex items-center justify-center">
                  <BoxIcon class="h-8 w-8 text-slate-200" />
                </div>
              </div>

              <!-- Info -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <span class="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-600 uppercase tracking-wider">{{ product.category }}</span>
                    <h3 class="mt-1.5 text-base font-bold text-slate-900 group-hover:text-brand-600 transition truncate">{{ product.name }}</h3>
                    <p class="text-xs text-slate-400 mt-1">{{ product.wattage }}W</p>
                  </div>
                  <p
                    v-if="!isKitProduct(product)"
                    class="text-xl font-black text-slate-900 tabular-nums shrink-0"
                  >
                    {{ formatPrice(product.price) }} <span class="text-xs font-medium text-slate-400">FCFA</span>
                  </p>
                  <p v-else class="max-w-[11rem] text-right text-xs font-bold leading-snug text-slate-600">
                    Prix sur devis selon besoin, installation et secteur
                  </p>
                </div>
                <div class="mt-3 flex items-center gap-3">
                  <RouterLink
                    :to="`/products/${product.id}`"
                    class="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 transition"
                  >
                    Voir détails
                  </RouterLink>
                  <a
                    :href="isKitProduct(product)
                      ? getKitQuoteWhatsAppUrl(product.name, settingsStore.company.whatsapp)
                      : getProductWhatsAppUrl(product.name, settingsStore.company.whatsapp)"
                    target="_blank"
                    rel="noopener"
                    class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100"
                  >
                    {{ isKitProduct(product) ? 'Devis WhatsApp' : 'WhatsApp' }}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div
            v-else
            class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-24 text-center"
          >
            <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
              <PackageSearchIcon class="h-8 w-8 text-slate-300" />
            </div>
            <p class="font-bold text-slate-700">Aucun produit trouvé</p>
            <p class="mt-1 text-sm text-slate-400">Essayez de modifier vos filtres.</p>
            <button
              @click="resetFilters"
              class="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Réinitialiser les filtres
            </button>
          </div>

          <!-- Pagination -->
          <div v-if="meta.totalPages && meta.totalPages > 1" class="mt-10 flex items-center justify-center gap-2 flex-wrap">
            <button
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage <= 1"
              class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon class="h-4 w-4" />
            </button>

            <template v-for="page in visiblePages" :key="page">
              <span v-if="page === '...'" class="flex h-10 w-10 items-center justify-center text-slate-400 font-bold">…</span>
              <button
                v-else
                @click="goToPage(Number(page))"
                :class="currentPage === page ? 'bg-brand-600 text-white shadow-brand' : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-600'"
                class="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold transition"
              >
                {{ page }}
              </button>
            </template>

            <button
              @click="goToPage(currentPage + 1)"
              :disabled="currentPage >= (meta.totalPages || 1)"
              class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRightIcon class="h-4 w-4" />
            </button>
          </div>

          <!-- Pagination info -->
          <p v-if="meta.total > 0" class="mt-4 text-center text-xs text-slate-400 font-medium">
            Page {{ currentPage }} sur {{ meta.totalPages }} · {{ meta.total }} produits au total
          </p>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  FilterIcon,
  Loader2Icon,
  PackageSearchIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LayoutGridIcon,
  ListIcon,
  BoxIcon,
} from 'lucide-vue-next';
import ProductCard from '../../components/ProductCard.vue';
import FilterPanel from '../../components/FilterPanel.vue';
import { fetchProductCategories, fetchProducts } from '../../services/products';
import { useSettingsStore } from '../../stores/settings';
import type { Product, ProductFamily, ProductQueryParams } from '../../types/models';
import { formatNumber as formatPrice } from '../../utils/format';
import {
  getKitQuoteWhatsAppUrl,
  getProductWhatsAppUrl,
  isKitProduct,
} from '../../utils/product-quotes';

const settingsStore = useSettingsStore();
const route = useRoute();

const loading = ref(false);
const filterOpen = ref(false);
const viewMode = ref<'grid' | 'list'>('grid');
const products = ref<Product[]>([]);
const categories = ref<string[]>([]);
const currentPage = ref(1);
const ITEMS_PER_PAGE = 12;
const meta = ref({
  total: 0,
  page: 1,
  pageSize: ITEMS_PER_PAGE,
  totalPages: 1,
});

const productFamilies: readonly ProductFamily[] = [
  'solar',
  'agricultural',
  'plumbing',
  'electricity',
];
const familyFromQuery = (value: unknown): ProductFamily | 'all' =>
  typeof value === 'string' && productFamilies.includes(value as ProductFamily)
    ? (value as ProductFamily)
    : 'all';

const filters = reactive({
  query:      '',
  category:   typeof route.query.category === 'string' && route.query.category.trim()
    ? route.query.category.trim()
    : 'all',
  minWattage: 0,
  maxPrice:   3_000_000,
  family: familyFromQuery(route.query.family),
});

const familySections: Array<{ value: ProductFamily | 'all'; label: string }> = [
  { value: 'all', label: 'Tous les produits' },
  { value: 'solar', label: 'Solaire' },
  { value: 'agricultural', label: 'Agricole' },
  { value: 'plumbing', label: 'Plomberie' },
  { value: 'electricity', label: 'Électricité' },
];

const activeFilterCount = computed(() => {
  let count = 0;
  if (filters.query)                count++;
  if (filters.category !== 'all')   count++;
  if (filters.family !== 'all')     count++;
  if (filters.minWattage > 0)       count++;
  if (filters.maxPrice < 3_000_000) count++;
  return count;
});

const visiblePages = computed(() => {
  const total = meta.value.totalPages || 1;
  const current = currentPage.value;
  const pages: (number | string)[] = [];

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    pages.push(1);
    if (current > 3) pages.push('...');
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (current < total - 2) pages.push('...');
    pages.push(total);
  }
  return pages;
});

const loadProducts = async () => {
  loading.value = true;
  try {
    const params: ProductQueryParams = {
      page: currentPage.value,
      limit: ITEMS_PER_PAGE,
    };
    if (filters.query)                    params.search = filters.query;
    if (filters.category !== 'all')       params.category = filters.category as Product['category'];
    if (filters.family !== 'all')         params.family = filters.family;
    if (filters.minWattage > 0)           params.minWattage = filters.minWattage;
    if (filters.maxPrice < 3_000_000)     params.maxPrice = filters.maxPrice;

    const response = await fetchProducts(params);
    products.value = response.data;
    meta.value = response.meta;
  } catch {
    products.value = [];
    meta.value = { total: 0, page: 1, pageSize: ITEMS_PER_PAGE, totalPages: 1 };
  } finally {
    loading.value = false;
  }
};

const loadCategories = async () => {
  try {
    categories.value = await fetchProductCategories();
  } catch {
    categories.value = [];
  }
};

const goToPage = (page: number) => {
  const total = meta.value.totalPages ?? 1;
  if (page < 1 || page > total) return;
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const selectFamily = (family: ProductFamily | 'all') => {
  if (filters.family === family && filters.category === 'all') return;
  filters.family = family;
  filters.category = 'all';
  const shouldLoadAfterReset = currentPage.value === 1;
  currentPage.value = 1;
  if (shouldLoadAfterReset) void loadProducts();
};

const resetFilters = () => {
  Object.assign(filters, { query: '', category: 'all', minWattage: 0, maxPrice: 3_000_000, family: 'all' });
  currentPage.value = 1;
  loadProducts();
};

watch(currentPage, loadProducts);
watch(() => route.query.family, (family) => {
  const nextFamily = familyFromQuery(family);
  if (filters.family === nextFamily) return;
  filters.family = nextFamily;
  const shouldLoadAfterReset = currentPage.value === 1;
  currentPage.value = 1;
  if (shouldLoadAfterReset) void loadProducts();
});
watch(() => route.query.category, (category) => {
  const nextCategory =
    typeof category === 'string' && category.trim() ? category.trim() : 'all';
  if (filters.category === nextCategory) return;

  const shouldLoadAfterReset = currentPage.value === 1;
  filters.category = nextCategory;
  currentPage.value = 1;
  if (shouldLoadAfterReset) void loadProducts();
});
onMounted(async () => {
  await Promise.all([loadProducts(), loadCategories()]);
});
</script>
