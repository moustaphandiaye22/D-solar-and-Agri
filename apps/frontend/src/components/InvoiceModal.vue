<template>
  <Transition name="fade">
    <div v-if="show" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 no-print">
      <div class="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] bg-white shadow-2xl animate-in zoom-in-95 duration-300">
        <!-- Close Button -->
        <button @click="$emit('close')" class="absolute right-6 top-6 z-10 rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 transition">
          <XIcon class="h-5 w-5" />
        </button>

        <!-- Invoice Content (Reusable) -->
        <div id="invoice-content" class="invoice-container">
          <!-- Invoice Header -->
          <div class="bg-slate-900 p-10 md:p-12 text-white flex flex-col md:flex-row justify-between items-start gap-8 print:bg-white print:text-slate-900 print:border-b print:border-slate-200">
            <div>
              <div class="flex items-center gap-3 mb-6">
                 <div class="h-12 w-12 bg-brand-500 rounded-2xl flex items-center justify-center">
                   <SunIcon class="h-8 w-8 text-white" />
                 </div>
                 <span class="text-2xl font-black tracking-tighter uppercase">Solar<span class="text-brand-400">Market</span></span>
              </div>
              <div class="space-y-1 text-xs text-slate-400 font-medium print:text-slate-500">
                <p>Avenue Cheikh Anta Diop, Dakar</p>
                <p>Sénégal, CP 11000</p>
                <p>Contact: +221 33 000 00 00</p>
                <p>NINEA: 006784532 2G3</p>
              </div>
            </div>
            <div class="text-right">
              <h2 class="text-4xl font-black uppercase tracking-tighter mb-4 text-brand-400 print:text-slate-900">FACTURE</h2>
              <div class="space-y-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                <p>N° #{{ order.id.split('-')[0].toUpperCase() }}</p>
                <p>Émis le: {{ formatDate(order.createdAt) }}</p>
              </div>
            </div>
          </div>

          <!-- Client & Order Info -->
          <div class="p-10 md:p-12 border-b border-slate-100 grid md:grid-cols-2 gap-12 bg-slate-50/50">
            <div>
              <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Facturé à</p>
              <div class="space-y-1 text-sm text-slate-600 font-medium">
                <p class="text-lg font-bold text-slate-900">{{ order.customer?.firstName }} {{ order.customer?.lastName }}</p>
                <p>{{ order.customer?.email }}</p>
                <p>{{ order.shippingAddress || 'Adresse non spécifiée' }}</p>
                <p>{{ order.customer?.phone || 'Pas de téléphone' }}</p>
              </div>
            </div>
            <div class="flex flex-col md:items-end">
              <div class="relative">
                 <div v-if="order.paymentStatus === 'paid'" class="absolute -left-12 top-0 transform -rotate-12 border-4 border-emerald-500/30 text-emerald-500 rounded-xl px-4 py-1 text-xl font-black uppercase tracking-widest pointer-events-none opacity-40">PAYÉ</div>
                 <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Détails de paiement</p>
                 <div class="space-y-1 text-sm text-slate-600 font-bold text-right">
                   <p class="capitalize">{{ (order.paymentMethod || 'Non spécifié').replace('-', ' ') }}</p>
                   <p class="text-[10px] text-slate-400 font-medium italic">Status: {{ order.status }}</p>
                 </div>
              </div>
            </div>
          </div>

          <!-- Items Table -->
          <div class="p-10 md:p-12">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b-2 border-slate-100">
                  <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Description</th>
                  <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Qté</th>
                  <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Prix Unitaire</th>
                  <th class="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Montant</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50">
                <tr v-for="item in order.items" :key="item.productId">
                  <td class="py-6">
                    <p class="font-bold text-slate-900">{{ item.name }}</p>
                    <p class="text-xs text-slate-400 mt-1">Garantie constructeur incluse</p>
                  </td>
                  <td class="py-6 text-center font-bold text-slate-600 tabular-nums">{{ item.quantity }}</td>
                  <td class="py-6 text-right font-bold text-slate-600 tabular-nums">{{ formatPrice(item.unitPrice) }}</td>
                  <td class="py-6 text-right font-black text-slate-900 tabular-nums">{{ formatPrice(item.unitPrice * item.quantity) }} FCFA</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Totals Breakdown -->
          <div class="bg-slate-900 p-10 md:p-12 text-white flex flex-col md:flex-row justify-between items-center gap-8 print:bg-white print:text-slate-900 print:border-t print:border-slate-200">
            <div class="text-center md:text-left">
              <p class="text-xs text-slate-400 font-medium mb-1">Status de la commande</p>
              <span class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest border" :class="statusBadgeClass(order.status)">
                 {{ order.status }}
              </span>
            </div>
            <div class="w-full md:w-80 space-y-4">
              <div class="flex justify-between text-sm">
                 <span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Sous-total HT</span>
                 <span class="font-bold tabular-nums">{{ formatPrice(Number(order.totalAmount) * 0.82) }} FCFA</span>
              </div>
              <div class="flex justify-between text-sm">
                 <span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">TVA (18%)</span>
                 <span class="font-bold tabular-nums">{{ formatPrice(Number(order.totalAmount) * 0.18) }} FCFA</span>
              </div>
              <div class="flex justify-between items-end border-t border-slate-800 pt-4 mt-4 print:border-slate-200">
                 <span class="text-lg font-black uppercase tracking-widest text-brand-400 print:text-slate-900">Total TTC</span>
                 <span class="text-3xl font-black tabular-nums">{{ formatPrice(order.totalAmount) }} <span class="text-xs font-medium text-slate-500">FCFA</span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Bar (Footer) -->
        <div class="bg-slate-50 p-6 flex justify-end gap-4 no-print border-t border-slate-100">
          <button @click="printInvoice" class="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 transition">
            <DownloadIcon class="h-4 w-4" />
            Imprimer la facture
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { 
  XIcon, 
  SunIcon, 
  DownloadIcon 
} from 'lucide-vue-next';

defineProps<{
  show: boolean;
  order: any;
}>();

defineEmits(['close']);

const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const statusBadgeClass = (status: string) => {
  const s = status?.toLowerCase();
  if (s === 'paid' || s === 'delivered') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  if (s === 'pending') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
};

const printInvoice = () => {
  window.print();
};
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
  .invoice-container {
    width: 100% !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    z-index: 9999 !important;
    background: white !important;
  }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
