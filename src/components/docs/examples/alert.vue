<script setup lang="ts">
import { ref } from 'vue'
import UiAlert, { type AlertStyleType } from '@/components/ui/UiAlert.vue'
import UiSelect from '@/components/ui/UiSelect.vue'

const style = ref<AlertStyleType>('soft')
const showIcon = ref(true)
const reset = ref(0)
const messages = [
  { variant: 'info', title: 'Jadwal pengiriman', text: 'Kurir mengambil paket setiap pukul 15.00.' },
  { variant: 'success', title: 'Pesanan dikonfirmasi', text: 'Nomor resi sudah tersedia.' },
  { variant: 'warning', title: 'Stok menipis', text: 'Tersisa dua unit di gudang Bandung.' },
  { variant: 'error', title: 'Alamat belum lengkap', text: 'Masukkan kode pos untuk menghitung ongkos kirim.' },
] as const
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end gap-x-4 gap-y-3 text-sm">
      <UiSelect
        v-model="style" label="Gaya" size="sm" class="max-w-36"
        :options="['soft', 'solid', 'accent-left', 'glass']"
        :searchable="false" :clearable="false" :show-footer="false"
      />
      <label class="flex min-h-[34px] items-center gap-2">
        <input v-model="showIcon" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
        Tampilkan ikon
      </label>
      <button class="btn btn-sm btn-ghost" type="button" @click="reset++">Tampilkan semua</button>
    </div>
    <div :key="reset" class="grid gap-3 sm:grid-cols-2">
      <UiAlert v-for="item in messages" :key="item.variant" :title="item.title"
        :variant="item.variant" :style-type="style" :show-icon="showIcon" dismissible>
        {{ item.text }}
      </UiAlert>
    </div>
  </div>
</template>
