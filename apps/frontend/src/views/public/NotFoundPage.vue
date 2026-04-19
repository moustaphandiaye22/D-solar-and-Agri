<template>
  <div class="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20">
    <!-- Animated sun illustration -->
    <div class="relative mb-10">
      <div class="h-32 w-32 rounded-full bg-brand-500/10 flex items-center justify-center animate-pulse">
        <div class="h-20 w-20 rounded-full bg-brand-500/20 flex items-center justify-center">
          <SunIcon class="h-12 w-12 text-brand-500" />
        </div>
      </div>
      <div class="absolute -top-4 -right-4 h-6 w-6 rounded-full bg-amber-400/30 animate-bounce"></div>
      <div class="absolute -bottom-2 -left-3 h-4 w-4 rounded-full bg-brand-400/40 animate-ping"></div>
    </div>

    <p class="text-[10px] font-black uppercase tracking-[0.4em] text-brand-500 mb-4">Erreur 404</p>
    <h1 class="font-display text-5xl sm:text-7xl font-extrabold text-slate-900 mb-4 tracking-tight">
      Page introuvable
    </h1>
    <p class="text-slate-500 text-base sm:text-lg font-medium max-w-md mb-10 leading-relaxed">
      Il semble que cette page ait disparu comme l'énergie solaire la nuit. 
      Revenez à l'accueil pour continuer votre exploration.
    </p>

    <div class="flex flex-col sm:flex-row items-center gap-4">
      <RouterLink
        to="/"
        class="flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-brand-700 shadow-xl shadow-brand-200 active:scale-95"
      >
        <HomeIcon class="h-5 w-5" />
        Retour à l'accueil
      </RouterLink>
      <RouterLink
        to="/products"
        class="flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-8 py-4 text-sm font-bold text-slate-700 transition hover:border-brand-200 hover:text-brand-600 active:scale-95"
      >
        <ZapIcon class="h-5 w-5" />
        Voir le catalogue
      </RouterLink>
    </div>

    <p class="mt-12 text-xs text-slate-400 font-medium">
      Besoin d'aide ? <RouterLink to="/contact" class="text-brand-600 hover:underline font-bold">Contactez-nous</RouterLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { SunIcon, HomeIcon, ZapIcon } from 'lucide-vue-next';
</script>
