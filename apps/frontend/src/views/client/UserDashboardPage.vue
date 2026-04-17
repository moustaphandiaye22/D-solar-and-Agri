<template>
  <div class="mx-auto max-w-5xl">
    <div class="flex items-center justify-between mb-10">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.3em] text-brand-600 mb-2">Bienvenue,</p>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">{{ auth.user?.firstName || 'Client' }}</h1>
      </div>
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200 shadow-sm">
        <LayoutDashboardIcon class="h-6 w-6 text-slate-400" />
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid gap-6 md:grid-cols-3 mb-12">
      <div v-for="stat in stats" :key="stat.label" class="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:shadow-lg">
        <div class="flex items-center gap-3 mb-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-110" :class="stat.color">
            <component :is="stat.icon" class="h-5 w-5" />
          </div>
          <p class="text-sm font-bold text-slate-500">{{ stat.label }}</p>
        </div>
        <p class="text-4xl font-extrabold text-slate-900">{{ stat.value }}</p>
        <p class="mt-2 text-xs font-medium text-slate-400">{{ stat.description }}</p>
      </div>
    </div>

    <!-- Quick Actions / Shortcuts -->
    <div class="grid gap-6 md:grid-cols-2">
      <section class="rounded-3xl border border-slate-200 bg-white p-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-bold text-slate-900">Récemment consulté</h2>
          <RouterLink to="/products" class="text-xs font-bold text-brand-600 hover:underline">Voir tout</RouterLink>
        </div>
        <div class="space-y-4">
           <div v-for="i in 2" :key="i" class="flex items-center gap-4 p-3 rounded-2xl border border-slate-50 bg-slate-50 transition hover:bg-white hover:border-slate-100">
              <div class="h-12 w-12 rounded-xl bg-slate-200 shrink-0"></div>
              <div class="flex-1 min-w-0">
                 <p class="text-xs font-bold text-slate-900 truncate">Produit Solaire de pointe</p>
                 <p class="text-[10px] font-bold text-slate-400">Panel • 450W</p>
              </div>
              <ArrowRightIcon class="h-4 w-4 text-slate-300" />
           </div>
        </div>
      </section>

      <section class="rounded-3xl border border-slate-200 bg-white p-8">
        <h2 class="text-lg font-bold text-slate-900 mb-6">Actions rapides</h2>
        <div class="grid grid-cols-2 gap-4">
           <RouterLink v-for="action in actions" :key="action.to" :to="action.to" 
             class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center transition hover:bg-white hover:border-brand-100 hover:shadow-md group">
              <div class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-100 transition group-hover:bg-brand-50 group-hover:ring-brand-100">
                 <component :is="action.icon" class="h-4 w-4 text-slate-400 transition group-hover:text-brand-600" />
              </div>
              <span class="text-xs font-bold text-slate-600 group-hover:text-slate-900">{{ action.label }}</span>
           </RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { 
  LayoutDashboardIcon, 
  PackageIcon, 
  ZapIcon, 
  HelpCircleIcon, 
  ArrowRightIcon,
  ShoppingCartIcon,
  UserIcon,
  PhoneIcon,
  SearchIcon
} from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth';
import { fetchMyOrders } from '../../services/orders';

const auth = useAuthStore();
const orderCount = ref(0);

const stats = ref([
  { 
    label: 'Commandes', 
    value: '0', 
    icon: PackageIcon, 
    color: 'bg-blue-50 text-blue-600',
    description: 'Total des commandes passées'
  },
  { 
    label: 'Économies', 
    value: '0 FCFA', 
    icon: ZapIcon, 
    color: 'bg-emerald-50 text-emerald-600',
    description: 'Estimation économie énergie'
  },
  { 
    label: 'Assistance', 
    value: '0', 
    icon: HelpCircleIcon, 
    color: 'bg-purple-50 text-purple-600',
    description: 'Tickets de support actifs'
  },
]);

const actions = [
  { label: 'Catalogue', to: '/products', icon: SearchIcon },
  { label: 'Panier', to: '/cart', icon: ShoppingCartIcon },
  { label: 'Profil', to: '/profile', icon: UserIcon },
  { label: 'Contact', to: '/contact', icon: PhoneIcon },
];

onMounted(async () => {
  try {
    const orders = await fetchMyOrders();
    const list = orders?.data ?? orders ?? [];
    orderCount.value = list.length;
    stats.value[0].value = String(orderCount.value);
    
    // Total spent for economies estimate (fake 30%)
    const totalSpent = list.reduce((sum: number, o: any) => sum + Number(o.totalAmount || 0), 0);
    if (totalSpent > 0) {
      stats.value[1].value = new Intl.NumberFormat('fr-FR').format(Math.floor(totalSpent * 0.3)) + ' FCFA';
    }
  } catch {}
});
</script>
