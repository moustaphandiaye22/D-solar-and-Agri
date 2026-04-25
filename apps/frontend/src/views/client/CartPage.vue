<template>
  <div class="mx-auto max-w-4xl p-4 md:p-0">
    <!-- Success / Professional Invoice View -->
    <InvoiceModal 
      v-if="orderSuccess && lastOrder" 
      :show="orderSuccess" 
      :order="lastOrder" 
      :payment-result="paymentResult"
      @close="orderSuccess = false" 
    />

    <!-- Main Cart View -->
    <div v-else>
      <!-- Back Button -->
      <div class="mb-6">
        <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
          <ArrowLeftIcon class="h-4 w-4" />
          Retour
        </button>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
        <section class="rounded-[2.5rem] border border-slate-200 bg-white p-8 md:p-10 shadow-sm">
          <div class="flex items-center justify-between mb-10">
             <div class="flex items-center gap-3">
                <div class="h-12 w-12 rounded-2xl bg-brand-50 flex items-center justify-center">
                  <ShoppingCartIcon class="h-6 w-6 text-brand-600" />
                </div>
                <h1 class="font-display text-4xl font-extrabold text-slate-900 tracking-tight">Votre Panier</h1>
             </div>
             <button v-if="cart.items.length" @click="cart.clear()" class="text-xs font-bold text-slate-400 hover:text-rose-500 transition uppercase tracking-widest">Vider tout</button>
          </div>

          <div v-if="cart.items.length" class="space-y-6">
            <div v-for="product in cart.items" :key="product.id" class="group relative flex flex-col sm:flex-row sm:items-center justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-6 transition hover:bg-white hover:shadow-xl hover:shadow-slate-200/50">
              <div class="flex items-center gap-6">
                <div class="h-24 w-24 rounded-2xl bg-white border border-slate-100 overflow-hidden shrink-0 shadow-sm">
                  <img
                    v-if="product.image"
                    :src="product.image"
                    :alt="product.name"
                    class="h-full w-full object-cover transition group-hover:scale-110 duration-500"
                    @error="(e) => { (e.target as HTMLImageElement).src='https://images.unsplash.com/photo-1509391366360-2e959784a276?w=200' }"
                  />
                  <div v-else class="h-full w-full flex items-center justify-center">
                    <BoxIcon class="h-10 w-10 text-slate-200" />
                  </div>
                </div>
                <div>
                  <h3 class="font-bold text-lg text-slate-900 group-hover:text-brand-600 transition">{{ product.name }}</h3>
                  <div class="flex items-center gap-6 mt-2">
                    <div class="flex items-center rounded-xl border border-slate-100 bg-white overflow-hidden">
                      <button
                        @click="cart.updateQuantity(product.id, product.quantity - 1)"
                        class="flex h-9 w-9 items-center justify-center text-slate-400 hover:bg-brand-50 hover:text-brand-600 font-bold transition"
                        :aria-label="`Diminuer la quantité de ${product.name}`"
                      >−</button>
                      <span class="w-8 text-center text-sm font-black tabular-nums text-slate-700">{{ product.quantity }}</span>
                      <button
                        @click="cart.updateQuantity(product.id, product.quantity + 1)"
                        class="flex h-9 w-9 items-center justify-center text-slate-400 hover:bg-brand-50 hover:text-brand-600 font-bold transition"
                        :aria-label="`Augmenter la quantité de ${product.name}`"
                      >+</button>
                    </div>
                    <p class="text-sm font-bold text-slate-400">{{ formatPrice(product.price) }} FCFA</p>
                  </div>
                </div>
              </div>
              <div class="mt-4 sm:mt-0 flex flex-col items-end gap-3">
                <span class="font-black text-slate-900 text-xl tabular-nums">{{ formatPrice(product.price * product.quantity) }} FCFA</span>
                <button class="flex items-center gap-1.5 text-[10px] font-bold text-rose-500 hover:text-rose-600 transition uppercase tracking-widest" @click="cart.remove(product.id)">
                  <Trash2Icon class="h-4 w-4" />
                  Supprimer
                </button>
              </div>
            </div>
          </div>

          <div v-else class="py-24 text-center">
              <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-slate-50 mb-6 border border-slate-100 shadow-inner">
                 <PackageOpenIcon class="h-12 w-12 text-slate-300" />
              </div>
              <h2 class="text-2xl font-bold text-slate-900 mb-2">Votre panier est vide</h2>
              <p class="text-slate-500 font-medium mb-8">Il semble que vous n'ayez pas encore ajouté de solutions solaires.</p>
              <RouterLink to="/products" class="px-8 py-4 bg-brand-600 text-white rounded-2xl font-bold shadow-lg shadow-brand-100 hover:bg-brand-700 transition inline-block">Découvrir le catalogue</RouterLink>
          </div>
        </section>

        <!-- Checkout Sidebar -->
        <aside class="space-y-6">
          <div class="rounded-[2.5rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-300 relative overflow-hidden">
            <!-- Decorative light -->
            <div class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/20 blur-3xl"></div>
            
            <div class="flex items-center gap-2 text-brand-400 mb-8 relative z-10">
               <CreditCardIcon class="h-4 w-4" />
               <p class="text-[10px] uppercase font-bold tracking-[0.4em]">Checkout</p>
            </div>
            
            <div class="space-y-5 border-b border-slate-800 pb-8 mb-8 relative z-10">
               <div class="flex justify-between text-sm">
                  <span class="text-slate-400 font-medium">Sous-total</span>
                  <span class="font-bold tabular-nums">{{ formatPrice(cart.total) }} FCFA</span>
               </div>
               <div class="flex justify-between text-sm">
                  <span class="text-slate-400 font-medium">Livraison Express</span>
                  <span class="text-emerald-400 font-bold uppercase text-[10px] tracking-widest">Offerte</span>
               </div>
               <div class="flex justify-between items-end pt-2">
                  <p class="text-xs text-slate-500 font-bold uppercase tracking-widest">Total à payer</p>
                  <p class="text-3xl font-black text-white tabular-nums">{{ formatPrice(cart.total) }} <span class="text-[10px] font-medium text-slate-500">XOF</span></p>
               </div>
            </div>

            <!-- Shipping Address -->
            <div class="mb-6 relative z-10">
              <p class="text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] mb-3">Adresse de livraison</p>
              <div class="relative">
                <MapPinIcon class="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                <textarea
                  v-model="shippingAddress"
                  placeholder="Ex: Rue 10, Point E, Dakar..."
                  rows="2"
                  class="w-full rounded-xl border border-slate-700 bg-slate-800/50 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-brand-500 transition resize-none placeholder:text-slate-600"
                ></textarea>
              </div>
            </div>

            <!-- Payment Methods Selection -->
            <div class="mb-10 space-y-4 relative z-10">
              <p class="text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] mb-4">Mode de paiement</p>
              <div class="grid gap-3">
                 <button 
                    v-for="provider in paymentOptions" 
                    :key="provider.code"
                    @click="!provider.disabled && (selectedProvider = provider.code)"
                    class="flex items-center justify-between rounded-2xl border px-4 py-4 transition-all duration-300"
                    :class="provider.disabled
                      ? 'border-slate-800 bg-slate-900/50 opacity-60 cursor-not-allowed'
                      : selectedProvider === provider.code
                        ? 'border-brand-500 bg-brand-500/10'
                        : 'border-slate-800 bg-slate-800/30 hover:border-slate-700'"
                 >
                    <div class="flex items-center gap-3">
                      <div class="h-8 w-8 rounded-lg bg-white flex items-center justify-center p-1 overflow-hidden">
                       <img v-if="provider.image" :src="provider.image" class="h-full w-full object-contain" />
                      </div>
                      <div class="text-left">
                        <span class="block text-sm font-bold" :class="selectedProvider === provider.code && !provider.disabled ? 'text-white' : 'text-slate-400'">{{ provider.label }}</span>
                        <span v-if="provider.message" class="block text-[10px] text-slate-500">{{ provider.message }}</span>
                      </div>
                    </div>
                    <div class="h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors"
                         :class="selectedProvider === provider.code && !provider.disabled ? 'border-brand-500 bg-brand-500' : 'border-slate-700'">
                       <CheckIcon v-if="selectedProvider === provider.code && !provider.disabled" class="h-3 w-3 text-white stroke-[4]" />
                    </div>
                 </button>
              </div>
            </div>

            <div
              v-if="selectedProvider === 'bank-transfer'"
              class="mb-6 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-4 text-xs text-amber-100"
            >
              Le virement bancaire crée la commande immédiatement puis laisse le paiement en attente de validation admin.
            </div>
            <div
              v-else-if="selectedProvider === 'card'"
              class="mb-6 space-y-4 rounded-2xl border border-sky-400/20 bg-sky-400/10 px-4 py-4"
            >
              <div class="text-xs text-sky-100">
                Renseignez les informations carte pour préparer le paiement sécurisé.
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <label class="sm:col-span-2">
                  <span class="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-sky-100/80">
                    Nom sur la carte
                  </span>
                  <input
                    v-model="cardForm.holderName"
                    type="text"
                    autocomplete="cc-name"
                    placeholder="Ex: Ibrahima Dia"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-500 placeholder:text-slate-500"
                  />
                </label>

                <label class="sm:col-span-2">
                  <span class="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-sky-100/80">
                    Numéro de carte
                  </span>
                  <input
                    v-model="cardForm.number"
                    type="text"
                    inputmode="numeric"
                    autocomplete="cc-number"
                    maxlength="19"
                    placeholder="1234 5678 9012 3456"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-500 placeholder:text-slate-500"
                  />
                </label>

                <label>
                  <span class="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-sky-100/80">
                    Expiration
                  </span>
                  <input
                    v-model="cardForm.expiry"
                    type="text"
                    inputmode="numeric"
                    autocomplete="cc-exp"
                    maxlength="5"
                    placeholder="MM/AA"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-500 placeholder:text-slate-500"
                  />
                </label>

                <label>
                  <span class="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-sky-100/80">
                    CVC
                  </span>
                  <input
                    v-model="cardForm.cvc"
                    type="password"
                    inputmode="numeric"
                    autocomplete="cc-csc"
                    maxlength="4"
                    placeholder="123"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-500 placeholder:text-slate-500"
                  />
                </label>

                <label class="sm:col-span-2">
                  <span class="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-sky-100/80">
                    Téléphone de confirmation
                  </span>
                  <input
                    v-model="cardForm.phone"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    placeholder="+221 77 792 5804"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-500 placeholder:text-slate-500"
                  />
                </label>
              </div>

              <p class="text-[10px] leading-relaxed text-sky-100/80">
                Si la passerelle carte n’est pas encore activée sur le serveur, l’application vous le signalera clairement avant validation.
              </p>
            </div>

            <!-- Checkout error banner -->
            <Transition name="slide-fade">
              <div v-if="checkoutError" class="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
                <AlertCircleIcon class="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <p class="text-xs font-semibold leading-snug text-rose-300">{{ checkoutError }}</p>
              </div>
            </Transition>

            <button 
              class="group relative flex w-full items-center justify-center gap-3 rounded-2xl bg-brand-600 px-4 py-5 text-sm font-bold text-white transition-all duration-300 hover:bg-brand-500 hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:hover:scale-100 shadow-xl shadow-brand-900/20" 
              @click="checkout"
              :disabled="!cart.items.length || processing || !selectedProvider || !paymentOptions.length"
            >
              <template v-if="processing">
                <Loader2Icon class="h-5 w-5 animate-spin" />
                Traitement sécurisé...
              </template>
              <template v-else>
                <ShieldCheckIcon class="h-5 w-5 transition group-hover:scale-110" />
                Payer {{ formatPrice(cart.total) }} FCFA
              </template>
            </button>
            
            <div class="mt-8 flex flex-col items-center gap-2">
               <div class="flex items-center gap-2 text-slate-600">
                  <ShieldIcon class="h-4 w-4" />
                  <span class="text-[9px] font-bold uppercase tracking-widest">Transactions 100% Cryptées</span>
               </div>
               <p class="text-[8px] text-slate-700 text-center px-4 leading-relaxed">
                 En confirmant, vous acceptez nos conditions générales de vente et de protection des données.
               </p>
            </div>
          </div>

          <!-- Help Card -->
          <div class="rounded-[2.5rem] border border-slate-200 bg-white p-6 flex items-center gap-4">
             <div class="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0">
                <PhoneIcon class="h-6 w-6 text-slate-400" />
             </div>
             <div>
                <p class="text-xs font-bold text-slate-900">Besoin d'aide ?</p>
                <p class="text-[10px] text-slate-500">Appelez le <span class="text-brand-600 font-bold">+221 77 792 5804</span></p>
             </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { 
  ArrowLeftIcon, 
  ShoppingCartIcon, 
  Trash2Icon, 
  BoxIcon, 
  PackageOpenIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  ShieldIcon,
  Loader2Icon,
  CheckIcon,
  PhoneIcon,
  AlertCircleIcon,
  MapPinIcon,
} from 'lucide-vue-next';
import { useCartStore } from '../../stores/cart';
import InvoiceModal from '../../components/InvoiceModal.vue';
import { useCartCheckout } from '../../composables/useCartCheckout';
import { formatNumber as formatPrice } from '../../utils/format';

const cart   = useCartStore();
const router = useRouter();
const {
  checkout,
  cardForm,
  checkoutError,
  lastOrder,
  loadPaymentOptions,
  orderSuccess,
  paymentResult,
  paymentOptions,
  processing,
  selectedProvider,
  shippingAddress,
} = useCartCheckout();

onMounted(async () => {
  await loadPaymentOptions();
});
</script>

<style scoped>
@media print {
  button, aside, .back-button, .no-print {
    display: none !important;
  }
  .invoice-card {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    width: 100% !important;
  }
  body {
    background: white !important;
  }
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}
</style>
