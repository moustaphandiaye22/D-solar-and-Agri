<template>
  <div class="min-h-screen text-slate-900 flex flex-col">
    <AppNavbar />
    
    <main class="flex-1 mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <AppFooter v-if="showFooter" />

    <!-- Global Notifications -->
    <div class="fixed bottom-6 right-6 z-[60] flex flex-col gap-3">
      <TransitionGroup name="dropdown">
        <div v-for="toast in toasts" :key="toast.id" 
             class="flex items-center gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-2xl ring-1 ring-white/10">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
             <ShoppingCartIcon class="h-4 w-4 text-white" />
          </div>
          <div class="pr-2">
            <p class="text-xs font-bold">{{ toast.title }}</p>
            <p class="text-[10px] text-slate-400 font-medium">{{ toast.message }}</p>
          </div>
          <button @click="removeToast(toast.id)" class="text-slate-500 hover:text-white transition">
            <XIcon class="h-4 w-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { ShoppingCartIcon, XIcon } from 'lucide-vue-next';
import AppNavbar from './components/AppNavbar.vue';
import AppFooter from './components/AppFooter.vue';
import { useCartStore } from './stores/cart';

const route = useRoute();
const cart = useCartStore();
const toasts = ref<Array<{ id: number; title: string, message: string }>>([]);

const showFooter = computed(() => {
  return !['/login', '/register'].includes(route.path);
});

const removeToast = (id: number) => {
  toasts.value = toasts.value.filter(t => t.id !== id);
};

// Listen to cart additions for notification
// In a real app we'd use a bus or a store action, but for now we can watch cart length
watch(() => cart.items.length, (newVal, oldVal) => {
  if (newVal > oldVal) {
    const newItem = cart.items[cart.items.length - 1];
    const id = Date.now();
    toasts.value.push({
      id,
      title: 'Panier mis à jour',
      message: `${newItem.name} ajouté au panier.`
    });
    setTimeout(() => removeToast(id), 4000);
  }
});
</script>

<style>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
