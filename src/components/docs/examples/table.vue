<script setup lang="ts">
import UiBadge from '@/components/ui/UiBadge.vue'
import UiTable from '@/components/ui/UiTable.vue'
import type { ColorVariant } from '@/types/theme'
import type { TableColumn } from '@/types/table'

const simpleColumns: TableColumn[] = [
  { key: 'name', label: 'Komponen UI' },
  { key: 'category', label: 'Kategori' },
  { key: 'status', label: 'Status Kesiapan' },
  { key: 'version', label: 'Versi', align: 'right' },
]

const simpleItems: Array<{
  name: string
  category: string
  status: string
  version: string
  variant: ColorVariant
}> = [
  { name: 'UiTextarea', category: 'Form Controls', status: 'Baru Dirilis', version: 'v0.2.0', variant: 'primary' },
  { name: 'UiSelectTag', category: 'Form Controls', status: 'Baru Dirilis', version: 'v0.2.0', variant: 'primary' },
  { name: 'UiDataTable', category: 'Data Display', status: 'Stabil', version: 'v0.2.0', variant: 'success' },
  { name: 'UiToastContainer', category: 'Feedback & Toast', status: 'Baru Dirilis', version: 'v0.2.0', variant: 'accent' },
  { name: 'UiAlert', category: 'Feedback & Alert', status: 'Redesigned', version: 'v0.2.0', variant: 'info' },
]
</script>

<template>
  <UiTable :columns="simpleColumns" :items="simpleItems">
    <template #cell-status="{ item }">
      <UiBadge :variant="item.variant" soft size="sm">
        {{ item.status }}
      </UiBadge>
    </template>
    <template #cell-version="{ value }">
      <span class="font-mono text-xs font-bold text-primary">{{ value }}</span>
    </template>
  </UiTable>
</template>
