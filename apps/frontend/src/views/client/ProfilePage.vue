<template>
  <div class="rounded-[2rem] bg-white p-8 shadow-soft">
    <h1 class="font-display text-3xl font-extrabold">Profil</h1>
    <form class="mt-8 grid gap-5 md:grid-cols-2" @submit.prevent="submit">
      <input v-model="form.firstName" type="text" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <input v-model="form.lastName" type="text" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <input :value="auth.user?.email" type="email" disabled class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 md:col-span-2" />
      <input v-model="form.phone" type="tel" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <input v-model="form.country" type="text" class="rounded-2xl border border-slate-200 px-4 py-3" />
      <button class="rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white md:col-span-2">Mettre a jour</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  country: '',
});

watchEffect(() => {
  form.firstName = auth.user?.firstName ?? '';
  form.lastName = auth.user?.lastName ?? '';
  form.phone = auth.user?.phone ?? '';
  form.country = auth.user?.country ?? '';
});

const submit = async () => {
  await auth.updateProfile(form);
};
</script>
