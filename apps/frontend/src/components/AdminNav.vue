<template>
  <nav class="flex gap-2 mb-8 p-1.5 bg-slate-100/80 rounded-2xl w-fit max-w-full overflow-x-auto border border-slate-200 shadow-inner">
    <RouterLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
      class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 transition whitespace-nowrap"
    >
      <component :is="item.icon" class="h-4 w-4" />
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import {
  BoxIcon,
  ClapperboardIcon,
  MailIcon,
  PackageIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from 'lucide-vue-next';

const items = [
  { to: '/admin', label: 'Inventaire', icon: BoxIcon },
  { to: '/admin/orders', label: 'Commandes', icon: PackageIcon },
  { to: '/admin/payments', label: 'Paiements', icon: ShieldIcon },
  { to: '/admin/contact', label: 'Messages', icon: MailIcon },
  { to: '/admin/realisations', label: 'Réalisations', icon: ClapperboardIcon },
  { to: '/admin/users', label: 'Utilisateurs', icon: UsersIcon },
  { to: '/admin/settings', label: 'Paramètres', icon: SettingsIcon },
];
</script>
