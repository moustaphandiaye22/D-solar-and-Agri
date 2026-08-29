<template>
  <Transition name="fade">
    <div v-if="show" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div class="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] bg-white shadow-2xl">
        <!-- Close Button -->
        <button @click="$emit('close')" aria-label="Fermer la facture" class="absolute right-6 top-6 z-10 rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 transition">
          <XIcon class="h-5 w-5" />
        </button>

        <!-- Invoice Preview -->
        <div class="p-8 md:p-12">

          <!-- Header -->
          <div class="flex flex-col sm:flex-row justify-between items-start gap-6 pb-8 border-b-2 border-slate-100">
            <div>
              <div class="flex items-center gap-3 mb-4">
                <img src="/logos/d-solar-and-agri.svg" :alt="company.displayName" class="h-14 w-auto" />
                <div>
                  <p class="text-xl font-black tracking-tight text-slate-900 uppercase">{{ company.displayName }}</p>
                  <p class="text-xs text-slate-400 font-medium">Énergies solaires</p>
                </div>
              </div>
              <div class="space-y-0.5 text-xs text-slate-500 font-medium">
                <p>{{ company.addressLine1 }}</p>
                <p>{{ company.addressLine2 }}</p>
                <p>Tél / WhatsApp : {{ company.phone }}</p>
                <p>Email : {{ company.email }}</p>
                <p>N.I.N.E.A : {{ company.ninea }}</p>
                <p>RC : {{ company.rc }}</p>
                <p>Capital : {{ company.capital }}</p>
                <p>Client : {{ company.legalName }}</p>
                <p>Banque : {{ company.bankName }}</p>
                <p>Compte : {{ company.accountNumber }} · Clé RIB : {{ company.ribKey }}</p>
                <p>IBAN : {{ company.iban }}</p>
                <p>BIC : {{ company.bic }} · SWIFT : {{ company.swift }}</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <h2 class="text-4xl font-black uppercase tracking-tighter text-brand-600 mb-3">FACTURE</h2>
              <div class="space-y-1 text-sm font-bold text-slate-700">
                <p>N° <span class="font-black text-slate-900">#{{ order.id?.split('-')[0].toUpperCase() }}</span></p>
                <p class="text-xs text-slate-400 font-medium">Émis le {{ formatDate(order.createdAt) }}</p>
              </div>
              <!-- Payment status stamp -->
              <div class="mt-3 inline-block">
                <span v-if="order.paymentStatus === 'paid'"
                  class="inline-block rounded-xl border-2 border-emerald-400 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-emerald-600">
                  ✓ PAYÉ
                </span>
                <span v-else
                  class="inline-block rounded-xl border-2 border-amber-400 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-amber-600">
                  EN ATTENTE
                </span>
              </div>
            </div>
          </div>

          <!-- Client & Payment Info -->
          <div class="grid sm:grid-cols-2 gap-8 py-8 border-b border-slate-100">
            <div>
              <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">Facturé à</p>
              <div class="space-y-1 text-sm text-slate-700">
                <p class="text-base font-extrabold text-slate-900">
                  {{ order.customer?.firstName }} {{ order.customer?.lastName }}
                </p>
                <p>{{ order.customer?.email }}</p>
                <p>{{ order.customer?.phone || '—' }}</p>
                <p class="text-slate-500 mt-2">{{ order.shippingAddress || 'Adresse non spécifiée' }}</p>
              </div>
            </div>
            <div>
              <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">Informations de paiement</p>
              <div class="space-y-2 text-sm text-slate-700">
                <div class="flex justify-between">
                  <span class="text-slate-400 font-medium">Méthode</span>
                  <span class="font-bold capitalize">{{ (order.paymentMethod || 'Non spécifié').replace('-', ' ') }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400 font-medium">Statut commande</span>
                  <span class="font-bold capitalize">{{ translateStatus(order.status) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400 font-medium">Statut paiement</span>
                  <span :class="order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'" class="font-bold capitalize">
                    {{ order.paymentStatus === 'paid' ? 'Payé' : 'En attente' }}
                  </span>
                </div>
                <div v-if="paymentResult?.paymentReference" class="flex justify-between gap-4">
                  <span class="text-slate-400 font-medium">Référence</span>
                  <span class="font-bold text-right text-slate-700">{{ paymentResult.paymentReference }}</span>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="paymentResult?.instructions"
            class="mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900"
          >
            {{ paymentResult.instructions }}
          </div>

          <!-- Items Table -->
          <div class="py-8 border-b border-slate-100">
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Articles commandés</p>
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 rounded-xl">
                  <th class="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 rounded-l-xl">Produit</th>
                  <th class="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Qté</th>
                  <th class="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Prix unitaire</th>
                  <th class="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right rounded-r-xl">Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.productId" class="border-b border-slate-50">
                  <td class="px-4 py-4">
                    <p class="font-bold text-slate-900 text-sm">{{ item.name }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">Garantie constructeur incluse</p>
                  </td>
                  <td class="px-4 py-4 text-center font-bold text-slate-700 tabular-nums text-sm">{{ item.quantity }}</td>
                  <td class="px-4 py-4 text-right font-bold text-slate-700 tabular-nums text-sm">{{ formatPrice(item.unitPrice) }} FCFA</td>
                  <td class="px-4 py-4 text-right font-extrabold text-slate-900 tabular-nums text-sm">{{ formatPrice(item.unitPrice * item.quantity) }} FCFA</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Totals -->
          <div class="pt-6 flex justify-end">
            <div class="w-full max-w-xs space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-slate-500 font-medium">Sous-total HT</span>
                <span class="font-bold text-slate-700 tabular-nums">{{ formatPrice(getHT(order.totalAmount)) }} FCFA</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-slate-500 font-medium">TVA (18%)</span>
                <span class="font-bold text-slate-700 tabular-nums">{{ formatPrice(getTVA(order.totalAmount)) }} FCFA</span>
              </div>
              <div class="flex justify-between items-center border-t-2 border-slate-900 pt-4">
                <span class="text-base font-black text-slate-900 uppercase tracking-wide">Total TTC</span>
                <span class="text-2xl font-black text-brand-600 tabular-nums">{{ formatPrice(Number(order.totalAmount)) }} <span class="text-sm font-bold text-slate-500">FCFA</span></span>
              </div>
            </div>
          </div>

          <!-- Footer note -->
          <div class="mt-10 pt-6 border-t border-slate-100 text-center">
            <p class="text-xs text-slate-400 font-medium">
              Merci de votre confiance — {{ company.displayName }} · {{ companySummaryLine }}
            </p>
          </div>
        </div>

        <!-- Action Bar -->
        <div class="bg-slate-50 px-8 py-5 flex justify-end gap-3 border-t border-slate-100 rounded-b-[2.5rem]">
          <button @click="$emit('close')" class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 transition">
            Fermer
          </button>
          <button @click="printInvoice" class="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700 transition shadow-brand">
            <PrinterIcon class="h-4 w-4" />
            Imprimer la facture
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { XIcon, PrinterIcon } from 'lucide-vue-next';
import { useSettingsStore } from '../stores/settings';
import type { Order, PaymentInitiationResult } from '../types/models';
import { formatDate as formatLocaleDate, formatNumber } from '../utils/format';

const props = defineProps<{
  show: boolean;
  order: Order;
  paymentResult?: PaymentInitiationResult | null;
}>();

defineEmits(['close']);

const settingsStore = useSettingsStore();
const company = computed(() => settingsStore.company);
const formatPrice = (value: number) => formatNumber(Math.round(value));
const companySummaryLine = computed(
  () => `${company.value.addressLine1} · ${company.value.phone} · N.I.N.E.A: ${company.value.ninea}`,
);

/** HT = TTC / 1.18 — formule exacte */
const getHT = (ttc: number) => Math.round(Number(ttc) / 1.18);
/** TVA = TTC − HT, garantit HT + TVA = TTC sans écart d'arrondi */
const getTVA = (ttc: number) => Number(ttc) - getHT(ttc);

const formatDate = (dateStr: string) =>
  formatLocaleDate(dateStr, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const translateStatus = (status: string) => {
  const map: Record<string, string> = {
    pending: 'En attente',
    paid: 'Payée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };
  return map[status?.toLowerCase()] ?? status;
};

const printInvoice = () => {
  const o = props.order;
  const business = company.value;
  const logoUrl = `${window.location.origin}/logos/d-solar-and-agri.svg`;
  const paymentStamp =
    o.paymentStatus === 'paid'
      ? `<div class="stamp paid">✓ PAYÉ</div>`
      : `<div class="stamp pending">EN ATTENTE</div>`;

  const itemsRows = (o.items ?? [])
    .map(
      (item) => `
      <tr>
        <td>
          <strong>${item.name ?? '—'}</strong>
          <span class="sub">Garantie constructeur incluse</span>
        </td>
        <td class="center">${item.quantity}</td>
        <td class="right">${formatPrice(item.unitPrice)} FCFA</td>
        <td class="right bold">${formatPrice(item.unitPrice * item.quantity)} FCFA</td>
      </tr>`,
    )
    .join('');

  const totalAmount = Number(o.totalAmount);
  const ht = Math.round(totalAmount / 1.18);   // HT = TTC ÷ 1.18
  const tva = totalAmount - ht;                 // TVA = TTC − HT (18% exact, sans écart d'arrondi)

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Facture #${o.id?.split('-')[0].toUpperCase()} — ${business.displayName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 13px;
      color: #1e293b;
      background: white;
      padding: 40px 48px;
    }

    /* ── Header ── */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 28px;
      border-bottom: 2px solid #e2e8f0;
      margin-bottom: 28px;
    }
    .logo-block { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
    .logo-block img { height: 52px; width: auto; }
    .company-name { font-size: 18px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px; color: #0f172a; }
    .company-sub { font-size: 10px; color: #94a3b8; font-weight: 500; }
    .company-info p { font-size: 11px; color: #64748b; margin-bottom: 2px; }

    .invoice-meta { text-align: right; }
    .invoice-title { font-size: 38px; font-weight: 900; text-transform: uppercase; letter-spacing: -1px; color: #e8135a; margin-bottom: 10px; }
    .invoice-num { font-size: 14px; font-weight: 800; color: #0f172a; }
    .invoice-date { font-size: 11px; color: #94a3b8; margin-top: 3px; }

    .stamp {
      display: inline-block;
      margin-top: 10px;
      padding: 5px 14px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-width: 2px;
      border-style: solid;
    }
    .stamp.paid { border-color: #34d399; color: #059669; }
    .stamp.pending { border-color: #fbbf24; color: #d97706; }

    /* ── Client + Payment info ── */
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid #f1f5f9;
      margin-bottom: 24px;
    }
    .info-label {
      font-size: 9px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #94a3b8;
      margin-bottom: 10px;
    }
    .client-name { font-size: 15px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
    .client-info { font-size: 12px; color: #475569; margin-bottom: 2px; }
    .payment-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .payment-row .key { font-size: 11px; color: #94a3b8; }
    .payment-row .val { font-size: 11px; font-weight: 700; color: #1e293b; }
    .val.paid-status { color: #059669; }
    .val.pending-status { color: #d97706; }

    /* ── Table ── */
    .section-label {
      font-size: 9px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #94a3b8;
      margin-bottom: 12px;
    }
    table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
    thead tr { background: #f8fafc; }
    thead th {
      padding: 10px 14px;
      font-size: 9px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #94a3b8;
    }
    thead th:first-child { border-radius: 8px 0 0 8px; text-align: left; }
    thead th:last-child { border-radius: 0 8px 8px 0; }
    .center { text-align: center; }
    .right { text-align: right; }
    tbody tr { border-bottom: 1px solid #f8fafc; }
    tbody td { padding: 14px; font-size: 12px; color: #334155; vertical-align: top; }
    tbody td strong { display: block; font-weight: 700; color: #0f172a; font-size: 13px; }
    .sub { display: block; font-size: 10px; color: #94a3b8; margin-top: 2px; }
    .bold { font-weight: 800; color: #0f172a; }

    /* ── Totals ── */
    .totals-wrapper { display: flex; justify-content: flex-end; margin-bottom: 36px; }
    .totals { width: 300px; }
    .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 12px; }
    .total-row .label { color: #64748b; }
    .total-row .amount { font-weight: 700; color: #334155; }
    .total-final {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 14px;
      border-top: 2px solid #0f172a;
      margin-top: 6px;
    }
    .total-final .label { font-size: 14px; font-weight: 900; text-transform: uppercase; color: #0f172a; }
    .total-final .amount { font-size: 24px; font-weight: 900; color: #e8135a; }
    .total-final .currency { font-size: 11px; font-weight: 600; color: #94a3b8; margin-left: 4px; }

    /* ── Footer ── */
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 18px;
      text-align: center;
      font-size: 10px;
      color: #94a3b8;
      line-height: 1.6;
    }

    @media print {
      body { padding: 20px 32px; }
      @page { size: A4; margin: 15mm; }
    }
  </style>
</head>
<body>

  <!-- Header -->
  <div class="header">
    <div>
      <div class="logo-block">
        <img src="${logoUrl}" alt="${business.displayName}" />
        <div>
          <p class="company-name">${business.displayName}</p>
          <p class="company-sub">Énergies solaires</p>
        </div>
      </div>
      <div class="company-info">
        <p>${business.addressLine1}</p>
        <p>${business.addressLine2}</p>
        <p>Tél / WhatsApp : ${business.phone}</p>
        <p>Email : ${business.email}</p>
        <p>N.I.N.E.A : ${business.ninea}</p>
        <p>RC : ${business.rc}</p>
        <p>Capital : ${business.capital}</p>
        <p>Client : ${business.legalName}</p>
        <p>Banque : ${business.bankName}</p>
        <p>Compte : ${business.accountNumber} · Clé RIB : ${business.ribKey}</p>
        <p>IBAN : ${business.iban}</p>
        <p>BIC : ${business.bic} · SWIFT : ${business.swift}</p>
      </div>
    </div>
    <div class="invoice-meta">
      <div class="invoice-title">FACTURE</div>
      <div class="invoice-num">N° #${o.id?.split('-')[0].toUpperCase()}</div>
      <div class="invoice-date">Émis le ${formatDate(o.createdAt)}</div>
      ${paymentStamp}
    </div>
  </div>

  <!-- Client & Payment Info -->
  <div class="info-grid">
    <div>
      <p class="info-label">Facturé à</p>
      <p class="client-name">${o.customer?.firstName ?? ''} ${o.customer?.lastName ?? ''}</p>
      <p class="client-info">${o.customer?.email ?? '—'}</p>
      <p class="client-info">${o.customer?.phone ?? '—'}</p>
      <p class="client-info" style="margin-top:6px;color:#94a3b8;">${o.shippingAddress ?? 'Adresse non spécifiée'}</p>
    </div>
    <div>
      <p class="info-label">Informations de paiement</p>
      <div class="payment-row">
        <span class="key">Méthode</span>
        <span class="val">${(o.paymentMethod || 'Non spécifié').replace('-', ' ')}</span>
      </div>
      <div class="payment-row">
        <span class="key">Statut commande</span>
        <span class="val">${translateStatus(o.status)}</span>
      </div>
      <div class="payment-row">
        <span class="key">Statut paiement</span>
        <span class="val ${o.paymentStatus === 'paid' ? 'paid-status' : 'pending-status'}">
          ${o.paymentStatus === 'paid' ? 'Payé' : 'En attente'}
        </span>
      </div>
    </div>
  </div>

  <!-- Items -->
  <p class="section-label">Articles commandés</p>
  <table>
    <thead>
      <tr>
        <th style="text-align:left">Produit</th>
        <th class="center">Qté</th>
        <th class="right">Prix unitaire</th>
        <th class="right">Montant</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows}
    </tbody>
  </table>

  <!-- Totals -->
  <div class="totals-wrapper">
    <div class="totals">
      <div class="total-row">
        <span class="label">Sous-total HT</span>
        <span class="amount">${formatPrice(ht)} FCFA</span>
      </div>
      <div class="total-row">
        <span class="label">TVA (18%)</span>
        <span class="amount">${formatPrice(tva)} FCFA</span>
      </div>
      <div class="total-final">
        <span class="label">Total TTC</span>
        <span>
          <span class="amount">${formatPrice(totalAmount)}</span>
          <span class="currency">FCFA</span>
        </span>
      </div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <p>Merci de votre confiance &mdash; ${business.displayName}</p>
    <p>${companySummaryLine.value.replace(/·/g, '&bull;')}</p>
  </div>

  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() { window.close(); };
    };
  <\/script>
</body>
</html>`;

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
  }
};
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
