<script setup lang="ts">
import { ref } from 'vue'
import UiProgress from '@/components/ui/UiProgress.vue'

const demoProgressValue = ref(72)
</script>

<template>
  <div class="space-y-4">
    <UiProgress :value="demoProgressValue" variant="primary" label="Progres proyek" show-value striped animated />
    <UiProgress :value="88" variant="success" label="Pesanan selesai" show-value size="sm" />
    <UiProgress :value="64" variant="secondary" label="Unggahan berkas" show-value size="sm" />
    <UiProgress :value="45" variant="warning" label="Penyimpanan terpakai" show-value size="sm" striped />
    <UiProgress :value="28" variant="error" label="Transaksi gagal" show-value size="xs" />

    <div class="pt-2 flex items-center gap-2">
      <button type="button" class="btn btn-xs btn-outline" @click="demoProgressValue = Math.max(0, demoProgressValue - 15)">
        -15%
      </button>
      <button type="button" class="btn btn-xs btn-primary" @click="demoProgressValue = Math.min(100, demoProgressValue + 15)">
        +15%
      </button>
    </div>
  </div>
</template>
