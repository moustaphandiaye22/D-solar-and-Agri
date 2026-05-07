<template>
  <div class="mx-auto max-w-7xl">
    <AdminNav />

    <header class="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div class="mb-2 flex items-center gap-2 text-slate-500">
          <SettingsIcon class="h-4 w-4" />
          <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Administration</p>
        </div>
        <h1 class="font-display text-4xl font-extrabold text-slate-900">Paramètres société</h1>
        <p class="mt-2 text-sm text-slate-500">
          Informations officielles utilisées dans les factures, contacts, devis et virements bancaires.
        </p>
      </div>

      <button
        type="button"
        :disabled="settingsStore.saving"
        class="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        @click="saveSettings"
      >
        <SaveIcon class="h-4 w-4" />
        {{ settingsStore.saving ? 'Enregistrement...' : 'Enregistrer' }}
      </button>
    </header>

    <form class="grid gap-6 lg:grid-cols-2" @submit.prevent="saveSettings">
      <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-6 flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <Building2Icon class="h-5 w-5 text-brand-600" />
          </div>
          <h2 class="text-xl font-bold text-slate-900">Identité</h2>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label v-for="field in identityFields" :key="field.key" class="space-y-2" :class="field.class">
            <span class="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{{ field.label }}</span>
            <input
              v-model="form[field.key]"
              :type="field.type ?? 'text'"
              class="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              :placeholder="field.label"
            />
          </label>
        </div>
      </section>

      <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-6 flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
            <LandmarkIcon class="h-5 w-5 text-emerald-600" />
          </div>
          <h2 class="text-xl font-bold text-slate-900">Coordonnées bancaires</h2>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label v-for="field in bankFields" :key="field.key" class="space-y-2" :class="field.class">
            <span class="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{{ field.label }}</span>
            <input
              v-model="form[field.key]"
              class="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              :placeholder="field.label"
            />
          </label>
        </div>
      </section>
    </form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { Building2Icon, LandmarkIcon, SaveIcon, SettingsIcon } from 'lucide-vue-next';
import AdminNav from '../../components/AdminNav.vue';
import { useSettingsStore } from '../../stores/settings';
import { useToastStore } from '../../stores/toast';
import type { CompanySettings } from '../../services/settings';

type EditableField = keyof Omit<CompanySettings, 'coordinates'> | 'latitude' | 'longitude';

const settingsStore = useSettingsStore();
const toastStore = useToastStore();

const form = reactive<Record<EditableField, string>>({
  legalName: '',
  displayName: '',
  addressLine1: '',
  addressLine2: '',
  locationLabel: '',
  latitude: '',
  longitude: '',
  capital: '',
  phone: '',
  whatsapp: '',
  email: '',
  ninea: '',
  rc: '',
  bankName: '',
  bankCode: '',
  branchCode: '',
  accountNumber: '',
  ribKey: '',
  iban: '',
  bic: '',
  swift: '',
  bankAccount: '',
});

const identityFields: Array<{ key: EditableField; label: string; type?: string; class?: string }> = [
  { key: 'legalName', label: 'Raison sociale' },
  { key: 'displayName', label: 'Nom affiché' },
  { key: 'ninea', label: 'N.I.N.E.A' },
  { key: 'rc', label: 'RC' },
  { key: 'capital', label: 'Capital' },
  { key: 'email', label: 'Email du site', type: 'email' },
  { key: 'phone', label: 'Téléphone' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'addressLine1', label: 'Adresse ligne 1', class: 'sm:col-span-2' },
  { key: 'addressLine2', label: 'Adresse ligne 2', class: 'sm:col-span-2' },
  { key: 'locationLabel', label: 'Libellé carte', class: 'sm:col-span-2' },
  { key: 'latitude', label: 'Latitude', type: 'number' },
  { key: 'longitude', label: 'Longitude', type: 'number' },
];

const bankFields: Array<{ key: EditableField; label: string; class?: string }> = [
  { key: 'bankName', label: 'Banque' },
  { key: 'bankCode', label: 'Code banque' },
  { key: 'branchCode', label: 'Code guichet' },
  { key: 'accountNumber', label: 'N° de compte' },
  { key: 'ribKey', label: 'Clé RIB' },
  { key: 'bic', label: 'BIC' },
  { key: 'swift', label: 'SWIFT' },
  { key: 'iban', label: 'IBAN', class: 'sm:col-span-2' },
  { key: 'bankAccount', label: 'Libellé compte', class: 'sm:col-span-2' },
];

const syncForm = (company: CompanySettings) => {
  form.legalName = company.legalName;
  form.displayName = company.displayName;
  form.addressLine1 = company.addressLine1;
  form.addressLine2 = company.addressLine2;
  form.locationLabel = company.locationLabel;
  form.latitude = String(company.coordinates.lat);
  form.longitude = String(company.coordinates.lng);
  form.capital = company.capital;
  form.phone = company.phone;
  form.whatsapp = company.whatsapp;
  form.email = company.email;
  form.ninea = company.ninea;
  form.rc = company.rc;
  form.bankName = company.bankName;
  form.bankCode = company.bankCode;
  form.branchCode = company.branchCode;
  form.accountNumber = company.accountNumber;
  form.ribKey = company.ribKey;
  form.iban = company.iban;
  form.bic = company.bic;
  form.swift = company.swift;
  form.bankAccount = company.bankAccount;
};

const saveSettings = async () => {
  await settingsStore.updateCompany({
    legalName: form.legalName,
    displayName: form.displayName,
    addressLine1: form.addressLine1,
    addressLine2: form.addressLine2,
    locationLabel: form.locationLabel,
    coordinates: {
      lat: Number(form.latitude),
      lng: Number(form.longitude),
    },
    capital: form.capital,
    phone: form.phone,
    whatsapp: form.whatsapp,
    email: form.email,
    ninea: form.ninea,
    rc: form.rc,
    bankName: form.bankName,
    bankCode: form.bankCode,
    branchCode: form.branchCode,
    accountNumber: form.accountNumber,
    ribKey: form.ribKey,
    iban: form.iban,
    bic: form.bic,
    swift: form.swift,
    bankAccount: form.bankAccount,
  });
  toastStore.success('Paramètres société enregistrés.');
};

watch(
  () => settingsStore.company,
  (company) => syncForm(company),
  { immediate: true },
);

onMounted(() => {
  void settingsStore.hydrate();
});
</script>
