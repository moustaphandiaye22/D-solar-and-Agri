<template>
  <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
    <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">{{ label }}</p>
    <p class="mt-1 break-words text-sm font-bold leading-6 text-slate-800">{{ value }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  value: string;
}>();
</script>
