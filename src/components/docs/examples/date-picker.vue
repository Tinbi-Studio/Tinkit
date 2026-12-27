<script setup lang="ts">
import { ref } from 'vue'
import UiDatePicker from '@/components/ui/UiDatePicker.vue'

const demoDate = ref('2026-10-18')
</script>

<template>
  <div class="space-y-4">
    <UiDatePicker
      v-model="demoDate"
      label="Pilih Tanggal Acara / Rilis (Dengan Pilihan Waktu)"
      hint="Klik untuk pilih tanggal, loncat bulan/tahun, dan atur jam"
      enable-time
    />

    <div class="rounded-box border border-base-300 bg-base-200/50 p-3.5 flex items-center justify-between text-xs">
      <span class="text-base-content/70 font-medium">Nilai ISO (v-model):</span>
      <span class="badge badge-primary font-mono">{{ demoDate || 'Kosong' }}</span>
    </div>
  </div>
</template>
