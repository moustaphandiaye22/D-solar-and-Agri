<template>
  <div class="w-full max-w-lg bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-8 md:p-12 border border-slate-100">
      <div class="mb-10 text-center">
        <div class="mx-auto h-12 w-12 bg-brand-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-brand-100">
          <KeyIcon class="h-6 w-6 text-white" />
        </div>
        <h1 class="font-display text-4xl font-extrabold text-slate-900 tracking-tight">Connexion</h1>
        <p class="mt-3 text-slate-500 font-medium">Bon retour sur D-Solar and Agri.</p>
      </div>

      <!-- Inline error -->
      <Transition name="fade">
        <div v-if="errorMsg" class="mb-6 flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3.5">
          <AlertCircleIcon class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p class="text-sm font-semibold text-rose-700">{{ errorMsg }}</p>
        </div>
      </Transition>

      <form @submit.prevent="submit" class="space-y-6">
        <div class="space-y-1.5">
        <label for="login-email" class="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Email</label>
          <input 
            id="login-email"
            v-model="form.email" 
            type="email" 
            autocomplete="username"
            required
            placeholder="votre@email.com" 
            class="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/5 text-slate-900" 
          />
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between px-1">
            <label for="login-password" class="text-xs font-bold uppercase tracking-wider text-slate-400">Mot de passe</label>
            <RouterLink to="/forgot-password" class="text-[10px] font-bold text-brand-600 hover:underline uppercase tracking-wider">Oublié ?</RouterLink>
          </div>
          <div class="relative">
            <input 
              id="login-password"
              v-model="form.password" 
              :type="showPassword ? 'text' : 'password'" 
              autocomplete="current-password"
              required 
              placeholder="••••••••" 
              class="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/5 text-slate-900 pr-12" 
            />
            <button 
              type="button" 
              @click="showPassword = !showPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600 transition"
              :title="showPassword ? 'Cacher' : 'Afficher'"
            >
              <EyeIcon v-if="!showPassword" class="h-5 w-5" />
              <EyeOffIcon v-else class="h-5 w-5" />
            </button>
          </div>
        </div>

        <div class="pt-4">
          <button 
            type="submit"
            :disabled="loading"
            class="group relative w-full overflow-hidden rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white transition hover:bg-slate-800 shadow-lg shadow-slate-100 active:scale-[0.98]"
          >
            <span v-if="!loading" class="flex items-center justify-center gap-2">
              Se connecter
              <ArrowRightIcon class="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
            <span v-else class="flex items-center justify-center gap-2">
              <Loader2Icon class="h-4 w-4 animate-spin" />
              Authentification...
            </span>
          </button>
        </div>

        <p class="text-center text-sm text-slate-500 pt-2">
          Pas encore de compte ? 
          <RouterLink to="/register" class="font-bold text-brand-600 hover:underline">Inscrivez-vous</RouterLink>
        </p>
      </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { 
  ArrowRightIcon, 
  Loader2Icon, 
  KeyIcon,
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
} from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { extractApiErrorMessage } from '../../utils/api';
import { hasMinTrimmedLength, isValidEmail } from '../../utils/validation';

const auth   = useAuthStore();
const router = useRouter();
const toast  = useToastStore();
const loading = ref(false);
const showPassword = ref(false);
const errorMsg = ref('');

const form = reactive({
  email: '',
  password: '',
});

const submit = async () => {
  errorMsg.value = '';

  if (!isValidEmail(form.email)) {
    errorMsg.value = 'Veuillez saisir une adresse email valide.';
    return;
  }
  if (!hasMinTrimmedLength(form.password, 8)) {
    errorMsg.value = 'Le mot de passe doit contenir au moins 8 caractères.';
    return;
  }

  loading.value = true;
  try {
    await auth.login({
      email: form.email.trim(),
      password: form.password,
    });
    toast.success('Connexion réussie. Bienvenue !');
    void router.push(auth.user?.role === 'admin' ? '/admin' : '/dashboard');
  } catch (err: unknown) {
    errorMsg.value = extractApiErrorMessage(
      err,
      'Email ou mot de passe incorrect.',
    );
  } finally {
    loading.value = false;
  }
};
</script>
