<template>
  <div class="mx-auto max-w-7xl">
    <!-- Admin Navigation -->
    <nav class="flex gap-2 mb-8 p-1.5 bg-slate-100/80 rounded-2xl w-fit border border-slate-200 shadow-inner">
      <RouterLink 
        to="/admin" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <BoxIcon class="h-4 w-4" />
        Inventaire
      </RouterLink>
      <RouterLink 
        to="/admin/orders" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <PackageIcon class="h-4 w-4" />
        Commandes
      </RouterLink>
      <RouterLink 
        to="/admin/users" 
        exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
        class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition"
      >
        <UsersIcon class="h-4 w-4" />
        Utilisateurs
      </RouterLink>
    </nav>

    <!-- Header -->
    <header class="mb-10">
      <div class="flex items-center gap-2 text-slate-500 mb-2">
        <UsersIcon class="h-4 w-4" />
        <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Administration</p>
      </div>
      <h1 class="font-display text-4xl font-extrabold text-slate-900">Gestion des Utilisateurs</h1>
    </header>

    <!-- Users Table -->
    <section class="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden p-8">
      <div class="flex items-center justify-between mb-8">
         <div class="relative">
            <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input v-model="searchQuery" type="text" placeholder="Rechercher un utilisateur..." class="rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-xs focus:border-brand-500 outline-none w-64" />
         </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <th class="pb-4 pl-4">Utilisateur</th>
              <th class="pb-4">Email</th>
              <th class="pb-4">Téléphone</th>
              <th class="pb-4">Rôle</th>
              <th class="pb-4">Inscription</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-if="loading">
              <td colspan="5" class="py-10 text-center">
                <Loader2Icon class="h-6 w-6 animate-spin text-brand-500 mx-auto" />
              </td>
            </tr>
            <tr v-else-if="!filteredUsers.length">
              <td colspan="5" class="py-10 text-center text-sm font-medium text-slate-400 italic">
                Aucun utilisateur trouvé.
              </td>
            </tr>
            <tr v-for="user in filteredUsers" :key="user.id" class="group hover:bg-slate-50/50 transition">
              <td class="py-4 pl-4">
                <div class="flex items-center gap-3">
                  <div class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-sm font-black text-brand-600">
                    {{ (user.firstName ?? user.email ?? 'U').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="text-sm font-bold text-slate-900">{{ user.firstName }} {{ user.lastName }}</p>
                    <p v-if="!user.firstName && !user.lastName" class="text-sm font-bold text-slate-400 italic">Non renseigné</p>
                  </div>
                </div>
              </td>
              <td class="py-4 text-sm text-slate-600 font-medium">
                {{ user.email }}
              </td>
              <td class="py-4 text-sm text-slate-600">
                {{ user.phone ?? '—' }}
              </td>
              <td class="py-4">
                <span 
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  :class="user.role === 'admin' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'"
                >
                  {{ user.role }}
                </span>
              </td>
              <td class="py-4 text-xs text-slate-500 font-medium">
                {{ formatDate(user.createdAt, { day: '2-digit', month: 'short', year: 'numeric' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  UsersIcon, BoxIcon, PackageIcon, SearchIcon, Loader2Icon
} from 'lucide-vue-next';
import { fetchUsers } from '../../services/users';
import { useToastStore } from '../../stores/toast';
import type { UserProfile } from '../../types/models';
import { formatDate } from '../../utils/format';

const toast = useToastStore();
const users = ref<UserProfile[]>([]);
const loading = ref(false);
const searchQuery = ref('');

const includesQuery = (value: string | null | undefined, query: string) =>
  value?.toLowerCase().includes(query) ?? false;

const filteredUsers = computed(() => {
  const q = searchQuery.value.toLowerCase();
  return users.value.filter(u => 
    includesQuery(u.email, q) ||
    includesQuery(u.firstName, q) ||
    includesQuery(u.lastName, q)
  );
});

onMounted(async () => {
  loading.value = true;
  try {
    const response = await fetchUsers({ page: 1, limit: 1000 });
    users.value = response.data;
  } catch {
    toast.error('Erreur lors du chargement des utilisateurs.');
  } finally {
    loading.value = false;
  }
});
</script>
