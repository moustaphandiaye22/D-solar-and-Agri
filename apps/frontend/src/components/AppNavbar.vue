<template>
  <header class="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
      <RouterLink to="/" class="font-display text-xl font-extrabold text-brand-700">
        SolarMarket
      </RouterLink>
      <nav class="hidden items-center gap-6 md:flex">
        <RouterLink to="/products" class="text-sm font-semibold text-slate-700 hover:text-brand-700">Produits</RouterLink>
        <RouterLink to="/cart" class="text-sm font-semibold text-slate-700 hover:text-brand-700">Panier ({{ cartCount }})</RouterLink>
        <RouterLink v-if="auth.user?.role === 'vendor'" to="/seller" class="text-sm font-semibold text-slate-700 hover:text-brand-700">Vendeur</RouterLink>
        <RouterLink v-if="auth.user?.role === 'admin'" to="/admin" class="text-sm font-semibold text-slate-700 hover:text-brand-700">Admin</RouterLink>
      </nav>
      <div class="flex items-center gap-3">
        <template v-if="auth.user">
          <RouterLink to="/profile" class="rounded-full px-4 py-2 text-sm font-semibold text-slate-700">
            {{ auth.user.firstName ?? auth.user.email }}
          </RouterLink>
          <button class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white" @click="auth.logout()">Deconnexion</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="rounded-full px-4 py-2 text-sm font-semibold text-slate-700">Connexion</RouterLink>
          <RouterLink to="/register" class="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-soft">Inscription</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const auth = useAuthStore();
const cart = useCartStore();
const cartCount = computed(() => cart.items.reduce((sum, item) => sum + item.quantity, 0));

onMounted(() => {
  void auth.hydrateProfile();
});
</script>
