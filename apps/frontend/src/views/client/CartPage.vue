<template>
  <div class="mx-auto max-w-4xl">
    <!-- Back Button -->
    <div class="mb-6">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour
      </button>
    </div>

    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      <section class="rounded-3xl border border-slate-200 bg-white p-8">
        <div class="flex items-center gap-2 mb-8">
           <ShoppingCartIcon class="h-6 w-6 text-brand-600" />
           <h1 class="font-display text-3xl font-extrabold text-slate-900">Panier</h1>
        </div>

        <div v-if="cart.items.length" class="space-y-4">
          <div v-for="product in cart.items" :key="product.id" class="group flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:bg-white hover:shadow-md">
            <div class="flex items-center gap-4">
              <div class="h-16 w-16 rounded-xl bg-slate-200 flex items-center justify-center overflow-hidden">
                <BoxIcon class="h-8 w-8 text-slate-400" />
              </div>
              <div>
                <p class="font-bold text-slate-900">{{ product.name }}</p>
                <div class="flex items-center gap-4 mt-1">
                  <p class="text-xs font-bold text-slate-400">Quantité: {{ product.quantity }}</p>
                  <p class="text-xs font-bold text-brand-600">{{ formatPrice(product.price) }} FCFA / unité</p>
                </div>
              </div>
            </div>
            <div class="flex flex-col items-end gap-2">
              <span class="font-extrabold text-slate-900 text-base">{{ formatPrice(product.price * product.quantity) }} FCFA</span>
              <button class="flex items-center gap-1 text-xs font-bold text-rose-500 opacity-0 group-hover:opacity-100 transition" @click="cart.remove(product.id)">
                <Trash2Icon class="h-3.5 w-3.5" />
                Retirer
              </button>
            </div>
          </div>
        </div>

        <div v-else class="py-20 text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 mb-4">
               <PackageOpenIcon class="h-8 w-8 text-slate-300" />
            </div>
            <p class="text-slate-500 font-medium">Votre panier est vide.</p>
            <RouterLink to="/products" class="mt-4 inline-block text-sm font-bold text-brand-600 hover:underline">Découvrez nos solutions solaires</RouterLink>
        </div>
      </section>

      <aside class="h-fit rounded-3xl bg-slate-900 p-8 text-white shadow-xl">
        <div class="flex items-center gap-2 text-brand-400 mb-6">
           <CreditCardIcon class="h-4 w-4" />
           <p class="text-[10px] uppercase font-bold tracking-[0.3em]">Résumé du paiement</p>
        </div>
        
        <div class="space-y-4 border-b border-slate-800 pb-6 mb-6">
           <div class="flex justify-between text-sm">
              <span class="text-slate-400">Sous-total</span>
              <span class="font-bold">{{ formatPrice(cart.total) }} FCFA</span>
           </div>
           <div class="flex justify-between text-sm">
              <span class="text-slate-400">Livraison</span>
              <span class="text-emerald-400 font-bold uppercase text-[10px] tracking-wider">Gratuite</span>
           </div>
        </div>

        <div class="mb-8">
           <p class="text-xs text-slate-400 mb-1">Total TTC</p>
           <p class="text-3xl font-extrabold text-white">{{ formatPrice(cart.total) }} <span class="text-xs font-medium text-slate-400">FCFA</span></p>
        </div>

        <div class="mb-8 space-y-4">
          <p class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Méthodes de paiement sécurisées</p>
          <div class="flex flex-wrap gap-2">
             <div v-for="provider in providers" :key="provider.code" 
                  class="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-800/50 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-slate-700">
                <CheckCircle2Icon class="h-3.5 w-3.5 text-emerald-500" />
                {{ provider.label }}
             </div>
          </div>
        </div>

        <button 
          class="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-4 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-50" 
          @click="checkout"
          :disabled="!cart.items.length || processing"
        >
          <template v-if="processing">
            <Loader2Icon class="h-5 w-5 animate-spin" />
            Vérification en cours...
          </template>
          <template v-else>
            <ShieldCheckIcon class="h-5 w-5" />
            Confirmer la commande
          </template>
        </button>
        
        <p v-if="paymentReference" class="mt-6 flex items-center gap-2 rounded-xl bg-slate-800 p-3 text-xs font-bold text-brand-300">
          <InfoIcon class="h-4 w-4 shrink-0" />
          Référence : {{ paymentReference }}
        </p>

        <div class="mt-8 flex items-center justify-center gap-4 text-slate-500">
           <div class="flex flex-col items-center">
              <ShieldIcon class="h-5 w-5 mb-1" />
              <span class="text-[8px] font-bold uppercase tracking-widest text-slate-600">100% Secure</span>
           </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { 
  ArrowLeftIcon, 
  ShoppingCartIcon, 
  Trash2Icon, 
  BoxIcon, 
  PackageOpenIcon,
  CreditCardIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
  ShieldIcon,
  InfoIcon,
  Loader2Icon
} from 'lucide-vue-next';
import { createOrder } from '../../services/orders';
import { fetchPaymentProviders, initiatePayment } from '../../services/payments';
import { useCartStore } from '../../stores/cart';

const cart = useCartStore();
const router = useRouter();
const processing = ref(false);
const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);
const providers = ref<Array<{ code: string; label: string }>>([]);
const paymentReference = ref('');

const checkout = async () => {
  if (!cart.items.length) return;
  processing.value = true;
  try {
    const order = await createOrder({
      items: cart.items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      paymentMethod: 'orange-money', // Simplified for demo
      shippingAddress: 'Adresse de livraison à définir',
    });
    const payment = await initiatePayment({
      provider: 'orange-money',
      amount: Number(order.totalAmount),
      currency: 'XOF',
      items: cart.items.map((item) => ({ name: item.name, quantity: item.quantity })),
      orderId: order.id,
    });
    paymentReference.value = payment.paymentReference;
    cart.clear();
    // Redirect or show success
  } finally {
    processing.value = false;
  }
};

onMounted(async () => {
  try {
    providers.value = await fetchPaymentProviders();
  } catch {
    providers.value = [
      { code: 'orange-money', label: 'Orange Money' },
      { code: 'wave', label: 'Wave' }
    ];
  }
});
</script>
