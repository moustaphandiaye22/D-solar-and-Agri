<template>
  <nav class="mb-8 flex w-full flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5 shadow-inner xl:flex-nowrap">
    <a
      href="https://solar.siseli.com/#/operator/overview"
      target="_blank"
      rel="noopener noreferrer"
      title="Ouvrir votre espace opérateur Siseli Solar"
      class="order-last ml-auto flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-md shadow-amber-200 transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
    >
      <ExternalLinkIcon class="h-4 w-4" aria-hidden="true" />
      Ouvrir Siseli Solar
    </a>
    <RouterLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      exact-active-class="bg-white text-brand-700 shadow-sm ring-1 ring-slate-200"
      class="flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-500 transition hover:text-slate-700 whitespace-nowrap"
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
  ExternalLinkIcon,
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
