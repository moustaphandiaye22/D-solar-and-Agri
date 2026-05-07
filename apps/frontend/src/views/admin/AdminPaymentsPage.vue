<template>
  <div class="mx-auto max-w-7xl space-y-8">
    <AdminNav />

    <header class="flex items-center justify-between gap-4">
      <div>
        <p class="text-[10px] uppercase font-bold tracking-[0.3em] text-slate-500">Administration</p>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Suivi des paiements</h1>
      </div>
      <button @click="downloadCsv" class="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">Exporter CSV</button>
    </header>

    <div class="grid gap-4 md:grid-cols-3">
      <select v-model="providerFilter" class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500">
        <option value="">Tous les modes</option>
        <option value="bank-transfer">Virement</option>
        <option value="orange-money">Orange Money</option>
        <option value="wave">Wave</option>
      </select>
      <select v-model="statusFilter" class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500">
        <option value="">Tous les statuts</option>
        <option value="pending">En attente</option>
        <option value="awaiting_manual_confirmation">Validation manuelle</option>
        <option value="paid">Payé</option>
        <option value="failed">Échoué</option>
        <option value="cancelled">Annulé</option>
      </select>
      <button @click="loadPayments" class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">Actualiser</button>
    </div>

    <div class="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div v-if="loading" class="py-20 text-center text-slate-400">Chargement des paiements...</div>
      <table v-else class="w-full min-w-[760px] text-left">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Référence</th>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Mode</th>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Statut</th>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Montant</th>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Commande</th>
            <th class="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Créé le</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="payment in payments" :key="payment.id">
            <td class="px-6 py-4 text-sm font-bold text-slate-900">{{ payment.reference }}</td>
            <td class="px-6 py-4 text-sm text-slate-600">{{ translateProvider(payment.provider) }}</td>
            <td class="px-6 py-4 text-sm font-semibold" :class="paymentStatusClass(payment.status)">
              {{ translatePaymentStatus(payment.status) }}
            </td>
            <td class="px-6 py-4 text-sm font-bold text-slate-900">{{ formatPrice(payment.amount) }} {{ payment.currency }}</td>
            <td class="px-6 py-4 text-sm text-slate-600">#{{ payment.orderId.slice(0, 8) }}</td>
            <td class="px-6 py-4 text-sm text-slate-500">{{ formatDate(payment.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import AdminNav from '../../components/AdminNav.vue';
import { exportAdminPaymentTransactions, fetchAdminPaymentTransactions } from '../../services/admin-payments';
import { formatDate as formatLocaleDate, formatNumber as formatPrice } from '../../utils/format';
import type { PaymentTransaction } from '../../types/models';

const loading = ref(false);
const payments = ref<PaymentTransaction[]>([]);
const providerFilter = ref('');
const statusFilter = ref('');

const formatDate = (value: string) => formatLocaleDate(value, { day: '2-digit', month: 'short', year: 'numeric' });

const translateProvider = (provider: string) => {
  const map: Record<string, string> = {
    'bank-transfer': 'Virement bancaire',
    'orange-money': 'Orange Money',
    wave: 'Wave',
  };
  return map[provider] ?? provider;
};

const translatePaymentStatus = (status: string) => {
  const map: Record<string, string> = {
    pending: 'En attente',
    awaiting_customer_action: 'Action client requise',
    awaiting_manual_confirmation: 'Validation manuelle',
    paid: 'Payé',
    failed: 'Échoué',
    cancelled: 'Annulé',
  };
  return map[status] ?? status;
};

const paymentStatusClass = (status: string) => {
  if (status === 'paid') return 'text-emerald-600';
  if (status === 'failed' || status === 'cancelled') return 'text-rose-600';
  if (status === 'awaiting_manual_confirmation') return 'text-amber-600';
  return 'text-slate-600';
};

const loadPayments = async () => {
  loading.value = true;
  try {
    payments.value = await fetchAdminPaymentTransactions({
      provider: providerFilter.value || undefined,
      status: statusFilter.value || undefined,
    });
  } finally {
    loading.value = false;
  }
};

const downloadCsv = async () => {
  const csv = await exportAdminPaymentTransactions();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'paiements.csv';
  link.click();
  URL.revokeObjectURL(url);
};

onMounted(loadPayments);
</script>
