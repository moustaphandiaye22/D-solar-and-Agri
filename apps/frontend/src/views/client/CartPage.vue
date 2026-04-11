<template>
  <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
    <section class="rounded-[2rem] bg-white p-8 shadow-soft">
      <h1 class="font-display text-3xl font-extrabold">Panier</h1>
      <div class="mt-8 space-y-5">
        <div v-for="product in cart.items" :key="product.id" class="flex items-center justify-between rounded-2xl border border-slate-100 p-4">
          <div>
            <p class="font-bold">{{ product.name }}</p>
            <p class="text-sm text-slate-500">Quantite: {{ product.quantity }}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="font-bold">{{ formatPrice(product.price * product.quantity) }} FCFA</span>
            <button class="text-sm font-semibold text-rose-600" @click="cart.remove(product.id)">Retirer</button>
          </div>
        </div>
      </div>
    </section>
    <aside class="rounded-[2rem] bg-ink p-8 text-white shadow-soft">
      <p class="text-sm uppercase tracking-[0.3em] text-brand-100">Paiement</p>
      <p class="mt-4 text-3xl font-extrabold">{{ formatPrice(cart.total) }} FCFA</p>
      <div class="mt-8 space-y-3 text-sm text-slate-300">
        <p v-for="provider in providers" :key="provider.code">{{ provider.label }}</p>
      </div>
      <button class="mt-8 w-full rounded-2xl bg-brand-500 px-4 py-3 font-bold text-white" @click="checkout">Passer la commande</button>
      <p v-if="paymentReference" class="mt-4 text-sm text-brand-100">Reference paiement: {{ paymentReference }}</p>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { createOrder } from '../../services/orders';
import { fetchPaymentProviders, initiatePayment } from '../../services/payments';
import { useCartStore } from '../../stores/cart';

const cart = useCartStore();
const formatPrice = (value: number) => new Intl.NumberFormat('fr-FR').format(value);
const providers = ref<Array<{ code: string; label: string }>>([]);
const paymentReference = ref('');

const checkout = async () => {
  if (!cart.items.length) return;
  const order = await createOrder({
    items: cart.items.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
    })),
    paymentMethod: 'orange-money',
    shippingAddress: 'Adresse client a confirmer',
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
};

onMounted(async () => {
  providers.value = await fetchPaymentProviders();
});
</script>
