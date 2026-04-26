<template>
  <div class="mx-auto max-w-4xl">
    <!-- Breadcrumb / Back -->
    <div class="mb-6 flex items-center justify-between">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour
      </button>
      <RouterLink to="/products" class="text-xs font-bold text-brand-600 hover:underline">Continuer mes achats</RouterLink>
    </div>

    <div class="rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex items-center gap-3 mb-10">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
          <HistoryIcon class="h-5 w-5 text-brand-600" />
        </div>
        <h1 class="font-display text-3xl font-extrabold text-slate-900">Historique des commandes</h1>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center py-20 italic text-slate-400">
          <Loader2Icon class="h-8 w-8 animate-spin mb-2 text-brand-500" />
          Chargement de votre historique...
      </div>

      <template v-else-if="orders.length">
        <div class="space-y-6">
          <div v-for="order in orders" :key="order.id" class="group relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-6 transition hover:bg-white hover:shadow-lg">
            <div class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-start gap-4">
                <div class="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm border border-slate-100">
                  <BoxIcon class="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <p class="font-bold text-slate-900">Commande #{{ order.id.slice(0, 8) }}</p>
                    <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" :class="statusClass(order.status)">
                      {{ translateStatus(order.status) }}
                    </span>
                  </div>
                  <p class="text-xs font-medium text-slate-500">Passée le {{ formatDate(order.createdAt) }}</p>
                  <p class="mt-1 text-xs font-medium text-slate-400">Paiement : {{ translatePaymentStatus(order.paymentStatus) }}</p>
                  <p class="mt-1 text-xs font-medium text-slate-400">Livraison : {{ order.shippingAddress || 'Adresse non renseignée' }}</p>
                  <div class="mt-3 flex flex-wrap gap-2">
                     <div v-for="item in (order.items || [])" :key="item.productId" class="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-slate-600 border border-slate-100">
                        {{ item.name || 'Produit' }} (x{{ item.quantity }})
                     </div>
                  </div>
                </div>
              </div>

              <div class="flex flex-col items-end gap-3 self-end sm:self-center">
                <div class="text-right">
                  <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Montant total</p>
                  <p class="text-xl font-extrabold text-slate-900">{{ formatPrice(order.totalAmount) }} <span class="text-xs font-semibold text-slate-500">FCFA</span></p>
                </div>
                <div class="flex flex-wrap justify-end gap-2">
                  <button @click="openInvoice(order)" class="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-700 transition hover:bg-slate-50">
                     <FileTextIcon class="h-3.5 w-3.5 text-slate-400" />
                     Détails de facture
                  </button>
                  <button @click="downloadInvoice(order)" class="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-700 transition hover:bg-slate-50">
                    Télécharger
                  </button>
                  <button
                    v-if="order.paymentStatus !== 'paid'"
                    @click="retryPayment(order)"
                    class="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-[10px] font-bold text-white transition hover:bg-brand-700"
                  >
                    Réessayer le paiement
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <InvoiceModal 
          v-if="selectedOrder" 
          :show="isModalOpen" 
          :order="selectedOrder" 
          @close="closeModal" 
        />
      </template>

      <div v-else class="py-20 text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50 mb-6 border border-dashed border-slate-200">
             <PackageSearchIcon class="h-10 w-10 text-slate-300" />
          </div>
          <h3 class="text-lg font-bold text-slate-800">Aucune commande trouvée</h3>
          <p class="mt-2 text-sm text-slate-500 max-w-sm mx-auto">Vous n'avez pas encore passé de commande sur Velox Energie.</p>
          <RouterLink to="/products" class="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-700">
            Commencer mes achats
          </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { 
  ArrowLeftIcon, 
  HistoryIcon, 
  Loader2Icon, 
  BoxIcon, 
  FileTextIcon, 
  PackageSearchIcon 
} from 'lucide-vue-next';
import { fetchMyOrders } from '../../services/orders';
import { initiatePayment } from '../../services/payments';
import InvoiceModal from '../../components/InvoiceModal.vue';
import { useToastStore } from '../../stores/toast';
import {
  formatDate as formatLocaleDate,
  formatNumber as formatPrice,
} from '../../utils/format';
import type { Order } from '../../types/models';

const router = useRouter();
const toast = useToastStore();
const orders = ref<Order[]>([]);
const loading = ref(false);
const isModalOpen = ref(false);
const selectedOrder = ref<Order | null>(null);

const openInvoice = (order: Order) => {
  selectedOrder.value = order;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  setTimeout(() => {
    selectedOrder.value = null;
  }, 300);
};

const downloadInvoice = (order: Order) => {
  openInvoice(order);
  setTimeout(() => {
    window.print();
  }, 250);
};

const retryPayment = async (order: Order) => {
  try {
    const result = await initiatePayment({
      provider: order.paymentMethod as 'bank-transfer' | 'card' | 'orange-money' | 'wave',
      amount: Number(order.totalAmount),
      currency: 'XOF',
      items: order.items.map((item) => ({ name: item.name, quantity: item.quantity })),
      orderId: order.id,
    });
    if (result.checkoutUrl) {
      window.location.assign(result.checkoutUrl);
      return;
    }
    toast.success(result.instructions ?? 'Paiement relancé avec succès.');
  } catch {
    toast.error("Impossible de relancer ce paiement pour le moment.");
  }
};

const formatDate = (dateStr: string) => {
  return formatLocaleDate(dateStr, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const statusClass = (status: string) => {
  const s = status?.toLowerCase();
  if (s === 'paid' || s === 'delivered') return 'bg-emerald-50 text-emerald-700';
  if (s === 'pending') return 'bg-amber-50 text-amber-700';
  if (s === 'cancelled') return 'bg-rose-50 text-rose-700';
  return 'bg-slate-100 text-slate-600';
};

const translatePaymentStatus = (status: string) => {
  const map: Record<string, string> = {
    paid: 'Payé',
    pending: 'En attente',
    failed: 'Échoué',
    refunded: 'Remboursé',
  };
  return map[status?.toLowerCase()] || status;
};

const translateStatus = (status: string) => {
  const map: Record<string, string> = {
    pending: 'En attente',
    paid: 'Payée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };
  return map[status.toLowerCase()] || status;
};

onMounted(async () => {
  loading.value = true;
  try {
    const response = await fetchMyOrders({ page: 1, limit: 1000 });
    orders.value = response.data;
  } catch {
    orders.value = [];
  } finally {
    loading.value = false;
  }
});
</script>
