<template>
  <div class="mx-auto max-w-6xl">
    <!-- Header -->
    <header class="flex items-center justify-between mb-10">
      <div>
        <div class="flex items-center gap-2 text-slate-500 mb-2">
           <ShieldIcon class="h-4 w-4" />
           <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Console d'administration</p>
        </div>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Vue d'ensemble</h1>
      </div>
      <div class="flex items-center gap-3">
         <button class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white transition hover:bg-slate-50">
            <BellIcon class="h-5 w-5 text-slate-400" />
         </button>
         <button class="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800">
            <DownloadIcon class="h-4 w-4" />
            Exporter
         </button>
      </div>
    </header>

    <!-- Admin Stats Grid -->
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-4 mb-10">
      <div v-for="stat in statCards" :key="stat.label" class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
        <div class="flex items-center gap-3 mb-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-110" :class="stat.bgColor + ' ' + stat.color">
            <component :is="stat.icon" class="h-5 w-5" />
          </div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ stat.label }}</p>
        </div>
        <p class="text-3xl font-extrabold text-slate-900">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Main Content Regions -->
    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      
      <!-- List Management -->
      <section class="rounded-3xl border border-slate-200 bg-white p-8">
        <div class="flex items-center justify-between mb-8">
           <div class="flex items-center gap-2">
              <EyeIcon class="h-5 w-5 text-slate-400" />
              <h2 class="text-xl font-bold text-slate-900">Modération produits</h2>
           </div>
           <RouterLink to="/products" class="text-xs font-bold text-brand-600 hover:underline">Voir l'inventaire</RouterLink>
        </div>

        <div class="space-y-4">
          <div v-if="pendingProducts.length" v-for="product in pendingProducts" :key="product.id" class="group flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-5 transition hover:bg-white hover:shadow-md">
            <div class="flex items-center gap-4">
               <div class="h-12 w-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center">
                  <BoxIcon class="h-6 w-6 text-slate-300" />
               </div>
               <div>
                  <p class="text-sm font-bold text-slate-900">{{ product.name }}</p>
                  <p class="text-[10px] font-bold text-slate-400 uppercase tracking-tight">De : {{ product.vendor?.storeName || 'Vendeur inconnu' }}</p>
               </div>
            </div>
            <div class="flex gap-2">
               <button class="rounded-lg bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-600 transition hover:bg-emerald-100">
                  APPROUVER
               </button>
               <button class="rounded-lg bg-rose-50 px-3 py-1.5 text-[10px] font-bold text-rose-600 transition hover:bg-rose-100">
                  REJETER
               </button>
            </div>
          </div>
          
          <div v-else class="py-16 text-center text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200 font-medium">
             Aucun produit en attente de modération.
          </div>
        </div>
      </section>

      <!-- Sidebar Info -->
      <aside class="space-y-6">
        <div class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
           <div class="flex items-center gap-2 mb-6">
              <UsersIcon class="h-4 w-4 text-slate-400" />
              <h3 class="text-sm font-bold text-slate-900">Nouveaux Vendeurs</h3>
           </div>
           <div class="space-y-4">
              <div v-for="i in 3" :key="i" class="flex items-center gap-3">
                 <div class="h-8 w-8 rounded-lg bg-slate-100"></div>
                 <div class="flex-1 min-w-0">
                    <p class="text-xs font-bold text-slate-900 truncate">Solaire Dakar {{ i }}</p>
                    <p class="text-[9px] font-medium text-slate-400">Inscrit hier</p>
                 </div>
                 <ChevronRightIcon class="h-3.5 w-3.5 text-slate-300" />
              </div>
           </div>
        </div>

        <div class="rounded-3xl bg-slate-900 p-8 text-white shadow-xl">
           <div class="flex items-center gap-2 text-brand-400 mb-6">
              <ActivityIcon class="h-4 w-4" />
              <p class="text-[10px] uppercase font-bold tracking-[0.2em]">Santé plateforme</p>
           </div>
           <div class="space-y-4">
              <div class="flex items-center justify-between">
                 <span class="text-xs text-slate-400">Temps de réponse API</span>
                 <span class="text-xs font-bold text-emerald-400">42ms</span>
              </div>
              <div class="flex items-center justify-between">
                 <span class="text-xs text-slate-400">Base de données</span>
                 <span class="text-xs font-bold text-emerald-400">Opérationnelle</span>
              </div>
              <div class="h-1 w-full bg-slate-800 rounded-full mt-6">
                 <div class="h-full w-[98%] bg-brand-500 rounded-full"></div>
              </div>
              <p class="text-[9px] text-center text-slate-500 font-medium italic mt-2">Dernière vérification : il y a 5 min</p>
           </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { 
  ShieldIcon, BellIcon, DownloadIcon, UsersIcon, StoreIcon, BoxIcon, 
  TrendingUpIcon, EyeIcon, ActivityIcon, ChevronRightIcon 
} from 'lucide-vue-next';
import { api } from '../../lib/axios';

const stats = reactive({
  users: 0,
  vendors: 0,
  pendingProductsCount: 0,
  revenue: 0,
});
const pendingProducts = ref<Array<any>>([]);

const formatPrice = (v: number) => new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';

const statCards = computed(() => [
  { label: 'Utilisateurs', value: String(stats.users), icon: UsersIcon, bgColor: 'bg-blue-50', color: 'text-blue-600' },
  { label: 'Vendeurs', value: String(stats.vendors), icon: StoreIcon, bgColor: 'bg-purple-50', color: 'text-purple-600' },
  { label: 'Modération', value: String(stats.pendingProductsCount), icon: EyeIcon, bgColor: 'bg-amber-50', color: 'text-amber-600' },
  { label: 'Ventes', value: formatPrice(stats.revenue), icon: TrendingUpIcon, bgColor: 'bg-emerald-50', color: 'text-emerald-600' },
]);

onMounted(async () => {
  try {
    const [usersRes, vendorsRes, productsRes, ordersRes] = await Promise.all([
      api.get('/users'),
      api.get('/vendors'),
      api.get('/products'),
      api.get('/orders'),
    ]);
    
    stats.users = usersRes.data?.meta?.total ?? usersRes.data?.data?.length ?? 0;
    stats.vendors = vendorsRes.data?.meta?.total ?? vendorsRes.data?.data?.length ?? 0;
    
    const allProducts = productsRes.data?.data ?? productsRes.data ?? [];
    pendingProducts.value = allProducts.filter((p: any) => !p.isApproved);
    stats.pendingProductsCount = pendingProducts.value.length;
    
    const allOrders = ordersRes.data?.data ?? ordersRes.data ?? [];
    stats.revenue = allOrders.reduce((sum: number, o: any) => sum + Number(o.totalAmount || 0), 0);
  } catch {}
});
</script>
