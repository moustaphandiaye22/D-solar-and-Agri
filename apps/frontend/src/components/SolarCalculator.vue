<template>
  <section class="glass-card rounded-[2rem] border border-white/70 p-8 shadow-soft">
    <SectionHeader
      eyebrow="Innovation"
      title="Calculateur solaire"
      description="Estimez rapidement la puissance necessaire a partir de votre consommation journaliere."
    />
    <div class="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
      <div class="space-y-4">
        <label class="block text-sm font-semibold text-slate-700">Consommation journaliere (kWh)</label>
        <input
          v-model.number="dailyConsumption"
          type="number"
          min="1"
          class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-brand-500 transition focus:ring-2"
        />
        <label class="block text-sm font-semibold text-slate-700">Heures de soleil utiles</label>
        <input
          v-model.number="sunHours"
          type="number"
          min="1"
          class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-brand-500 transition focus:ring-2"
        />
      </div>
      <div class="rounded-[1.5rem] bg-ink p-6 text-white">
        <p class="text-sm uppercase tracking-[0.3em] text-brand-100">Recommandation</p>
        <p class="mt-4 text-4xl font-extrabold">{{ recommendedPower }} kW</p>
        <p class="mt-2 text-sm text-slate-300">Puissance systeme suggeree</p>
        <p class="mt-6 text-sm leading-6 text-slate-300">
          Nous proposons un kit avec {{ recommendedPanels }} panneaux, une batterie de {{ batteryCapacity }} kWh et un onduleur adapte.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import SectionHeader from './SectionHeader.vue';

const dailyConsumption = ref(12);
const sunHours = ref(5);

const recommendedPower = computed(() =>
  Math.max(1, Number(((dailyConsumption.value / sunHours.value) * 1.3).toFixed(1))),
);
const recommendedPanels = computed(() => Math.ceil((recommendedPower.value * 1000) / 550));
const batteryCapacity = computed(() => Math.ceil(dailyConsumption.value * 1.2));
</script>
