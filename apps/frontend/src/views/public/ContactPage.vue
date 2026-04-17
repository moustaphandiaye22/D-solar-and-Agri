<template>
  <main>
    <!-- Hero Section -->
    <section class="bg-slate-900 px-4 py-20 text-white sm:px-6 lg:px-8">
      <div class="mx-auto max-w-4xl text-center">
        <div class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600">
          <MessageSquareIcon class="h-7 w-7 text-white" />
        </div>
        <h1 class="font-display text-4xl font-extrabold sm:text-5xl">Contactez-nous</h1>
        <p class="mt-4 text-lg text-slate-400">
          Notre équipe est disponible du lundi au vendredi, de 8h à 18h (WAT). Réponse garantie sous 24h.
        </p>
      </div>
    </section>

    <!-- Content -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-10 lg:grid-cols-[1fr_420px]">

        <!-- Contact form -->
        <div class="rounded-2xl border border-slate-200 bg-white p-8">
          <h2 class="text-xl font-bold text-slate-900">Envoyer un message</h2>
          <p class="mt-1 text-sm text-slate-500">Remplissez le formulaire, nous vous répondrons très rapidement.</p>

          <form class="mt-8 space-y-5" @submit.prevent="submitForm">
            <!-- Name row -->
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-semibold text-slate-700">Prénom</label>
                <div class="relative">
                  <UserIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    v-model="form.firstName"
                    type="text"
                    placeholder="Moussa"
                    required
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-semibold text-slate-700">Nom</label>
                <div class="relative">
                  <UserIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    v-model="form.lastName"
                    type="text"
                    placeholder="Diop"
                    required
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-slate-700">Email</label>
              <div class="relative">
                <MailIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  v-model="form.email"
                  type="email"
                  placeholder="moussa@example.com"
                  required
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-slate-700">Téléphone (optionnel)</label>
              <div class="relative">
                <PhoneIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  v-model="form.phone"
                  type="tel"
                  placeholder="+221 77 000 00 00"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-slate-700">Sujet</label>
              <div class="relative">
                <TagIcon class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  v-model="form.subject"
                  class="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                >
                  <option value="">Choisir un sujet</option>
                  <option value="question">Question sur un produit</option>
                  <option value="order">Problème de commande</option>
                  <option value="vendor">Devenir vendeur</option>
                  <option value="partnership">Partenariat</option>
                  <option value="other">Autre</option>
                </select>
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-slate-700">Message</label>
              <div class="relative">
                <MessageSquareIcon class="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <textarea
                  v-model="form.message"
                  rows="5"
                  placeholder="Décrivez votre demande en détail..."
                  required
                  class="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                ></textarea>
              </div>
            </div>

            <!-- Success / error -->
            <div v-if="successMsg" class="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircleIcon class="h-4 w-4 shrink-0" />
              {{ successMsg }}
            </div>

            <button
              type="submit"
              :disabled="sending"
              class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              <SendIcon class="h-4 w-4" />
              {{ sending ? 'Envoi en cours...' : 'Envoyer le message' }}
            </button>
          </form>
        </div>

        <!-- Right side info -->
        <div class="space-y-5">
          <!-- Info cards -->
          <div
            v-for="info in contactInfos"
            :key="info.label"
            class="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50">
              <component :is="info.icon" class="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <p class="text-sm font-bold text-slate-900">{{ info.label }}</p>
              <p class="mt-0.5 text-sm text-slate-500">{{ info.value }}</p>
            </div>
          </div>

          <!-- Office hours -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <div class="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ClockIcon class="h-4 w-4 text-brand-600" />
              Horaires d'ouverture
            </div>
            <div class="mt-3 space-y-2">
              <div v-for="day in hours" :key="day.day" class="flex items-center justify-between text-sm">
                <span class="text-slate-600">{{ day.day }}</span>
                <span class="font-semibold" :class="day.open ? 'text-emerald-600' : 'text-slate-400'">
                  {{ day.hours }}
                </span>
              </div>
            </div>
          </div>

          <!-- Map placeholder -->
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="flex h-44 items-center justify-center bg-slate-100">
              <div class="text-center">
                <MapPinIcon class="mx-auto h-8 w-8 text-slate-400" />
                <p class="mt-2 text-sm font-medium text-slate-500">Plateau, Dakar, Sénégal</p>
              </div>
            </div>
            <div class="border-t border-slate-100 px-5 py-3">
              <a
                href="https://maps.google.com"
                target="_blank"
                class="flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
              >
                <ExternalLinkIcon class="h-3.5 w-3.5" />
                Voir sur Google Maps
              </a>
            </div>
          </div>

          <!-- Social links -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <p class="text-sm font-bold text-slate-900">Réseaux sociaux</p>
            <div class="mt-3 flex gap-3">
              <a
                v-for="social in socials"
                :key="social.label"
                :href="social.href"
                target="_blank"
                :title="social.label"
                class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600"
              >
                <component :is="social.icon" class="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- FAQ Section -->
      <div class="mt-16">
        <div class="mb-8 text-center">
          <h2 class="font-display text-2xl font-extrabold text-slate-900">Questions fréquentes</h2>
          <p class="mt-2 text-sm text-slate-500">Trouvez rapidement une réponse à votre question.</p>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <div
            v-for="faq in faqs"
            :key="faq.q"
            class="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div class="flex items-start gap-3">
              <div class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100">
                <HelpCircleIcon class="h-3.5 w-3.5 text-brand-600" />
              </div>
              <div>
                <p class="text-sm font-bold text-slate-900">{{ faq.q }}</p>
                <p class="mt-1.5 text-sm leading-relaxed text-slate-500">{{ faq.a }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  MessageSquareIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  TagIcon,
  SendIcon,
  CheckCircleIcon,
  MapPinIcon,
  ClockIcon,
  ExternalLinkIcon,
  HelpCircleIcon,
  LinkedinIcon,
  TwitterIcon,
  FacebookIcon,
  InstagramIcon,
} from 'lucide-vue-next';

const sending = ref(false);
const successMsg = ref('');

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
});

const submitForm = async () => {
  sending.value = true;
  // Simulate API call
  await new Promise((r) => setTimeout(r, 1200));
  sending.value = false;
  successMsg.value = 'Votre message a été envoyé avec succès ! Nous vous répondrons sous 24h.';
  Object.assign(form, { firstName: '', lastName: '', email: '', phone: '', subject: '', message: '' });
  setTimeout(() => { successMsg.value = ''; }, 5000);
};

const contactInfos = [
  { icon: MailIcon, label: 'Email', value: 'support@solarmarket.sn' },
  { icon: PhoneIcon, label: 'Téléphone', value: '+221 33 000 00 00' },
  { icon: MapPinIcon, label: 'Adresse', value: 'Plateau, Avenue Léopold S. Senghor, Dakar' },
];

const hours = [
  { day: 'Lundi – Vendredi', hours: '08h00 – 18h00', open: true },
  { day: 'Samedi', hours: '09h00 – 14h00', open: true },
  { day: 'Dimanche', hours: 'Fermé', open: false },
];

const socials = [
  { icon: LinkedinIcon, label: 'LinkedIn', href: '#' },
  { icon: TwitterIcon, label: 'Twitter / X', href: '#' },
  { icon: FacebookIcon, label: 'Facebook', href: '#' },
  { icon: InstagramIcon, label: 'Instagram', href: '#' },
];

const faqs = [
  {
    q: 'Comment passer une commande ?',
    a: 'Ajoutez les produits à votre panier, puis validez votre commande avec Orange Money ou Wave. Vous recevrez une confirmation par email.',
  },
  {
    q: 'Quels sont les délais de livraison ?',
    a: 'Les livraisons à Dakar se font sous 24-48h. Pour les régions du Sénégal, comptez 3 à 5 jours ouvrés.',
  },
  {
    q: 'Comment devenir vendeur sur SolarMarket ?',
    a: 'Créez un compte, puis accédez à "Espace vendeur" pour soumettre votre boutique. Notre équipe validera votre profil sous 48h.',
  },
  {
    q: 'Les produits sont-ils garantis ?',
    a: 'Oui, tous les produits bénéficient de la garantie constructeur. Chaque vendeur est vérifié par notre équipe avant publication.',
  },
];
</script>
