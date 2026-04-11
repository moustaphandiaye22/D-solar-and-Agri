<template>
  <div class="space-y-20">
    <section class="grid items-center gap-10 rounded-[2.5rem] bg-ink px-8 py-12 text-white shadow-soft lg:grid-cols-[1.15fr_0.85fr] lg:px-14">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.35em] text-brand-100">Marketplace solaire africaine</p>
        <h1 class="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
          Achetez des solutions solaires fiables pour la maison, l'agriculture et les PME.
        </h1>
        <p class="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
          Une plateforme moderne pour trouver des panneaux, batteries, onduleurs et kits adaptes aux realites energetiques africaines.
        </p>
        <div class="mt-8 flex flex-wrap gap-4">
          <RouterLink to="/products" class="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white">Explorer les produits</RouterLink>
          <RouterLink to="/seller" class="rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white">Devenir vendeur</RouterLink>
        </div>
      </div>
      <div class="rounded-[2rem] bg-white/8 p-4">
        <img
          src="https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?auto=format&fit=crop&w=1200&q=80"
          alt="Installation solaire"
          class="h-[420px] w-full rounded-[1.5rem] object-cover"
        />
      </div>
    </section>

    <section>
      <SectionHeader
        eyebrow="Categories"
        title="Materiel specialise"
        description="Tout le cycle solaire, de la production au stockage, avec une navigation claire pour les particuliers et professionnels."
      />
      <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div v-for="category in categories" :key="category.slug" class="glass-card rounded-[2rem] border border-white/70 p-6 shadow-soft">
          <div class="text-3xl">{{ category.icon }}</div>
          <h3 class="mt-4 text-xl font-extrabold text-slate-900">{{ category.name }}</h3>
          <p class="mt-2 text-sm leading-6 text-slate-500">Selection optimisee pour le climat chaud, la resilience et la disponibilite locale.</p>
        </div>
      </div>
    </section>

    <section>
      <SectionHeader
        eyebrow="Best Sellers"
        title="Produits populaires"
        description="Des fiches produits premium avec mise en avant des performances, de la puissance et des caracteristiques techniques."
      />
      <div class="grid gap-6 lg:grid-cols-3">
        <ProductCard v-for="product in featuredProducts" :key="product.id" :product="product" />
      </div>
    </section>

    <SolarCalculator />
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import ProductCard from '../../components/ProductCard.vue';
import SectionHeader from '../../components/SectionHeader.vue';
import SolarCalculator from '../../components/SolarCalculator.vue';
import { categories, featuredProducts } from '../../data/mock';
</script>
