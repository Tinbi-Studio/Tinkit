<script setup lang="ts">
import { ref } from 'vue'
import UiDrawer from '@/components/ui/UiDrawer.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

const open = ref(false)
const fromLeft = ref(false)
const tracking = ref(true)
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
    <UiButton variant="primary" size="sm" @click="open = true">Lihat pengiriman</UiButton>
    <UiSwitch v-model="fromLeft" size="sm" label="Buka dari kiri" />
    <UiDrawer v-model="open" title="Pengiriman TK-1048" subtitle="Pesanan sedang dalam perjalanan."
      :side="fromLeft ? 'left' : 'right'" size="sm">
      <dl class="grid grid-cols-[auto_1fr] gap-4 text-sm">
        <dt class="text-theme-muted">Penerima</dt><dd>Laras Utami</dd>
        <dt class="text-theme-muted">Tujuan</dt><dd>Bandung, Jawa Barat</dd>
        <dt class="text-theme-muted">Kurir</dt><dd>JNE REG</dd>
      </dl>
      <UiSwitch v-model="tracking" class="mt-6 w-full" label="Notifikasi pengiriman"
        description="Kabari saya saat paket tiba." />
      <template #footer="{ close }">
        <UiButton size="sm" variant="primary" @click="close">Selesai</UiButton>
      </template>
    </UiDrawer>
  </div>
</template>
