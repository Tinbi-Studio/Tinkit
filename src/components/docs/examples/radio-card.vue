<script setup lang="ts">
import { ref } from 'vue'
import UiRadioCard, { type RadioCardOption } from '@/components/ui/UiRadioCard.vue'

const delivery = ref('Reguler')

const deliveryOptions: RadioCardOption[] = [
  { value: 'Reguler', title: 'Reguler', description: 'Estimasi 2–4 hari kerja.', meta: 'Rp15.000' },
  { value: 'Ekspres', title: 'Ekspres', description: 'Tiba pada hari kerja berikutnya.', meta: 'Rp32.000' },
  { value: 'Ambil', title: 'Ambil di toko', description: 'Bawa nomor pesanan saat pengambilan.', meta: 'Gratis' },
]
</script>

<template>
  <div class="space-y-4">
    <UiRadioCard v-model="delivery" :options="deliveryOptions" :columns="3" />
  </div>
</template>
