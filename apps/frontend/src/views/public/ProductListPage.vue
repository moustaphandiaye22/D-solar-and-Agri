<template>
  <div class="grid gap-8 lg:grid-cols-[300px_1fr]">
    <!-- Aside Filters -->
    <aside class="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex items-center gap-2 mb-6">
        <FilterIcon class="h-5 w-5 text-slate-400" />
        <h1 class="font-display text-xl font-extrabold text-slate-900">Filtres</h1>
      </div>
      
      <div class="space-y-6">
        <!-- Search -->
        <div>
          <label class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <SearchIcon class="h-3.5 w-3.5" />
            Recherche
          </label>
          <input 
            v-model="filters.query"
            type="text" 
            placeholder="Nom du produit..."
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white transition"
          />
        </div>

        <!-- Category -->
        <div>
          <label class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <LayoutGridIcon class="h-3.5 w-3.5" />
            Catégorie
          </label>
          <select 
            v-model="filters.category"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white transition appearance-none"
          >
            <option value="all">Toutes</option>
            <option value="panel">Panneaux</option>
            <option value="battery">Batteries</option>
            <option value="inverter">Onduleurs</option>
            <option value="kit">Kits</option>
          </select>
        </div>

        <!-- Wattage -->
        <div>
          <label class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <ZapIcon class="h-3.5 w-3.5" />
            Puissance min: {{ filters.minWattage }}W
          </label>
          <div class="px-1">
            <input 
              v-model.number="filters.minWattage"
              type="range" 
              min="0" 
              max="10000" 
              step="100"
              class="w-full accent-brand-600" 
            />
          </div>
        </div>

        <!-- Price -->
        <div>
          <label class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <BanknoteIcon class="h-3.5 w-3.5" />
            Budget max: {{ formatPrice(filters.maxPrice) }}
          </label>
          <div class="px-1">
            <input 
              v-model.number="filters.maxPrice"
              type="range" 
              min="50000" 
              max="5000000" 
              step="50000"
              class="w-full accent-brand-600" 
            />
          </div>
        </div>

        <button 
          @click="resetFilters"
          class="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
        >
          Réinitialiser
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <section>
      <!-- Breadcrumb -->
      <div class="mb-6">
        <RouterLink to="/" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
          <ArrowLeftIcon class="h-4 w-4" />
          Retour à l'accueil
        </RouterLink>
      </div>

      <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 class="font-display text-4xl font-extrabold text-slate-900 leading-tight">Solutions solaires</h2>
          <p class="mt-2 text-slate-500 max-w-md">Retrouvez le meilleur du matériel énergétique au Sénégal, certifié et garanti.</p>
        </div>
        <div class="text-xs font-bold text-slate-400 uppercase tracking-widest bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm">
           {{ filteredProducts.length }} résultats trouvés
        </div>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 italic text-slate-400 shadow-sm">
          <Loader2Icon class="h-8 w-8 animate-spin mb-3 text-brand-500" />
          Synchronisation avec le catalogue...
      </div>

      <template v-else>
        <div v-if="filteredProducts.length" class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" />
        </div>
        
        <div v-else class="py-24 text-center bg-white rounded-3xl border border-slate-200 border-dashed">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 mb-4">
               <PackageSearchIcon class="h-8 w-8 text-slate-300" />
            </div>
            <p class="text-slate-500 font-bold">Aucun produit ne correspond à vos critères.</p>
            <button @click="resetFilters" class="mt-4 text-sm font-bold text-brand-600 hover:underline">Voir tout le catalogue</button>
        </div>

        <!-- Pagination (Simulated) -->
        <div v-if="filteredProducts.length" class="mt-16 flex items-center justify-center gap-2">
          <button class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-brand-200 hover:text-brand-600 disabled:opacity-30">
            <ChevronLeftIcon class="h-5 w-5" />
          </button>
          <button class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-lg shadow-brand-100">1</button>
          <button class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 hover:border-brand-200 hover:text-brand-600">2</button>
          <button class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-brand-200 hover:text-brand-600">
            <ChevronRightIcon class="h-5 w-5" />
          </button>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  FilterIcon,
  LayoutGridIcon,
  ZapIcon,
  BanknoteIcon,
  SearchIcon,
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2Icon,
  PackageSearchIcon
} from 'lucide-vue-next';
import ProductCard from '../../components/ProductCard.vue';
import { featuredProducts } from '../../data/mock';
import { fetchProducts } from '../../services/products';

const loading = ref(false);
const products = ref<any[]>([]);

const filters = reactive({
  query: '',
  category: 'all',
  minWattage: 0,
  maxPrice: 3000000,
});

const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';

const filteredProducts = computed(() => {
  return products.value.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(filters.query.toLowerCase());
    const matchesCat = filters.category === 'all' || p.category.toLowerCase() === filters.category.toLowerCase();
    const matchesWatt = Number(p.wattage) >= filters.minWattage;
    const matchesPrice = Number(p.price) <= filters.maxPrice;
    return matchesSearch && matchesCat && matchesWatt && matchesPrice;
  });
});

const resetFilters = () => {
  Object.assign(filters, {
    query: '',
    category: 'all',
    minWattage: 0,
    maxPrice: 3000000,
  });
};

onMounted(async () => {
  loading.value = true;
  try {
    const response = await fetchProducts();
    const list = response?.data ?? response;
    if (Array.isArray(list) && list.length) {
      products.value = list.map((p: any) => ({
        id: String(p.id),
        name: String(p.name),
        category: String(p.category),
        price: Number(p.price),
        wattage: Number(p.wattage),
        image: String(p.imageUrl || featuredProducts[0].image),
      }));
    } else {
      products.value = featuredProducts;
    }
  } catch {
    products.value = featuredProducts;
  } finally {
    loading.value = false;
  }
});
</script>
