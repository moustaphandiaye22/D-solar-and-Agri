<template>
  <footer class="bg-slate-900 pt-16 pb-8 text-white">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <!-- Brand -->
        <div class="space-y-6">
          <RouterLink to="/" class="flex items-center gap-2">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <SunIcon class="h-5 w-5 text-white" />
            </div>
            <span class="font-display text-xl font-extrabold tracking-tight">SolarMarket</span>
          </RouterLink>
          <p class="text-sm leading-relaxed text-slate-400">
            La première marketplace dédiée aux solutions solaires en Afrique de l'Ouest. Nous connectons installateurs locaux et particuliers pour accélérer la transition énergétique.
          </p>
          <div class="flex gap-4">
            <a v-for="s in socials" :key="s.name" :href="s.href" class="text-slate-500 hover:text-brand-400 transition">
              <component :is="s.icon" class="h-5 w-5" />
            </a>
          </div>
        </div>

        <!-- Links 1 -->
        <div>
          <h3 class="text-xs font-bold uppercase tracking-[0.2em] text-brand-500 mb-6">Plateforme</h3>
          <ul class="space-y-4">
            <li v-for="l in platformLinks" :key="l.label">
              <RouterLink :to="l.to" class="text-sm font-medium text-slate-400 transition hover:text-white">
                {{ l.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Links 2 -->
        <div>
          <h3 class="text-xs font-bold uppercase tracking-[0.2em] text-brand-500 mb-6">Assistance</h3>
          <ul class="space-y-4">
            <li v-for="l in supportLinks" :key="l.label">
              <RouterLink :to="l.to" class="text-sm font-medium text-slate-400 transition hover:text-white">
                {{ l.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div>
          <h3 class="text-xs font-bold uppercase tracking-[0.2em] text-brand-500 mb-6">Newsletter</h3>
          <p class="text-sm text-slate-400 mb-4">Recevez nos conseils sur l'énergie solaire et nos promos.</p>
          <form class="flex flex-col gap-2">
            <input 
              type="email" 
              placeholder="votre@email.com" 
              class="rounded-xl border border-slate-800 bg-slate-800/50 px-4 py-2.5 text-sm outline-none focus:border-brand-600"
            />
            <button class="rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700">
              S'abonner
            </button>
          </form>
        </div>
      </div>

      <div class="mt-16 border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-xs text-slate-500 font-medium">
          &copy; {{ new Date().getFullYear() }} SolarMarket. Tous droits réservés.
        </p>
        <div class="flex items-center gap-6 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
           <a href="#" class="hover:text-slate-400">Vie privée</a>
           <a href="#" class="hover:text-slate-400">CGU</a>
           <a href="#" class="hover:text-slate-400">Mentions Légales</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { 
  SunIcon, 
  LinkedinIcon, 
  TwitterIcon, 
  FacebookIcon, 
  InstagramIcon 
} from 'lucide-vue-next';

const socials = [
  { name: 'linkedin', icon: LinkedinIcon, href: '#' },
  { name: 'twitter', icon: TwitterIcon, href: '#' },
  { name: 'facebook', icon: FacebookIcon, href: '#' },
  { name: 'instagram', icon: InstagramIcon, href: '#' },
];

const platformLinks = [
  { label: 'Tous nos produits', to: '/products' },
  { label: 'Calculateur Solaire', to: '/' },
  { label: 'Devenir vendeur', to: '/register' },
  { label: 'Boutiques certifiées', to: '/products' },
];

const supportLinks = [
  { label: 'Contactez-nous', to: '/contact' },
  { label: 'Centre d\'aide', to: '/contact' },
  { label: 'Foire aux questions', to: '/contact' },
  { label: 'Suivre ma commande', to: '/orders' },
];
</script>
