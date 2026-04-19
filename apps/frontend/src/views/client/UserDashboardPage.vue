<template>
  <div class="mx-auto max-w-5xl space-y-10">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <p class="section-label mb-2">Espace client</p>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">
          Bonjour, {{ auth.user?.firstName || 'Client' }} 👋
        </h1>
      </div>
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-card">
        <LayoutDashboardIcon class="h-6 w-6 text-slate-400" />
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid gap-5 sm:grid-cols-3">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="group rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-card-hover"
      >
        <div class="mb-4 flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-110" :class="stat.color">
            <component :is="stat.icon" class="h-5 w-5" />
          </div>
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">{{ stat.label }}</p>
        </div>
        <p class="text-3xl font-extrabold text-slate-900">{{ stat.value }}</p>
        <p class="mt-1.5 text-xs font-medium text-slate-400">{{ stat.description }}</p>
      </div>
    </div>

    <!-- Recent Orders -->
    <section class="rounded-3xl border border-slate-200 bg-white shadow-card">
      <div class="flex items-center justify-between border-b border-slate-100 px-8 py-5">
        <div class="flex items-center gap-2">
          <ClipboardListIcon class="h-5 w-5 text-brand-600" />
          <h2 class="font-display text-lg font-extrabold text-slate-900">Mes dernières commandes</h2>
        </div>
        <RouterLink
          to="/orders"
          class="flex items-center gap-1.5 text-xs font-bold text-brand-600 transition hover:text-brand-700"
        >
          Voir tout
          <ArrowRightIcon class="h-3.5 w-3.5" />
        </RouterLink>
      </div>

      <!-- Loading -->
      <div v-if="loadingOrders" class="flex flex-col items-center justify-center py-20">
        <Loader2Icon class="mb-3 h-8 w-8 animate-spin text-brand-400" />
        <p class="text-sm font-medium italic text-slate-400">Chargement des commandes…</p>
      </div>

      <!-- Empty state -->
      <div
        v-else-if="!recentOrders.length"
        class="flex flex-col items-center justify-center py-20 text-center"
      >
        <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
          <PackageIcon class="h-8 w-8 text-slate-300" />
        </div>
        <p class="font-bold text-slate-700">Aucune commande pour l'instant</p>
        <p class="mt-1 text-sm text-slate-400">Vos commandes apparaîtront ici après votre premier achat.</p>
        <RouterLink
          to="/products"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          <ZapIcon class="h-4 w-4" />
          Explorer le catalogue
        </RouterLink>
      </div>

      <!-- Orders list -->
      <div v-else class="divide-y divide-slate-100">
        <div
          v-for="order in recentOrders"
          :key="order.id"
          class="group flex flex-col gap-4 px-8 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
        >
          <!-- Left: ID + date + items summary -->
          <div class="flex items-start gap-4">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50">
              <ShoppingBagIcon class="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <p class="text-sm font-extrabold text-slate-900">
                Commande <span class="font-mono text-brand-700">#{{ order.id.slice(-8).toUpperCase() }}</span>
              </p>
              <p class="mt-0.5 text-xs text-slate-400">{{ formatDate(order.createdAt) }}</p>
              <p class="mt-1.5 text-xs font-medium text-slate-500">
                {{ summarizeItems(order.items) }}
              </p>
            </div>
          </div>

          <!-- Right: status + total -->
          <div class="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:justify-center">
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider"
              :class="statusClass(order.status)"
            >
              <component :is="statusIcon(order.status)" class="h-3 w-3" />
              {{ statusLabel(order.status) }}
            </span>
            <p class="font-display text-base font-extrabold tabular-nums text-slate-900">
              {{ formatPrice(order.totalAmount) }}
              <span class="text-[10px] font-bold text-slate-400">FCFA</span>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="rounded-3xl border border-slate-200 bg-white p-8 shadow-card">
      <h2 class="mb-6 font-display text-lg font-extrabold text-slate-900">Actions rapides</h2>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <RouterLink
          v-for="action in actions"
          :key="action.to"
          :to="action.to"
          class="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center transition hover:border-brand-100 hover:bg-white hover:shadow-card"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-100 transition group-hover:bg-brand-50 group-hover:ring-brand-100">
            <component :is="action.icon" class="h-4 w-4 text-slate-400 transition group-hover:text-brand-600" />
          </div>
          <span class="text-xs font-bold text-slate-600 group-hover:text-slate-900">{{ action.label }}</span>
        </RouterLink>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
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
  SearchIcon,
  ClipboardListIcon,
  Loader2Icon,
  ShoppingBagIcon,
  CheckCircle2Icon,
  ClockIcon,
  TruckIcon,
  XCircleIcon,
  PackageCheckIcon,
} from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth';
import { fetchMyOrders } from '../../services/orders';

const auth = useAuthStore();

const loadingOrders = ref(true);
const orders = ref<any[]>([]);

// Show latest 5 orders only on dashboard
const recentOrders = computed(() => orders.value.slice(0, 5));

const stats = ref([
  {
    label: 'Commandes',
    value: '0',
    icon: PackageIcon,
    color: 'bg-blue-50 text-blue-600',
    description: 'Total des commandes passées',
  },
  {
    label: 'Économies',
    value: '0 FCFA',
    icon: ZapIcon,
    color: 'bg-emerald-50 text-emerald-600',
    description: 'Estimation économie énergie',
  },
  {
    label: 'Assistance',
    value: '6j/7',
    icon: HelpCircleIcon,
    color: 'bg-purple-50 text-purple-600',
    description: 'Support client disponible',
  },
]);

const actions = [
  { label: 'Catalogue',  to: '/products', icon: SearchIcon },
  { label: 'Panier',     to: '/cart',     icon: ShoppingCartIcon },
  { label: 'Profil',     to: '/profile',  icon: UserIcon },
  { label: 'Contact',    to: '/contact',  icon: PhoneIcon },
];

// ── Formatters ─────────────────────────────────────────────────
const formatPrice = (v: number | string) =>
  new Intl.NumberFormat('fr-FR').format(Number(v));

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

const summarizeItems = (items: any) => {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return 'Aucun article';
  const total = list.reduce((s: number, i: any) => s + (Number(i.quantity) || 1), 0);
  return `${total} article${total > 1 ? 's' : ''}`;
};

// ── Status helpers ──────────────────────────────────────────────
const statusLabel = (s: string) => ({
  pending:   'En attente',
  paid:      'Payée',
  shipped:   'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
}[s] ?? s);

const statusClass = (s: string) => ({
  pending:   'bg-amber-50  text-amber-700  border border-amber-200',
  paid:      'bg-blue-50   text-blue-700   border border-blue-200',
  shipped:   'bg-indigo-50 text-indigo-700 border border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  cancelled: 'bg-rose-50   text-rose-700   border border-rose-200',
}[s] ?? 'bg-slate-50 text-slate-600 border border-slate-200');

const statusIcon = (s: string) => ({
  pending:   ClockIcon,
  paid:      CheckCircle2Icon,
  shipped:   TruckIcon,
  delivered: PackageCheckIcon,
  cancelled: XCircleIcon,
}[s] ?? ClockIcon);

// ── Data fetching ───────────────────────────────────────────────
onMounted(async () => {
  try {
    const res = await fetchMyOrders();
    const list: any[] = res?.data ?? res ?? [];
    orders.value = list;

    stats.value[0].value = String(list.length);

    const totalSpent = list.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0,
    );
    if (totalSpent > 0) {
      stats.value[1].value =
        new Intl.NumberFormat('fr-FR').format(Math.floor(totalSpent * 0.3)) + ' FCFA';
    }
  } catch {
    // silently fail, UI already handles empty state
  } finally {
    loadingOrders.value = false;
  }
});
</script>
