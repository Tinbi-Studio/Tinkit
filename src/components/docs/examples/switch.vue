<script setup lang="ts">
import { ref } from 'vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

const email = ref(true)
const weekly = ref(false)
</script>

<template>
  <div class="flex max-w-md flex-col gap-4">
    <UiSwitch v-model="email" label="Notifikasi email" description="Kirim pembaruan saat pesanan masuk." />
    <UiSwitch v-model="weekly" label="Ringkasan mingguan" :disabled="!email"
      description="Aktifkan notifikasi email untuk menerima ringkasan." size="sm" />
    <UiSwitch :model-value="true" label="Menyimpan preferensi" loading />
  </div>
</template>
