<template>
  <div class="mx-auto max-w-2xl rounded-[2rem] bg-white p-8 shadow-soft">
    <h1 class="font-display text-3xl font-extrabold">Creer un compte</h1>
    <form class="mt-8 grid gap-5 md:grid-cols-2" @submit.prevent="submit">
      <input v-model="form.firstName" type="text" placeholder="Prenom" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <input v-model="form.lastName" type="text" placeholder="Nom" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <input v-model="form.email" type="email" placeholder="Email" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2" />
      <input v-model="form.password" type="password" placeholder="Mot de passe" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2" />
      <select v-model="form.role" class="rounded-2xl border border-slate-200 px-4 py-3 md:col-span-2">
        <option value="client">Client</option>
        <option value="vendor">Vendeur</option>
      </select>
      <button class="rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white md:col-span-2">S'inscrire</button>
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
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'client' as 'client' | 'vendor',
});

const submit = async () => {
  await auth.register(form);
  void router.push(form.role === 'vendor' ? '/seller' : '/dashboard');
};
</script>
