<template>
  <div class="space-y-24">

    <!-- ── Hero ─────────────────────────────────────────────── -->
    <section class="grid items-center gap-10 overflow-hidden rounded-4xl bg-ink px-8 py-14 text-white shadow-soft lg:grid-cols-[1.1fr_0.9fr] lg:px-14 lg:py-16">
      <div class="flex flex-col gap-6">
        <span class="section-label w-fit rounded-full border border-brand-700/40 bg-brand-900/60 px-3 py-1 text-brand-300">
          Marketplace solaire · Afrique de l'Ouest
        </span>

        <h1 class="font-display text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl xl:text-[3.5rem]">
          L'énergie solaire<br class="hidden sm:block" />
          à portée de main.
        </h1>

        <p class="max-w-lg text-base leading-relaxed text-slate-300">
          Panneaux, batteries, onduleurs et kits complets — certifiés, garantis, livrés partout au Sénégal.
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <RouterLink
            to="/products"
            class="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600 active:scale-[0.97]"
          >
            <ZapIcon class="h-4 w-4" />
            Explorer le catalogue
          </RouterLink>
          <RouterLink
            to="/contact"
            class="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/8"
          >
            Nous contacter
          </RouterLink>
        </div>

        <!-- Trust badges -->
        <div class="flex flex-wrap gap-5 pt-2">
          <div v-for="trust in trustBadges" :key="trust.label" class="flex items-center gap-2">
            <div class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-900/70">
              <component :is="trust.icon" class="h-3.5 w-3.5 text-brand-400" />
            </div>
            <span class="text-xs font-semibold text-slate-400">{{ trust.label }}</span>
          </div>
        </div>
      </div>

      <!-- Hero image -->
      <div class="relative">
        <div class="overflow-hidden rounded-3xl border border-white/8">
          <img
            src="https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?auto=format&fit=crop&w=900&q=80"
            alt="Installation de panneaux solaires"
            class="h-[380px] w-full object-cover lg:h-[420px]"
            loading="eager"
          />
        </div>
        <!-- Floating stat card -->
        <div class="absolute -bottom-4 -left-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-md hidden sm:flex">
          <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500">
            <SunIcon class="h-4 w-4 text-white" />
          </div>
          <div>
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Certifiés</p>
            <p class="text-sm font-extrabold text-white">500+ produits</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Catégories ─────────────────────────────────────── -->
    <section>
      <SectionHeader
        eyebrow="Catalogue"
        title="Tout le cycle solaire"
        description="De la production au stockage — chaque équipement adapté aux conditions africaines."
      />
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RouterLink
          v-for="cat in categories"
          :key="cat.slug"
          :to="`/products?category=${cat.slug}`"
          class="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-card-hover"
        >
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-110"
            :class="cat.bg"
          >
            <component :is="cat.icon" class="h-5 w-5" :class="cat.color" />
          </div>
          <div>
            <h3 class="font-display text-base font-extrabold text-slate-900">{{ cat.name }}</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">{{ cat.desc }}</p>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- ── Produits populaires ────────────────────────────── -->
    <section>
      <SectionHeader
        eyebrow="Best Sellers"
        title="Produits populaires"
        description="Les équipements les plus choisis par nos clients — performants, fiables et livrés rapidement."
      />
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="product in featuredProducts" :key="product.id" :product="product" />
      </div>
      <div class="mt-10 text-center">
        <RouterLink
          to="/products"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-card transition hover:border-brand-200 hover:text-brand-700 hover:shadow-card-hover"
        >
          Voir tout le catalogue
          <ArrowRightIcon class="h-4 w-4" />
        </RouterLink>
      </div>
    </section>

    <!-- ── Pourquoi Velox Energie ───────────────────────────── -->
    <section class="rounded-4xl border border-slate-200 bg-white p-8 shadow-card sm:p-12">
      <SectionHeader
        eyebrow="Avantages"
        title="Pourquoi choisir Velox Energie ?"
        description="Une plateforme pensée pour les réalités africaines — fiable, simple et sécurisée."
      />
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="feat in features"
          :key="feat.title"
          class="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-5 transition hover:bg-white hover:shadow-card"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <component :is="feat.icon" class="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <h4 class="font-bold text-slate-900">{{ feat.title }}</h4>
            <p class="mt-1 text-sm leading-relaxed text-slate-500">{{ feat.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Calculateur solaire ───────────────────────────── -->
    <SolarCalculator />

  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import {
  ZapIcon,
  SunIcon,
  BatteryIcon,
  MonitorIcon,
  PackageIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  TruckIcon,
  HeadphonesIcon,
  CreditCardIcon,
  CheckCircleIcon,
  StarIcon,
} from 'lucide-vue-next';
import ProductCard from '../../components/ProductCard.vue';
import SectionHeader from '../../components/SectionHeader.vue';
import SolarCalculator from '../../components/SolarCalculator.vue';
import { ref, onMounted } from 'vue';
import { api } from '../../lib/axios';

const featuredProducts = ref<any[]>([]);

onMounted(async () => {
  try {
    const { data } = await api.get('/products');
    const productsList = Array.isArray(data) ? data : (data.data || []);
    
    // Map raw API products to the format expected by components (imageUrl -> image)
    featuredProducts.value = productsList.slice(0, 3).map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      price: Number(p.price),
      wattage: Number(p.wattage),
      stock: Number(p.stock ?? 0),
      image: p.imageUrl || null,
    }));
  } catch (error) {
    console.error('Failed to load featured products', error);
  }
});

const trustBadges = [
  { label: 'Paiement sécurisé', icon: ShieldCheckIcon },
  { label: 'Livraison rapide',  icon: TruckIcon },
  { label: 'Support 6j/7',      icon: HeadphonesIcon },
];

const categories = [
  {
    name: 'Panneaux solaires',
    slug: 'panel',
    desc: 'Rendement > 20 %, résistants à la chaleur.',
    icon: SunIcon,
    bg: 'bg-amber-50',
    color: 'text-amber-600',
  },
  {
    name: 'Batteries',
    slug: 'battery',
    desc: 'Stockage lithium longue durée, cycle profond.',
    icon: BatteryIcon,
    bg: 'bg-emerald-50',
    color: 'text-emerald-600',
  },
  {
    name: 'Onduleurs',
    slug: 'inverter',
    desc: 'Hybrides et autonomes, tolérance haute température.',
    icon: MonitorIcon,
    bg: 'bg-blue-50',
    color: 'text-blue-600',
  },
  {
    name: 'Kits complets',
    slug: 'kit',
    desc: 'Clé en main, installation simplifiée, garantie.',
    icon: PackageIcon,
    bg: 'bg-purple-50',
    color: 'text-purple-600',
  },
];

const features = [
  {
    title: 'Produits certifiés',
    desc: 'Chaque produit est vérifié par notre équipe avant publication sur la marketplace.',
    icon: CheckCircleIcon,
  },
  {
    title: 'Paiement mobile',
    desc: 'Wave, Orange Money et carte bancaire acceptés. Transactions 100 % sécurisées.',
    icon: CreditCardIcon,
  },
  {
    title: 'Garantie constructeur',
    desc: 'Tous nos équipements bénéficient de la garantie officielle du fabricant.',
    icon: ShieldCheckIcon,
  },
  {
    title: 'Livraison rapide',
    desc: 'Dakar en 24 h, régions en 3–5 jours. Suivi en temps réel de votre commande.',
    icon: TruckIcon,
  },
  {
    title: 'Support dédié',
    desc: 'Une équipe technique disponible du lundi au samedi pour vous accompagner.',
    icon: HeadphonesIcon,
  },
  {
    title: 'Avis vérifiés',
    desc: "Des milliers d'avis clients authentiques pour vous aider à choisir.",
    icon: StarIcon,
  },
];
</script>
