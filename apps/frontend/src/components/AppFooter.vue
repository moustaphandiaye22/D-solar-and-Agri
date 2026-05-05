<template>
  <footer class="mt-auto bg-ink pt-16 pb-8 text-white">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid gap-12 md:grid-cols-2 lg:grid-cols-4">

        <!-- Brand -->
        <div class="space-y-5">
          <RouterLink to="/" class="inline-flex items-center gap-2">
            <img src="/logos/logo.jpg" alt="Velox Energies" class="h-9 w-auto invert mix-blend-screen" />
            <span class="font-display text-[1.05rem] font-extrabold tracking-tight text-brand-500">Velox Energies</span>
          </RouterLink>
          <p class="text-sm leading-relaxed text-slate-400">
            La première marketplace dédiée aux solutions solaires en Afrique de l'Ouest. Nous connectons installateurs locaux et particuliers pour accélérer la transition énergétique.
          </p>
          <div class="flex gap-3">
            <a
              v-for="s in socials"
              :key="s.name"
              :href="s.href"
              :title="s.name"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-500 transition hover:border-slate-700 hover:text-slate-300"
            >
              <component :is="s.icon" class="h-4 w-4" />
            </a>
          </div>
        </div>

        <!-- Plateforme -->
        <div>
          <h3 class="section-label mb-5 text-brand-400">Plateforme</h3>
          <ul class="space-y-3.5">
            <li v-for="l in platformLinks" :key="l.label">
              <RouterLink :to="l.to" class="text-sm font-medium text-slate-400 transition hover:text-white">
                {{ l.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Assistance -->
        <div>
          <h3 class="section-label mb-5 text-brand-400">Assistance</h3>
          <ul class="space-y-3.5">
            <li v-for="l in supportLinks" :key="l.label">
              <RouterLink :to="l.to" class="text-sm font-medium text-slate-400 transition hover:text-white">
                {{ l.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div>
          <h3 class="section-label mb-5 text-brand-400">Newsletter</h3>
          <p class="mb-4 text-sm leading-relaxed text-slate-400">
            Recevez nos conseils sur l'énergie solaire et nos promotions exclusives.
          </p>
          <form class="flex flex-col gap-2" @submit.prevent>
            <input
              type="email"
              placeholder="votre@email.com"
              class="rounded-xl border border-slate-800 bg-slate-800/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-brand-500 focus:bg-slate-800"
            />
            <button
              type="submit"
              class="rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              S'abonner
            </button>
          </form>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="mt-16 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 sm:flex-row">
        <p class="text-xs font-medium text-slate-500">
          &copy; {{ new Date().getFullYear() }} Velox Energies. Tous droits réservés.
        </p>
        <div class="flex items-center gap-6">
          <RouterLink to="/privacy" class="text-[10px] font-bold uppercase tracking-widest text-slate-600 transition hover:text-slate-400">Vie privée</RouterLink>
          <RouterLink to="/terms" class="text-[10px] font-bold uppercase tracking-widest text-slate-600 transition hover:text-slate-400">CGU</RouterLink>
          <RouterLink to="/legal" class="text-[10px] font-bold uppercase tracking-widest text-slate-600 transition hover:text-slate-400">Mentions légales</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import {
  LinkedinIcon,
  TwitterIcon,
  FacebookIcon,
  InstagramIcon,
} from 'lucide-vue-next';

const socials = [
  { name: 'LinkedIn',  icon: LinkedinIcon,  href: '#' },
  { name: 'Twitter',   icon: TwitterIcon,   href: '#' },
  { name: 'Facebook',  icon: FacebookIcon,  href: '#' },
  { name: 'Instagram', icon: InstagramIcon, href: '#' },
];

const platformLinks = [
  { label: 'Tous nos produits',    to: '/products' },
  { label: 'Calculateur solaire',  to: '/' },
  { label: 'Mon tableau de bord',  to: '/dashboard' },
  { label: 'Mes commandes',        to: '/orders' },
];

const supportLinks = [
  { label: "Contactez-nous",       to: '/contact' },
  { label: "Centre d'aide",        to: '/contact' },
  { label: "Foire aux questions",  to: '/contact' },
  { label: "Suivre ma commande",   to: '/orders' },
];
</script>
