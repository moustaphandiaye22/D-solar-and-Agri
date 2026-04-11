<template>
  <div class="mx-auto max-w-lg rounded-[2rem] bg-white p-8 shadow-soft">
    <h1 class="font-display text-3xl font-extrabold">Connexion</h1>
    <form class="mt-8 space-y-5" @submit.prevent="submit">
      <input v-model="form.email" type="email" placeholder="Email" class="w-full rounded-2xl border border-slate-200 px-4 py-3" />
      <input v-model="form.password" type="password" placeholder="Mot de passe" class="w-full rounded-2xl border border-slate-200 px-4 py-3" />
      <button class="w-full rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white" :disabled="auth.loading">Se connecter</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const router = useRouter();
const form = reactive({
  email: '',
  password: '',
});

const submit = async () => {
  await auth.login(form);
  void router.push(auth.user?.role === 'vendor' ? '/seller' : '/dashboard');
};
</script>
