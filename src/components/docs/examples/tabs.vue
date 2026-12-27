<script setup lang="ts">
import { ref } from 'vue'
import { Package, Truck, CreditCard } from 'lucide-vue-next'
import UiTabs, { type UiTabsProps } from '@/components/ui/UiTabs.vue'

const variant = ref<UiTabsProps['variant']>('underline')
const size = ref<UiTabsProps['size']>('md')
const fullWidth = ref(false)
const active = ref('order')
const tabs = [
  { id: 'order', label: 'Pesanan', icon: Package },
  { id: 'delivery', label: 'Pengiriman', icon: Truck },
  { id: 'payment', label: 'Pembayaran', icon: CreditCard },
]
</script>

<template>
  <div class="order-example space-y-6">
    <UiTabs v-model="active" :items="tabs" label="Detail pesanan" class="order-tabs"
      :variant="variant" :size="size" :full-width="fullWidth">
      <template #order>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3>Nimbus Keyboard</h3>
          <span class="badge badge-success badge-soft">Dibayar</span>
        </div>
        <p class="mt-1 text-theme-muted">1 unit · Rp850.000</p>
      </template>
      <template #delivery>
        <h3>Bandung, Jawa Barat</h3>
        <p class="mt-1 text-theme-muted">JNE REG · Estimasi 1–2 hari kerja</p>
      </template>
      <template #payment>
        <h3>Transfer bank</h3>
        <p class="mt-1 text-theme-muted">Rp850.000 diterima pada 26 Oktober 2026.</p>
      </template>
    </UiTabs>

    <div class="flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px] text-theme-muted">
      <label class="flex items-center gap-2">Varian
        <select v-model="variant" class="select select-sm">
          <option>underline</option>
          <option>attached</option>
          <option>pills</option>
          <option>boxed</option>
        </select>
      </label>
      <label class="flex items-center gap-2">Ukuran
        <select v-model="size" class="select select-sm">
          <option>sm</option>
          <option>md</option>
          <option>lg</option>
        </select>
      </label>
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="fullWidth" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
        Lebar penuh
      </label>
    </div>
  </div>
</template>

<style scoped>
.order-example { container-type: inline-size; }
@container (max-width: 25rem) {
  .order-tabs :deep(.tab-icon) { display: none; }
  .order-tabs :deep(.tab-trigger) { padding-inline: .5rem; }
}
</style>
