<script setup lang="ts">
import { ref } from 'vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiModal from '@/components/ui/UiModal.vue'

const open = ref(false)
</script>

<template>
  <UiButton variant="primary" @click="open = true">Lihat rincian</UiButton>
  <UiModal v-model="open" title="Rincian pesanan" max-width="sm">
    <p>Nimbus Keyboard · 1 unit</p>
    <p class="mt-1 text-theme-muted">Total Rp850.000</p>
    <template #footer="{ close }">
      <UiButton variant="primary" @click="close">Tutup</UiButton>
    </template>
  </UiModal>
</template>
