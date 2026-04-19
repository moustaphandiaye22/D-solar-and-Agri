<template>
  <section class="rounded-4xl border border-slate-200 bg-white p-8 shadow-card sm:p-12">
    <SectionHeader
      eyebrow="Innovation"
      title="Calculateur solaire"
      description="Estimez rapidement la puissance dont vous avez besoin à partir de votre consommation journalière."
    />

    <div class="grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
      <!-- Inputs -->
      <div class="space-y-6">
        <div>
          <label class="mb-2 block text-sm font-bold text-slate-700">
            Consommation journalière (kWh)
          </label>
          <input
            v-model.number="dailyConsumption"
            type="number"
            min="1"
            class="input-base"
          />
        </div>
        <div>
          <label class="mb-2 block text-sm font-bold text-slate-700">
            Heures de soleil utiles par jour
          </label>
          <input
            v-model.number="sunHours"
            type="number"
            min="1"
            max="12"
            class="input-base"
          />
        </div>

        <div class="grid grid-cols-2 gap-4 pt-2">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <p class="section-label mb-1">Panneaux suggérés</p>
            <p class="font-display text-2xl font-extrabold text-slate-900">{{ recommendedPanels }}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <p class="section-label mb-1">Batterie (kWh)</p>
            <p class="font-display text-2xl font-extrabold text-slate-900">{{ batteryCapacity }}</p>
          </div>
        </div>
      </div>

      <!-- Result card -->
      <div class="flex flex-col justify-center rounded-3xl bg-ink p-8 text-white">
        <p class="section-label mb-4 text-brand-400">Recommandation système</p>
        <p class="font-display text-5xl font-extrabold text-white">
          {{ recommendedPower }}<span class="ml-1 text-xl font-bold text-slate-400">kW</span>
        </p>
        <p class="mt-2 text-sm text-slate-400">Puissance installée suggérée</p>
        <div class="mt-6 border-t border-white/10 pt-6">
          <p class="text-xs leading-relaxed text-slate-400">
            {{ recommendedPanels }} panneaux 550W · Batterie {{ batteryCapacity }} kWh ·
            Onduleur hybride adapté. Estimation à titre indicatif.
          </p>
        </div>
        <RouterLink
          to="/products"
          class="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          Voir les kits correspondants
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import SectionHeader from './SectionHeader.vue';

const dailyConsumption = ref(12);
const sunHours = ref(5);

const recommendedPower = computed(() =>
  Math.max(1, Number(((dailyConsumption.value / sunHours.value) * 1.3).toFixed(1))),
);
const recommendedPanels = computed(() =>
  Math.ceil((recommendedPower.value * 1000) / 550),
);
const batteryCapacity = computed(() =>
  Math.ceil(dailyConsumption.value * 1.2),
);
</script>
