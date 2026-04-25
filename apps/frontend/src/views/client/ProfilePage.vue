<template>
  <div class="mx-auto max-w-4xl">
    <!-- Breadcrumb / Back -->
    <div class="mb-6">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour
      </button>
    </div>

    <div class="rounded-3xl border border-slate-200 bg-white p-8">
      <div class="flex items-center gap-3 mb-10">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
          <SettingsIcon class="h-5 w-5 text-brand-600" />
        </div>
        <div>
          <h1 class="font-display text-3xl font-extrabold text-slate-900">Paramètres du profil</h1>
          <p class="text-sm text-slate-500 mt-1">Gérez vos informations personnelles et vos préférences.</p>
        </div>
      </div>

      <form class="space-y-8" @submit.prevent="submit">
        <div v-if="errorMsg" class="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ errorMsg }}
        </div>

        <!-- Identity Section -->
        <div>
          <h2 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <UserCircleIcon class="h-4 w-4" />
            Identité
          </h2>
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Prénom</label>
              <div class="relative">
                <UserIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input v-model="form.firstName" type="text" placeholder="Votre prénom" 
                       class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white" />
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Nom</label>
              <div class="relative">
                <UserIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input v-model="form.lastName" type="text" placeholder="Votre nom" 
                       class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white" />
              </div>
            </div>
          </div>
        </div>

        <!-- Contact Section -->
        <div>
          <h2 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
            <MailIcon class="h-4 w-4" />
            Contact & Localisation
          </h2>
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-1.5 md:col-span-2">
              <label class="text-sm font-bold text-slate-700">Adresse Email</label>
              <div class="relative">
                <MailIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input :value="auth.user?.email" type="email" disabled 
                       class="w-full rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-4 text-sm text-slate-400 cursor-not-allowed" />
                <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Vérifié</span>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Téléphone</label>
              <div class="relative">
                <PhoneIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input v-model="form.phone" type="tel" placeholder="+221 ..." 
                       class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white" />
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Pays / Ville</label>
              <div class="relative">
                <MapPinIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input v-model="form.country" type="text" placeholder="Sénégal" 
                       class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white" />
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-slate-100 pt-8">
           <div v-if="success" class="flex items-center gap-2 text-emerald-600 text-sm font-bold">
              <CheckCircle2Icon class="h-4 w-4" />
              Profil mis à jour !
           </div>
           <div v-else></div>
           
           <button class="flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700 shadow-lg shadow-brand-100"
                   :disabled="loading">
             <SaveIcon v-if="!loading" class="h-4 w-4" />
             <Loader2Icon v-else class="h-4 w-4 animate-spin" />
             Enregistrer les modifications
           </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect, ref } from 'vue';
import { useRouter } from 'vue-router';
import { 
  ArrowLeftIcon, 
  SettingsIcon, 
  UserCircleIcon, 
  UserIcon, 
  MailIcon, 
  PhoneIcon, 
  MapPinIcon, 
  SaveIcon,
  CheckCircle2Icon,
  Loader2Icon
} from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth';
import { extractApiErrorMessage } from '../../utils/api';
import {
  hasMinTrimmedLength,
  isValidPhoneNumber,
} from '../../utils/validation';

const auth = useAuthStore();
const router = useRouter();
const loading = ref(false);
const success = ref(false);
const errorMsg = ref('');

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  country: '',
});

watchEffect(() => {
  if (auth.user) {
    form.firstName = auth.user.firstName ?? '';
    form.lastName = auth.user.lastName ?? '';
    form.phone = auth.user.phone ?? '';
    form.country = auth.user.country ?? '';
  }
});

const submit = async () => {
  errorMsg.value = '';
  success.value = false;

  if (!hasMinTrimmedLength(form.firstName, 2)) {
    errorMsg.value = 'Le prénom doit contenir au moins 2 caractères.';
    return;
  }
  if (!hasMinTrimmedLength(form.lastName, 2)) {
    errorMsg.value = 'Le nom doit contenir au moins 2 caractères.';
    return;
  }
  if (form.phone.trim() && !isValidPhoneNumber(form.phone)) {
    errorMsg.value = 'Veuillez saisir un numéro de téléphone valide.';
    return;
  }
  if (form.country.trim() && !hasMinTrimmedLength(form.country, 2)) {
    errorMsg.value = 'Veuillez saisir un pays ou une ville valide.';
    return;
  }

  loading.value = true;
  try {
    await auth.updateProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
      country: form.country.trim(),
    });
    success.value = true;
    setTimeout(() => { success.value = false; }, 3000);
  } catch (error: unknown) {
    errorMsg.value = extractApiErrorMessage(
      error,
      'Impossible de mettre votre profil à jour pour le moment.',
    );
  } finally {
    loading.value = false;
  }
};
</script>
