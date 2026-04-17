<template>
  <div class="mx-auto max-w-6xl">
    <!-- Breadcrumb / Back -->
    <div class="mb-8">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour au catalogue
      </button>
    </div>

    <section class="mb-12 overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm">
      <div class="relative h-32 bg-slate-900">
         <div class="absolute -bottom-10 left-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-lg">
            <StoreIcon class="h-10 w-10 text-brand-600" />
         </div>
      </div>
      <div class="px-10 pb-10 pt-14">
        <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="flex items-center gap-2 text-brand-600 mb-1">
               <ShieldCheckIcon class="h-4 w-4" />
               <p class="text-[10px] uppercase font-bold tracking-widest">Vendeur Certifié</p>
            </div>
            <h1 class="font-display text-4xl font-extrabold text-slate-900">{{ vendor.storeName }}</h1>
            <p class="mt-4 max-w-2xl text-base leading-relaxed text-slate-500">
              {{ vendor.description || 'Spécialiste des installations solaires photovoltaïques et solutions d\'autoconsommation au Sénégal.' }}
            </p>
          </div>
          <div class="flex gap-4">
             <button class="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                <MessageSquareIcon class="h-4 w-4" />
                Contacter
             </button>
          </div>
        </div>
      </div>
    </section>

    <div class="mb-8 flex items-center justify-between">
       <h2 class="font-display text-2xl font-extrabold text-slate-900">Catalogue de la boutique</h2>
       <div class="flex items-center gap-2 text-sm font-bold text-slate-400">
          <PackageIcon class="h-4 w-4" />
          {{ products.length }} produits disponibles
       </div>
    </div>

    <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100">
        <Loader2Icon class="h-8 w-8 animate-spin text-brand-500 mb-2" />
        Chargement des produits de la boutique...
    </div>
    
    <div v-else class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
      <div v-if="!products.length" class="col-span-full py-20 text-center text-slate-400 italic font-medium bg-slate-50 rounded-3xl border border-dashed border-slate-200">
         Cette boutique n'a pas encore de produits en ligne.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  ArrowLeftIcon, StoreIcon, ShieldCheckIcon, MessageSquareIcon, 
  Loader2Icon, PackageIcon 
} from 'lucide-vue-next';
import ProductCard from '../../components/ProductCard.vue';
import { featuredProducts } from '../../data/mock';
import { fetchVendorById } from '../../services/vendors';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const vendor = reactive({
  storeName: 'Chargement...',
  description: '',
});
const products = ref<any[]>([]);

onMounted(async () => {
  loading.value = true;
  try {
    const data = await fetchVendorById(String(route.params.id));
    if (data) {
      vendor.storeName = data.storeName ?? 'Boutique Solaire';
      vendor.description = data.description ?? '';
      if (Array.isArray(data.products)) {
        products.value = data.products.map((p: any) => ({
          id: String(p.id),
          name: String(p.name),
          category: String(p.category),
          price: Number(p.price),
          wattage: Number(p.wattage),
          image: String(p.imageUrl || featuredProducts[0].image),
        }));
      }
    }
  } catch {
    vendor.storeName = 'Boutique Solaire';
  } finally {
    loading.value = false;
  }
});
</script>
