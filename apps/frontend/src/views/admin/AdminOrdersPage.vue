<template>
  <div class="mx-auto max-w-7xl">
    <!-- Admin Navigation -->
    <nav class="flex gap-2 mb-8 p-1.5 bg-slate-100/80 rounded-2xl w-fit border border-slate-200 shadow-inner">
      <RouterLink 
        to="/admin" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <BoxIcon class="h-4 w-4" />
        Inventaire
      </RouterLink>
      <RouterLink 
        to="/admin/orders" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <PackageIcon class="h-4 w-4" />
        Commandes
      </RouterLink>
      <RouterLink 
        to="/admin/users" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <UsersIcon class="h-4 w-4" />
        Utilisateurs
      </RouterLink>
    </nav>

    <!-- Header -->
    <header class="mb-10">
      <div class="flex items-center gap-2 text-slate-500 mb-2">
        <PackageIcon class="h-4 w-4" />
        <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Administration</p>
      </div>
      <div class="flex items-center justify-between flex-wrap gap-4">
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Gestion des Commandes</h1>
        <div class="flex items-center gap-3">
          <!-- Status filter pills -->
          <div class="flex items-center gap-2 flex-wrap">
            <button
              v-for="f in statusFilters"
              :key="f.value"
              @click="activeFilter = f.value; currentPage = 1"
              :class="activeFilter === f.value
                ? 'bg-slate-900 text-white shadow-lg'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'"
              class="rounded-xl px-4 py-2 text-xs font-bold transition"
            >
              {{ f.label }}
              <span v-if="f.count !== undefined" class="ml-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-black"
                :class="activeFilter === f.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'">
                {{ f.count }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Stats Row -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div v-for="stat in statsCards" :key="stat.label"
        class="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-4 shadow-sm">
        <div class="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" :class="stat.bg">
          <component :is="stat.icon" class="h-5 w-5" :class="stat.color" />
        </div>
        <div>
          <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400">{{ stat.label }}</p>
          <p class="text-xl font-extrabold text-slate-900 tabular-nums">{{ stat.value }}</p>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="mb-6 relative">
      <SearchIcon class="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        v-model="search"
        type="text"
        placeholder="Rechercher par ID commande ou nom client..."
        class="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm outline-none focus:border-brand-500 shadow-sm transition"
      />
    </div>

    <!-- Orders Table -->
    <div class="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-24">
        <Loader2Icon class="h-8 w-8 animate-spin text-brand-500" />
      </div>

      <template v-else>
        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-left min-w-[700px]">
            <thead class="bg-slate-50 border-b border-slate-100">
              <tr>
                <th class="py-4 pl-6 text-[10px] font-black uppercase tracking-widest text-slate-400">N° Commande</th>
                <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Client</th>
                <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Articles</th>
                <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Paiement</th>
                <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Montant</th>
                <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Statut</th>
                <th class="py-4 pr-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="order in paginatedOrders" :key="order.id" class="group hover:bg-slate-50/50 transition">
                <!-- ID -->
                <td class="py-5 pl-6">
                  <div>
                    <p class="text-xs font-black text-slate-900 uppercase tracking-wider">#{{ order.id.split('-')[0].toUpperCase() }}</p>
                    <p class="text-[10px] text-slate-400 mt-0.5">{{ formatDate(order.createdAt) }}</p>
                  </div>
                </td>

                <!-- Client -->
                <td class="py-5">
                  <div class="flex items-center gap-3">
                    <div class="h-8 w-8 rounded-full bg-brand-50 flex items-center justify-center shrink-0 border border-brand-100">
                      <span class="text-xs font-black text-brand-600">
                        {{ (order.customer?.firstName ?? 'C').charAt(0) }}
                      </span>
                    </div>
                    <div>
                      <p class="text-sm font-bold text-slate-900">{{ order.customer?.firstName }} {{ order.customer?.lastName }}</p>
                      <p class="text-[10px] text-slate-400">{{ order.customer?.email }}</p>
                    </div>
                  </div>
                </td>

                <!-- Items count -->
                <td class="py-5">
                  <span class="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">
                    {{ Array.isArray(order.items) ? order.items.length : 0 }} article(s)
                  </span>
                </td>

                <!-- Payment -->
                <td class="py-5">
                  <div class="flex items-center gap-2">
                    <component :is="paymentIcon(order.paymentMethod)" class="h-4 w-4 text-slate-400 shrink-0" />
                    <span class="text-xs font-medium text-slate-600 capitalize">{{ order.paymentMethod }}</span>
                  </div>
                </td>

                <!-- Amount -->
                <td class="py-5 text-right">
                  <p class="text-sm font-extrabold text-slate-900 tabular-nums">{{ formatPrice(order.totalAmount) }}</p>
                  <p class="text-[9px] text-slate-400 font-medium">FCFA</p>
                </td>

                <!-- Status badge -->
                <td class="py-5">
                  <span :class="statusBadge(order.status).classes" class="rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                    <span class="h-1.5 w-1.5 rounded-full" :class="statusBadge(order.status).dot"></span>
                    {{ statusBadge(order.status).label }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="py-5 pr-6 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      @click="openDetail(order)"
                      class="h-8 px-3 rounded-lg bg-slate-100 text-xs font-bold text-slate-600 hover:bg-brand-50 hover:text-brand-600 transition flex items-center gap-1.5"
                    >
                      <EyeIcon class="h-3.5 w-3.5" />
                      Voir
                    </button>
                    <select
                      @change="updateStatus(order.id, ($event.target as HTMLSelectElement).value)"
                      :value="order.status"
                      class="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 cursor-pointer focus:border-brand-500 outline-none"
                    >
                      <option value="pending">En attente</option>
                      <option value="paid">Payée</option>
                      <option value="shipped">Expédiée</option>
                      <option value="delivered">Livrée</option>
                      <option value="cancelled">Annulée</option>
                    </select>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty -->
        <div v-if="!filteredOrders.length" class="py-20 text-center">
          <PackageSearchIcon class="h-12 w-12 text-slate-200 mx-auto mb-4" />
          <p class="text-sm font-medium text-slate-400 italic">Aucune commande trouvée.</p>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <p class="text-xs text-slate-400 font-medium">
            Page {{ currentPage }} / {{ totalPages }} · {{ filteredOrders.length }} commandes
          </p>
          <div class="flex items-center gap-2">
            <button @click="currentPage--" :disabled="currentPage <= 1"
              class="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-brand-600 hover:border-brand-300 disabled:opacity-30 disabled:cursor-not-allowed transition">
              <ChevronLeftIcon class="h-4 w-4" />
            </button>
            <span class="text-sm font-bold text-slate-700 px-2">{{ currentPage }}</span>
            <button @click="currentPage++" :disabled="currentPage >= totalPages"
              class="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-brand-600 hover:border-brand-300 disabled:opacity-30 disabled:cursor-not-allowed transition">
              <ChevronRightIcon class="h-4 w-4" />
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Order Detail Modal -->
    <Transition name="fade">
      <div v-if="selectedOrder" class="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div class="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-y-auto max-h-[90vh]">
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-8 border-b border-slate-100">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Détails commande</p>
              <h2 class="text-xl font-extrabold text-slate-900 mt-1">#{{ selectedOrder.id.split('-')[0].toUpperCase() }}</h2>
            </div>
            <button @click="selectedOrder = null" class="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition">
              <XIcon class="h-5 w-5 text-slate-600" />
            </button>
          </div>

          <div class="p-8 space-y-6">
            <!-- Client info -->
            <div class="rounded-2xl bg-slate-50 p-5">
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Client</p>
              <div class="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p class="text-[10px] text-slate-400 font-medium">Nom</p>
                  <p class="font-bold text-slate-900">{{ selectedOrder.customer?.firstName }} {{ selectedOrder.customer?.lastName }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400 font-medium">Email</p>
                  <p class="font-bold text-slate-900">{{ selectedOrder.customer?.email }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400 font-medium">Téléphone</p>
                  <p class="font-bold text-slate-900">{{ selectedOrder.customer?.phone ?? '—' }}</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400 font-medium">Adresse livraison</p>
                  <p class="font-bold text-slate-900">{{ selectedOrder.shippingAddress ?? '—' }}</p>
                </div>
              </div>
            </div>

            <!-- Items -->
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Articles commandés</p>
              <div class="space-y-3">
                <div v-for="(item, i) in selectedOrder.items" :key="i"
                  class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <div>
                    <p class="text-sm font-bold text-slate-900">{{ item.name }}</p>
                    <p class="text-xs text-slate-400">Qté : {{ item.quantity }}</p>
                  </div>
                  <p class="text-sm font-extrabold text-slate-900 tabular-nums">
                    {{ formatPrice(item.unitPrice * item.quantity) }} FCFA
                  </p>
                </div>
              </div>
            </div>

            <!-- Totals -->
            <div class="rounded-2xl bg-slate-900 text-white p-5 space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-slate-400">Sous-total HT</span>
                <span class="font-bold">{{ formatPrice(Number(selectedOrder.totalAmount) * 0.82) }} FCFA</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-slate-400">TVA (18%)</span>
                <span class="font-bold">{{ formatPrice(Number(selectedOrder.totalAmount) * 0.18) }} FCFA</span>
              </div>
              <div class="flex justify-between items-end border-t border-slate-800 pt-3 mt-2">
                <span class="font-black text-brand-400 uppercase tracking-wider text-xs">Total TTC</span>
                <span class="text-2xl font-black">{{ formatPrice(selectedOrder.totalAmount) }} FCFA</span>
              </div>
            </div>

            <!-- Status Updater -->
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Mettre à jour le statut</p>
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  v-for="s in orderStatuses"
                  :key="s.value"
                  @click="updateStatus(selectedOrder.id, s.value)"
                  :class="selectedOrder.status === s.value ? s.active : s.inactive"
                  class="rounded-xl py-2.5 text-[10px] font-black uppercase tracking-wider transition"
                >
                  {{ s.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  PackageIcon, PackageSearchIcon, SearchIcon, Loader2Icon,
  EyeIcon, ChevronLeftIcon, ChevronRightIcon, XIcon,
  CreditCardIcon, SmartphoneIcon, TrendingUpIcon, CheckCircle2Icon,
  BoxIcon, UsersIcon
} from 'lucide-vue-next';
import {
  fetchAdminOrders,
  updateOrderStatus as saveOrderStatus,
} from '../../services/orders';
import { useToastStore } from '../../stores/toast';
import { extractApiErrorMessage } from '../../utils/api';
import {
  formatCurrency,
  formatDate as formatLocaleDate,
  formatNumber as formatPrice,
} from '../../utils/format';
import type { Order, OrderStatus } from '../../types/models';

type OrderFilter = 'all' | OrderStatus;

const toast = useToastStore();
const orders = ref<Order[]>([]);
const loading = ref(false);
const search = ref('');
const activeFilter = ref<OrderFilter>('all');
const currentPage = ref(1);
const PAGE_SIZE = 10;
const selectedOrder = ref<Order | null>(null);

const orderStatuses: Array<{
  value: OrderStatus;
  label: string;
  active: string;
  inactive: string;
}> = [
  { value: 'pending',   label: 'Attente',  active: 'bg-amber-500 text-white', inactive: 'border border-amber-200 text-amber-600 hover:bg-amber-50' },
  { value: 'paid',      label: 'Payée',    active: 'bg-blue-500 text-white',   inactive: 'border border-blue-200 text-blue-600 hover:bg-blue-50' },
  { value: 'shipped',   label: 'Expédiée', active: 'bg-purple-500 text-white', inactive: 'border border-purple-200 text-purple-600 hover:bg-purple-50' },
  { value: 'delivered', label: 'Livrée',   active: 'bg-emerald-500 text-white',inactive: 'border border-emerald-200 text-emerald-600 hover:bg-emerald-50' },
  { value: 'cancelled', label: 'Annulée',  active: 'bg-rose-500 text-white',   inactive: 'border border-rose-200 text-rose-600 hover:bg-rose-50' },
];

const statusFilters = computed<Array<{ value: OrderFilter; label: string; count: number }>>(() => [
  { value: 'all',       label: 'Toutes',   count: orders.value.length },
  { value: 'pending',   label: 'En attente', count: orders.value.filter(o => o.status === 'pending').length },
  { value: 'paid',      label: 'Payées',   count: orders.value.filter(o => o.status === 'paid').length },
  { value: 'shipped',   label: 'Expédiées', count: orders.value.filter(o => o.status === 'shipped').length },
  { value: 'delivered', label: 'Livrées',  count: orders.value.filter(o => o.status === 'delivered').length },
  { value: 'cancelled', label: 'Annulées', count: orders.value.filter(o => o.status === 'cancelled').length },
]);

const statsCards = computed(() => {
  const total = orders.value.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  return [
    { label: 'Total commandes', value: orders.value.length, icon: PackageIcon, bg: 'bg-blue-50', color: 'text-blue-600' },
    { label: 'En attente', value: orders.value.filter(o => o.status === 'pending').length, icon: PackageSearchIcon, bg: 'bg-amber-50', color: 'text-amber-600' },
    { label: 'Livrées', value: orders.value.filter(o => o.status === 'delivered').length, icon: CheckCircle2Icon, bg: 'bg-emerald-50', color: 'text-emerald-600' },
    { label: 'CA Total', value: formatCurrency(total), icon: TrendingUpIcon, bg: 'bg-purple-50', color: 'text-purple-600' },
  ];
});

const includesQuery = (value: string | null | undefined, query: string) =>
  value?.toLowerCase().includes(query) ?? false;

const filteredOrders = computed(() => {
  let list = orders.value;
  if (activeFilter.value !== 'all') {
    list = list.filter(o => o.status === activeFilter.value);
  }
  if (search.value) {
    const q = search.value.toLowerCase();
    list = list.filter(o =>
      o.id.toLowerCase().includes(q) ||
      includesQuery(o.customer?.firstName, q) ||
      includesQuery(o.customer?.lastName, q) ||
      includesQuery(o.customer?.email, q)
    );
  }
  return list;
});

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / PAGE_SIZE));

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredOrders.value.slice(start, start + PAGE_SIZE);
});

watch([search, activeFilter], () => { currentPage.value = 1; });

const formatDate = (d: string) =>
  formatLocaleDate(d, { day: '2-digit', month: 'short', year: 'numeric' });

const paymentIcon = (method: string) => {
  if (method.toLowerCase().includes('card')) return CreditCardIcon;
  return SmartphoneIcon;
};

const statusBadge = (status: string) => {
  const map: Record<string, { classes: string; dot: string; label: string }> = {
    pending:   { classes: 'bg-amber-50 text-amber-700 border border-amber-100',  dot: 'bg-amber-500',  label: 'En attente' },
    paid:      { classes: 'bg-blue-50 text-blue-700 border border-blue-100',    dot: 'bg-blue-500',   label: 'Payée' },
    shipped:   { classes: 'bg-purple-50 text-purple-700 border border-purple-100', dot: 'bg-purple-500', label: 'Expédiée' },
    delivered: { classes: 'bg-emerald-50 text-emerald-700 border border-emerald-100', dot: 'bg-emerald-500 animate-pulse', label: 'Livrée' },
    cancelled: { classes: 'bg-rose-50 text-rose-700 border border-rose-100',    dot: 'bg-rose-500',   label: 'Annulée' },
  };
  return map[status] ?? { classes: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400', label: status };
};

const openDetail = (order: Order) => {
  selectedOrder.value = { ...order };
};

const updateStatus = async (orderId: string, status: string) => {
  try {
    const updatedOrder = await saveOrderStatus(orderId, status as OrderStatus);
    const orderIndex = orders.value.findIndex((order) => order.id === orderId);
    if (orderIndex >= 0) {
      orders.value.splice(orderIndex, 1, updatedOrder);
    }
    if (selectedOrder.value?.id === orderId) {
      selectedOrder.value = updatedOrder;
    }
    toast.success(`Statut mis à jour : ${statusBadge(updatedOrder.status).label}`);
  } catch (err: unknown) {
    toast.error(extractApiErrorMessage(err, 'Erreur lors de la mise à jour.'));
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    const response = await fetchAdminOrders({ page: 1, limit: 1000 });
    orders.value = response.data;
  } catch {
    toast.error('Erreur lors du chargement des commandes.');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
