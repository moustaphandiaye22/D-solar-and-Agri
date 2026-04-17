<template>
  <header class="sticky top-0 z-50 border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

      <!-- Logo -->
      <RouterLink to="/" class="flex items-center gap-2">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
          <SunIcon class="h-5 w-5 text-white" />
        </div>
        <span class="font-display text-lg font-extrabold text-slate-900">SolarMarket</span>
      </RouterLink>

      <!-- Nav desktop -->
      <nav class="hidden items-center gap-1 md:flex">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          active-class="bg-slate-100 text-slate-900"
        >
          <component :is="link.icon" class="h-4 w-4" />
          {{ link.label }}
        </RouterLink>
      </nav>

      <!-- Right side -->
      <div class="flex items-center gap-2">

        <!-- Cart icon link -->
        <RouterLink
          to="/cart"
          class="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <ShoppingCartIcon class="h-5 w-5" />
          <span
            v-if="cartCount > 0"
            class="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white"
          >
            {{ cartCount }}
          </span>
        </RouterLink>

        <!-- Guest buttons -->
        <template v-if="!auth.user">
          <RouterLink
            to="/login"
            class="hidden rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 md:block"
          >
            Connexion
          </RouterLink>
          <RouterLink
            to="/register"
            class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Inscription
          </RouterLink>
        </template>

        <!-- User dropdown -->
        <div v-else class="relative" ref="dropdownRef">
          <button
            @click="dropdownOpen = !dropdownOpen"
            class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <div class="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100">
              <UserIcon class="h-3.5 w-3.5 text-brand-700" />
            </div>
            <span>{{ auth.user.firstName ?? auth.user.email }}</span>
            <ChevronDownIcon class="h-3.5 w-3.5 text-slate-400 transition" :class="{ 'rotate-180': dropdownOpen }" />
          </button>

          <!-- Dropdown menu -->
          <Transition name="dropdown">
            <div
              v-if="dropdownOpen"
              class="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              <div class="border-b border-slate-100 px-4 py-2.5">
                <p class="text-xs font-medium text-slate-500">Connecté en tant que</p>
                <p class="truncate text-sm font-bold text-slate-800">{{ auth.user.email }}</p>
                <span class="mt-0.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 capitalize">
                  {{ auth.user.role }}
                </span>
              </div>

              <RouterLink
                v-for="item in dropdownItems"
                :key="item.to"
                :to="item.to"
                class="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                @click="dropdownOpen = false"
              >
                <component :is="item.icon" class="h-4 w-4 text-slate-400" />
                {{ item.label }}
              </RouterLink>

              <div class="border-t border-slate-100 pt-1">
                <button
                  @click="handleLogout"
                  class="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOutIcon class="h-4 w-4" />
                  Déconnexion
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  SunIcon,
  ShoppingCartIcon,
  UserIcon,
  ChevronDownIcon,
  LogOutIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShieldIcon,
  PhoneIcon,
  TagIcon,
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const auth = useAuthStore();
const cart = useCartStore();
const router = useRouter();
const dropdownOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const cartCount = computed(() => cart.items.reduce((sum, item) => sum + item.quantity, 0));

// Nav links visible always
const navLinks = computed(() => {
  const links = [
    { to: '/products', label: 'Produits', icon: TagIcon },
    { to: '/contact', label: 'Contact', icon: PhoneIcon },
  ];
  if (auth.user?.role === 'vendor') links.push({ to: '/seller', label: 'Vendeur', icon: PackageIcon });
  if (auth.user?.role === 'admin') links.push({ to: '/admin', label: 'Admin', icon: ShieldIcon });
  return links;
});

// Dropdown items for connected user
const dropdownItems = computed(() => {
  const items = [
    { to: '/dashboard', label: 'Mon tableau de bord', icon: LayoutDashboardIcon },
    { to: '/orders', label: 'Mes commandes', icon: PackageIcon },
    { to: '/profile', label: 'Mon profil', icon: UserIcon },
  ];
  if (auth.user?.role === 'vendor') items.push({ to: '/seller', label: 'Espace vendeur', icon: PackageIcon });
  if (auth.user?.role === 'admin') items.push({ to: '/admin', label: 'Administration', icon: ShieldIcon });
  return items;
});

const handleLogout = () => {
  auth.logout();
  dropdownOpen.value = false;
  void router.push('/');
};

// Close dropdown when clicking outside
const handleClickOutside = (e: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    dropdownOpen.value = false;
  }
};

onMounted(() => {
  void auth.hydrateProfile();
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>
