<template>
  <div class="mb-8 flex items-end justify-between gap-4">
    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.3em] text-brand-700">{{ eyebrow }}</p>
      <h2 class="mt-2 font-display text-3xl font-extrabold text-slate-900">{{ title }}</h2>
    </div>
    <p class="max-w-xl text-sm leading-6 text-slate-500">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string;
  title: string;
  description: string;
}>();
</script>
