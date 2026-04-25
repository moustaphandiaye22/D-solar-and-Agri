<template>
  <div class="w-full max-w-lg rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/60 md:p-12">
      <h1 class="font-display text-3xl font-extrabold text-slate-900">Réinitialiser le mot de passe</h1>
      <p class="mt-3 text-sm text-slate-500">
        Saisissez le jeton reçu et votre nouveau mot de passe.
      </p>

      <div v-if="message" class="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
        {{ message }}
      </div>
      <div v-if="errorMsg" class="mt-6 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        {{ errorMsg }}
      </div>

      <form class="mt-8 space-y-5" @submit.prevent="submit">
        <div class="space-y-1.5">
          <label for="reset-token" class="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Jeton de réinitialisation</label>
          <input id="reset-token" v-model="token" type="text" autocomplete="off" required class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/5" placeholder="Collez votre jeton ici" />
        </div>
        <div class="space-y-1.5">
          <label for="reset-password" class="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Nouveau mot de passe</label>
          <input id="reset-password" v-model="password" type="password" autocomplete="new-password" required minlength="8" class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/5" placeholder="••••••••" />
          <p class="text-[10px] text-slate-400 font-medium ml-1">Minimum 8 caractères requis.</p>
        </div>
        <button type="submit" :disabled="loading" class="w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white transition hover:bg-slate-800">
          {{ loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe' }}
        </button>
      </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { resetPassword } from '../../services/auth';
import { extractApiErrorMessage } from '../../utils/api';
import { hasMinTrimmedLength } from '../../utils/validation';

const route = useRoute();
const router = useRouter();
const token = ref(typeof route.query.token === 'string' ? route.query.token : '');
const password = ref('');
const loading = ref(false);
const message = ref('');
const errorMsg = ref('');

const submit = async () => {
  errorMsg.value = '';
  message.value = '';
  if (!hasMinTrimmedLength(token.value, 8)) {
    errorMsg.value = 'Veuillez saisir un jeton de réinitialisation valide.';
    return;
  }
  if (!hasMinTrimmedLength(password.value, 8)) {
    errorMsg.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    return;
  }
  loading.value = true;
  try {
    await resetPassword(token.value.trim(), password.value);
    message.value = 'Votre mot de passe a été mis à jour. Redirection vers la connexion...';
    setTimeout(() => { void router.push('/login'); }, 1400);
  } catch (error: unknown) {
    errorMsg.value = extractApiErrorMessage(
      error,
      'Impossible de réinitialiser le mot de passe.',
    );
  } finally {
    loading.value = false;
  }
};
</script>
