<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/stores/toast'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiDataTable from '@/components/ui/UiDataTable.vue'
import type { TableColumn } from '@/types/table'
import { formatIDR } from '@/data/products'

const toast = useToast()

interface FeaturedProductRow {
  id: string
  rank: number
  name: string
  sku: string
  category: string
  price: number
}

const featuredColumns: TableColumn<FeaturedProductRow>[] = [
  { key: 'rank', label: 'Peringkat', width: '90px', align: 'center', hideable: false },
  { key: 'name', label: 'Produk Unggulan', hideable: false },
  { key: 'category', label: 'Kategori' },
  { key: 'price', label: 'Harga', align: 'right' },
]

const featuredProducts = ref<FeaturedProductRow[]>([
  { id: 'feat-1', rank: 1, name: 'Aurora Wireless Headphones Pro', sku: 'AUD-AUR-001', category: 'Audio', price: 2899000 },
  { id: 'feat-2', rank: 2, name: 'Nimbus Mechanical Keyboard 75%', sku: 'PER-NIM-002', category: 'Peripherals', price: 1450000 },
  { id: 'feat-3', rank: 3, name: 'Studio Display 27" 5K Retina', sku: 'DIS-STU-003', category: 'Displays', price: 12499000 },
  { id: 'feat-4', rank: 4, name: 'ErgoLift Desk Lamp Pro', sku: 'LIG-ERG-004', category: 'Lighting', price: 780000 },
  { id: 'feat-5', rank: 5, name: 'Pulse Smart Desk Mat', sku: 'ACC-PUL-005', category: 'Accessories', price: 320000 },
])

const simulateReorderFail = ref(false)

async function handleSaveFeaturedOrder(_ids: PropertyKey[], orderedRows: FeaturedProductRow[]) {
  if (simulateReorderFail.value) {
    throw new Error('Simulasi gagal menyimpan urutan ke server. Silakan coba lagi.')
  }
  featuredProducts.value = orderedRows.map((item, idx) => ({ ...item, rank: idx + 1 }))
  toast.success('Urutan disimpan', 'Peringkat produk unggulan berhasil diperbarui.')
}
</script>

<template>
  <UiDataTable
    :columns="featuredColumns"
    :items="featuredProducts"
    :selectable="false"
    :exportable="false"
    :column-configurable="false"
    :initial-page-size="10"
    :page-size-options="[5, 10]"
    manual-reorder
    :on-save-order="handleSaveFeaturedOrder"
    export-title="Peringkat Produk Unggulan"
  >
    <template #toolbar-right>
      <UiCheckbox
        v-model="simulateReorderFail"
        size="sm"
        label="Simulasikan gagal simpan"
      />
    </template>
    <template #cell-rank="{ value }">
      <span class="badge badge-soft badge-primary badge-sm font-mono">#{{ value }}</span>
    </template>
    <template #cell-name="{ item }">
      <div>
        <p class="font-semibold text-[var(--text)]">{{ item.name }}</p>
        <p class="font-mono text-[11px] text-[var(--text-muted)]">{{ item.sku }}</p>
      </div>
    </template>
    <template #cell-price="{ value }">
      <span class="font-mono font-semibold text-[var(--text)]">{{ formatIDR(Number(value)) }}</span>
    </template>
  </UiDataTable>
</template>
