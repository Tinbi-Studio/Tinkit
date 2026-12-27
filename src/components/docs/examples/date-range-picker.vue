<script setup lang="ts">
import { ref } from 'vue'
import UiDateRangePicker, { type DateRange } from '@/components/ui/UiDateRangePicker.vue'

const dates = ref<DateRange | null>({ start: '2026-10-12', end: '2026-10-18' })
</script>

<template>
  <div class="max-w-sm space-y-3">
    <UiDateRangePicker v-model="dates" label="Periode penjualan" />
    <output class="block font-mono text-xs text-theme-muted">
      {{ dates ? `${dates.start} → ${dates.end}` : 'Semua tanggal' }}
    </output>
  </div>
</template>
