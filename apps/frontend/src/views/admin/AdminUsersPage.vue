<template>
  <div class="mx-auto max-w-7xl">
    <AdminNav />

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
              <th class="pb-4">Statut</th>
              <th class="pb-4">Inscription</th>
              <th class="pb-4 text-right pr-4">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-if="loading">
              <td colspan="7" class="py-10 text-center">
                <Loader2Icon class="h-6 w-6 animate-spin text-brand-500 mx-auto" />
              </td>
            </tr>
            <tr v-else-if="!filteredUsers.length">
              <td colspan="7" class="py-10 text-center text-sm font-medium text-slate-400 italic">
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
                <select
                  :value="user.role"
                  @change="updateUserRole(user, ($event.target as HTMLSelectElement).value as UserRole)"
                  class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 outline-none focus:border-brand-500"
                >
                  <option value="client">Client</option>
                  <option value="vendor">Vendeur</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td class="py-4">
                <span
                  class="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  :class="user.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'"
                >
                  {{ user.isActive ? 'Actif' : 'Désactivé' }}
                </span>
              </td>
              <td class="py-4 text-xs text-slate-500 font-medium">
                {{ formatDate(user.createdAt, { day: '2-digit', month: 'short', year: 'numeric' }) }}
              </td>
              <td class="py-4 pr-4 text-right">
                <button
                  @click="toggleUserActive(user)"
                  class="rounded-xl border px-3 py-2 text-xs font-bold transition"
                  :class="user.isActive ? 'border-rose-200 text-rose-600 hover:bg-rose-50' : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'"
                >
                  {{ user.isActive ? 'Désactiver' : 'Activer' }}
                </button>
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
import {
  UsersIcon, SearchIcon, Loader2Icon
} from 'lucide-vue-next';
import AdminNav from '../../components/AdminNav.vue';
import { fetchUsers, updateAdminUser } from '../../services/users';
import { useToastStore } from '../../stores/toast';
import type { UserProfile, UserRole } from '../../types/models';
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

const replaceUser = (updated: UserProfile) => {
  const index = users.value.findIndex((user) => user.id === updated.id);
  if (index >= 0) {
    users.value.splice(index, 1, updated);
  }
};

const updateUserRole = async (user: UserProfile, role: UserRole) => {
  try {
    const updated = await updateAdminUser(user.id, { role });
    replaceUser(updated);
    toast.success('Rôle utilisateur mis à jour.');
  } catch {
    toast.error('Impossible de mettre à jour le rôle.');
  }
};

const toggleUserActive = async (user: UserProfile) => {
  try {
    const updated = await updateAdminUser(user.id, { isActive: !user.isActive });
    replaceUser(updated);
    toast.success(updated.isActive ? 'Utilisateur activé.' : 'Utilisateur désactivé.');
  } catch {
    toast.error("Impossible de modifier le statut de l'utilisateur.");
  }
};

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
