<template>
  <div class="w-full max-w-lg rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/60 md:p-12">
      <h1 class="font-display text-3xl font-extrabold text-slate-900">Mot de passe oublié</h1>
      <p class="mt-3 text-sm text-slate-500">
        Saisissez votre email. Un jeton de réinitialisation sera ajouté dans vos notifications.
      </p>

      <div v-if="message" class="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
        {{ message }}
      </div>
      <div v-if="errorMsg" class="mt-6 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        {{ errorMsg }}
      </div>

      <form class="mt-8 space-y-5" @submit.prevent="submit">
        <div class="space-y-1.5">
          <label for="forgot-email" class="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Email</label>
          <input
            id="forgot-email"
            v-model="email"
            type="email"
            autocomplete="email"
            required
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/5"
            placeholder="votre@email.com"
          />
        </div>
        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          {{ loading ? 'Envoi en cours...' : 'Demander la réinitialisation' }}
        </button>
      </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { requestPasswordReset } from '../../services/auth';
import { extractApiErrorMessage } from '../../utils/api';
import { isValidEmail } from '../../utils/validation';

const email = ref('');
const loading = ref(false);
const message = ref('');
const errorMsg = ref('');

const submit = async () => {
  errorMsg.value = '';
  message.value = '';
  if (!isValidEmail(email.value)) {
    errorMsg.value = 'Veuillez saisir une adresse email valide.';
    return;
  }

  loading.value = true;
  try {
    await requestPasswordReset(email.value.trim());
    message.value =
      'Si ce compte existe, un jeton de réinitialisation a été généré et ajouté à vos notifications.';
  } catch (error: unknown) {
    errorMsg.value = extractApiErrorMessage(
      error,
      "Impossible de lancer la réinitialisation pour le moment.",
    );
  } finally {
    loading.value = false;
  }
};
</script>
