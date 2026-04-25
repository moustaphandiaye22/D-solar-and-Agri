<template>
  <div class="space-y-6">
    <!-- Search -->
    <div>
      <label class="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <SearchIcon class="h-3.5 w-3.5" />
        Recherche
      </label>
      <div class="relative">
        <SearchIcon class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          :value="filters.query"
          @input="emit('update:filters', { ...filters, query: ($event.target as HTMLInputElement).value })"
          type="text"
          placeholder="Nom du produit…"
          class="input-base pl-9"
        />
      </div>
    </div>

    <!-- Category -->
    <div>
      <label class="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <LayoutGridIcon class="h-3.5 w-3.5" />
        Catégorie
      </label>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="cat in categoryOptions"
          :key="cat.value"
          @click="emit('update:filters', { ...filters, category: cat.value })"
          class="rounded-xl border px-3 py-2 text-xs font-bold transition"
          :class="filters.category === cat.value
            ? 'border-brand-200 bg-brand-50 text-brand-700'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <!-- Wattage -->
    <div>
      <label class="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <span class="flex items-center gap-2">
          <ZapIcon class="h-3.5 w-3.5" />
          Puissance min.
        </span>
        <span class="text-slate-600">{{ filters.minWattage }}W</span>
      </label>
      <input
        :value="filters.minWattage"
        @input="emit('update:filters', { ...filters, minWattage: Number(($event.target as HTMLInputElement).value) })"
        type="range"
        min="0"
        max="10000"
        step="100"
        class="w-full accent-brand-600"
      />
    </div>

    <!-- Price -->
    <div>
      <label class="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <span class="flex items-center gap-2">
          <BanknoteIcon class="h-3.5 w-3.5" />
          Budget max.
        </span>
        <span class="text-slate-600">{{ formatPrice(filters.maxPrice) }}</span>
      </label>
      <input
        :value="filters.maxPrice"
        @input="emit('update:filters', { ...filters, maxPrice: Number(($event.target as HTMLInputElement).value) })"
        type="range"
        min="50000"
        max="5000000"
        step="50000"
        class="w-full accent-brand-600"
      />
    </div>

    <button
      @click="emit('reset')"
      class="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
    >
      Réinitialiser les filtres
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { SearchIcon, LayoutGridIcon, ZapIcon, BanknoteIcon } from 'lucide-vue-next';
import { formatCurrency as formatPrice } from '../utils/format';

const props = defineProps<{
  filters: {
    query: string;
    category: string;
    minWattage: number;
    maxPrice: number;
  };
  categories?: string[];
}>();

const emit = defineEmits<{
  (e: 'update:filters', value: typeof props.filters): void;
  (e: 'reset'): void;
}>();

const formatCategoryLabel = (value: string) => {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'panel') return 'Panneaux';
  if (normalized === 'battery') return 'Batteries';
  if (normalized === 'inverter') return 'Onduleurs';
  if (normalized === 'kit') return 'Kits';
  return value;
};

const categoryOptions = computed(() => [
  { label: 'Toutes', value: 'all' },
  ...((props.categories ?? []).map((value) => ({
    label: formatCategoryLabel(value),
    value,
  }))),
]);
</script>
