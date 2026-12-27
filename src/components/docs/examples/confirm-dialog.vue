<script setup lang="ts">
import { ref } from 'vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiConfirmDialog from '@/components/ui/UiConfirmDialog.vue'

const open = ref(false)
const deleted = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p role="status" class="text-sm">{{ deleted ? 'Draf dihapus.' : 'Draf laporan penjualan Oktober' }}</p>
    <UiButton v-if="deleted" size="sm" @click="deleted = false">Pulihkan draf</UiButton>
    <UiButton v-else size="sm" variant="error" soft @click="open = true">Hapus draf</UiButton>
    <UiConfirmDialog v-model="open" title="Hapus draf laporan?"
      message="Draf akan dihapus dari daftar. Laporan yang sudah dikirim tetap tersedia."
      danger confirm-label="Hapus draf" @confirm="deleted = true" />
  </div>
</template>
