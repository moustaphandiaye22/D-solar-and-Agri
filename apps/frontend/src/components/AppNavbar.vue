<template>
  <header class="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

      <!-- Logo -->
      <RouterLink to="/" class="flex items-center gap-2 shrink-0" @click="mobileOpen = false">
        <img src="/logos/d-solar-and-agri.svg" alt="D-Solar and Agri" class="h-16 w-auto" />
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
        <button
          v-if="canInstall"
          type="button"
          class="ml-2 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:ring-offset-2"
          @click="installApp"
        >
          <DownloadIcon class="h-4 w-4" />
          Installer l’application
        </button>
      </nav>

      <!-- Right actions -->
      <div class="flex items-center gap-1.5">

        <!-- Cart -->
        <RouterLink
          to="/cart"
          class="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          title="Panier"
        >
          <ShoppingCartIcon class="h-5 w-5" />
          <Transition name="scale-pop">
            <span
              v-if="cartCount > 0"
              key="badge"
              class="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-black text-white ring-2 ring-white"
            >
              {{ cartCount > 99 ? '99+' : cartCount }}
            </span>
          </Transition>
        </RouterLink>

        <!-- Favorites -->
        <RouterLink
          to="/favorites"
          class="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          title="Favoris"
        >
          <HeartIcon class="h-5 w-5" />
          <Transition name="scale-pop">
            <span
              v-if="favCount > 0"
              key="fav-badge"
              class="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white ring-2 ring-white"
            >
              {{ favCount }}
            </span>
          </Transition>
        </RouterLink>

        <RouterLink
          v-if="auth.user"
          to="/notifications"
          class="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          title="Notifications"
        >
          <BellIcon class="h-5 w-5" />
          <Transition name="scale-pop">
            <span
              v-if="notificationCount > 0"
              key="notification-badge"
              class="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-black text-white ring-2 ring-white"
            >
              {{ notificationCount > 99 ? '99+' : notificationCount }}
            </span>
          </Transition>
        </RouterLink>

        <!-- Guest buttons -->
        <template v-if="!auth.user">
          <RouterLink
            to="/login"
            class="hidden rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 md:block"
          >
            Connexion
          </RouterLink>
          <RouterLink
            to="/register"
            class="hidden rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-700 md:block"
          >
            Inscription
          </RouterLink>
        </template>

        <!-- User dropdown (desktop) -->
        <div v-else class="relative hidden md:block" ref="dropdownRef">
          <button
            @click="dropdownOpen = !dropdownOpen"
            class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <div class="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100">
              <UserIcon class="h-3.5 w-3.5 text-brand-700" />
            </div>
            <span class="max-w-[8rem] truncate">{{ auth.user.firstName ?? auth.user.email }}</span>
            <ChevronDownIcon
              class="h-3.5 w-3.5 text-slate-400 transition-transform duration-200"
              :class="{ 'rotate-180': dropdownOpen }"
            />
          </button>

          <Transition name="dropdown">
            <div
              v-if="dropdownOpen"
              class="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-card-hover"
            >
              <div class="border-b border-slate-100 px-4 py-3">
                <p class="truncate text-sm font-bold text-slate-800">{{ auth.user.email }}</p>
                <span class="mt-1 inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-black text-brand-700 uppercase tracking-wider">
                  {{ auth.user.role }}
                </span>
              </div>

              <div class="py-1">
                <RouterLink
                  v-for="item in dropdownItems"
                  :key="item.to"
                  :to="item.to"
                  class="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  @click="dropdownOpen = false"
                >
                  <component :is="item.icon" class="h-4 w-4 text-slate-400" />
                  {{ item.label }}
                </RouterLink>
              </div>

              <div class="border-t border-slate-100 pt-1">
                <button
                  @click="handleLogout"
                  class="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOutIcon class="h-4 w-4" />
                  Déconnexion
                </button>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Mobile hamburger -->
        <button
          class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 md:hidden"
          @click="mobileOpen = !mobileOpen"
          :aria-label="mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
        >
          <XIcon v-if="mobileOpen" class="h-5 w-5" />
          <MenuIcon v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <Transition name="mobile-nav">
      <div v-if="mobileOpen" class="border-t border-slate-100 bg-white md:hidden">
        <div class="mx-auto max-w-7xl space-y-0.5 px-4 py-3">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            active-class="bg-brand-50 text-brand-700"
            @click="mobileOpen = false"
          >
            <component :is="link.icon" class="h-4 w-4" />
            {{ link.label }}
          </RouterLink>
          <button
            v-if="canInstall"
            type="button"
            class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
            @click="installFromMobile"
          >
            <DownloadIcon class="h-4 w-4" />
            Installer D-Solar and Agri
          </button>
        </div>

        <!-- Mobile auth -->
        <div class="border-t border-slate-100 px-4 pb-4 pt-3">
          <template v-if="!auth.user">
            <div class="flex gap-3">
              <RouterLink
                to="/login"
                class="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                @click="mobileOpen = false"
              >
                Connexion
              </RouterLink>
              <RouterLink
                to="/register"
                class="flex-1 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-700"
                @click="mobileOpen = false"
              >
                Inscription
              </RouterLink>
            </div>
          </template>

          <template v-else>
            <div class="mb-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <p class="text-xs font-medium text-slate-500">Connecté en tant que</p>
              <p class="truncate text-sm font-bold text-slate-800">{{ auth.user.email }}</p>
            </div>
            <div class="space-y-0.5">
              <RouterLink
                v-for="item in dropdownItems"
                :key="item.to"
                :to="item.to"
                class="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                @click="mobileOpen = false"
              >
                <component :is="item.icon" class="h-4 w-4 text-slate-400" />
                {{ item.label }}
              </RouterLink>
              <button
                @click="handleLogout"
                class="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <LogOutIcon class="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { computed, onMounted, onUnmounted, ref, type FunctionalComponent } from 'vue';
import {
  ShoppingCartIcon,
  HeartIcon,
  BellIcon,
  UserIcon,
  ChevronDownIcon,
  LogOutIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShieldIcon,
  PhoneIcon,
  TagIcon,
  InfoIcon,
  ClapperboardIcon,
  MenuIcon,
  XIcon,
  DownloadIcon,
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import { useFavoritesStore } from '../stores/favorites';
import { useNotificationsStore } from '../stores/notifications';
import { usePwaInstall } from '../composables/usePwaInstall';

const auth = useAuthStore();
const cart = useCartStore();
const favorites = useFavoritesStore();
const notifications = useNotificationsStore();
const router = useRouter();
const dropdownOpen = ref(false);
const mobileOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);
const { canInstall, installApp } = usePwaInstall();

const installFromMobile = async () => {
  mobileOpen.value = false;
  await installApp();
};

const cartCount = computed(() =>
  cart.items.reduce((sum, item) => sum + item.quantity, 0),
);
const favCount = computed(() => favorites.count);
const notificationCount = computed(() => notifications.count);

const navLinks = computed(() => {
  const links: Array<{ to: string; label: string; icon: FunctionalComponent }> = [
    { to: '/preambule', label: 'Préambule', icon: InfoIcon },
    { to: '/products', label: 'Produits', icon: TagIcon },
    { to: '/realisations', label: 'Réalisations', icon: ClapperboardIcon },
    { to: '/contact', label: 'Contact', icon: PhoneIcon },
  ];
  if (auth.user?.role === 'admin') {
    links.push({ to: '/admin', label: 'Admin', icon: ShieldIcon });
  }
  return links;
});

const dropdownItems = computed(() => {
  if (auth.user?.role === 'admin') {
    return [
      { to: '/notifications', label: 'Notifications', icon: BellIcon },
      { to: '/profile', label: 'Mon profil', icon: UserIcon },
    ];
  }
  return [
    { to: '/dashboard', label: 'Mon tableau de bord', icon: LayoutDashboardIcon },
    { to: '/notifications', label: 'Notifications', icon: BellIcon },
    { to: '/orders',    label: 'Mes commandes',        icon: PackageIcon },
    { to: '/profile',   label: 'Mon profil',           icon: UserIcon },
  ];
});

const handleLogout = async () => {
  await auth.logout();
  dropdownOpen.value = false;
  mobileOpen.value = false;
  void router.push('/');
};

const handleClickOutside = (e: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    dropdownOpen.value = false;
  }
};

onMounted(async () => {
  await auth.hydrateProfile();
  if (auth.user) {
    void notifications.hydrate();
  }
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
/* Cart badge pop animation */
.scale-pop-enter-active { animation: pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
.scale-pop-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.scale-pop-leave-to     { opacity: 0; transform: scale(0.5); }

@keyframes pop {
  0%   { transform: scale(0.4); opacity: 0; }
  100% { transform: scale(1);   opacity: 1; }
}
</style>
