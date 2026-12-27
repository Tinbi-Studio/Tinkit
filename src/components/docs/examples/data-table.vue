<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/stores/toast'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiDataTable from '@/components/ui/UiDataTable.vue'
import type { ColorVariant } from '@/types/theme'
import type { TableColumn, TableFilterConfig, TableSortOption } from '@/types/table'
import { formatIDR } from '@/data/products'
import { applySubsetRowOrder } from '@/utils/table'

const toast = useToast()

interface DemoTaskRow {
  id: number
  code: string
  task: string
  assignee: string | null
  priority: 'Urgent' | 'High' | 'Medium' | 'Low'
  budget: number | null
  dueDate: string | null
  status: 'Selesai' | 'Dalam Proses' | 'Review'
  variant: ColorVariant
}

const dataTableColumns: TableColumn<DemoTaskRow>[] = [
  { key: 'code', label: 'Kode', sortable: true, sortType: 'text', hideable: false, width: '105px' },
  { key: 'task', label: 'Nama Tugas', sortable: true, sortType: 'text' },
  { key: 'assignee', label: 'Penanggung Jawab', sortable: true, sortType: 'text' },
  {
    key: 'priority',
    label: 'Prioritas',
    sortable: true,
    sortType: 'status',
    statusOrder: { Urgent: 0, High: 1, Medium: 2, Low: 3 },
  },
  {
    key: 'budget',
    label: 'Estimasi Budget',
    sortable: true,
    sortType: 'number',
    align: 'right',
    ascLabel: 'Budget terkecil',
    descLabel: 'Budget terbesar',
  },
  { key: 'status', label: 'Status', sortable: true, sortType: 'status', statusOrder: { 'Dalam Proses': 0, Review: 1, Selesai: 2 } },
]

const dataTableExtraSort: TableSortOption<DemoTaskRow>[] = [
  { key: 'dueDate', label: 'Tenggat', sortType: 'date', ascLabel: 'Tenggat terlama', descLabel: 'Tenggat terbaru' },
]

const dataTableFilters: TableFilterConfig<DemoTaskRow>[] = [
  {
    key: 'priority',
    label: 'Prioritas',
    type: 'select',
    options: [
      { label: 'Urgent', value: 'Urgent' },
      { label: 'High', value: 'High' },
      { label: 'Medium', value: 'Medium' },
      { label: 'Low', value: 'Low' },
    ],
  },
  {
    key: 'budget',
    label: 'Rentang Budget (Rp)',
    type: 'number-range',
    minPlaceholder: 'Min Rp',
    maxPlaceholder: 'Maks Rp',
  },
  {
    key: 'dueDate',
    label: 'Rentang Tenggat',
    type: 'date-range',
  },
]

const dataTableItems = ref<DemoTaskRow[]>([
  { id: 101, code: 'INV-2', task: 'Sprint 2: Audit Aksesibilitas', assignee: 'Arif Pratama', priority: 'High', budget: 900000, dueDate: '2026-10-15', status: 'Selesai', variant: 'success' },
  { id: 102, code: 'INV-10', task: 'Sprint 10: Sistem Toast Ringkas', assignee: 'Larasati Dewi', priority: 'High', budget: 12000000, dueDate: '2026-10-15', status: 'Selesai', variant: 'success' },
  { id: 103, code: 'INV-1', task: 'Sprint 1: Pemetaan Token Warna', assignee: 'Dimas Anggara', priority: 'Medium', budget: 0, dueDate: '2026-09-28', status: 'Selesai', variant: 'success' },
  { id: 104, code: 'INV-12', task: 'Sprint 12: Pengurutan Multi-Kolom', assignee: 'Arif Pratama', priority: 'Urgent', budget: 4200000, dueDate: '2026-11-04', status: 'Dalam Proses', variant: 'warning' },
  { id: 105, code: 'INV-3', task: 'Sprint 3: Integrasi Filter Rentang', assignee: 'Karina Putri', priority: 'Medium', budget: 1900000, dueDate: '2026-10-22', status: 'Dalam Proses', variant: 'warning' },
  { id: 106, code: 'INV-8', task: 'Sprint 8: Uji Kompatibilitas Bun', assignee: null, priority: 'Low', budget: null, dueDate: null, status: 'Review', variant: 'info' },
  { id: 107, code: 'INV-4', task: 'Sprint 4: Dokumentasi OpenAPI', assignee: 'Maya Kusuma', priority: 'Low', budget: 1100000, dueDate: '2026-11-02', status: 'Dalam Proses', variant: 'warning' },
  { id: 108, code: 'INV-9', task: 'Sprint 9: Optimasi Bundle CSS', assignee: 'Bima Prakoso', priority: 'Medium', budget: 2100000, dueDate: '2026-10-15', status: 'Selesai', variant: 'success' },
  { id: 109, code: 'INV-11', task: 'Sprint 11: Preferensi Kolom Tabel', assignee: 'Rina Kartika', priority: 'High', budget: 3500000, dueDate: '2026-11-12', status: 'Review', variant: 'info' },
  { id: 110, code: 'INV-5', task: 'Sprint 5: Ekspor CSV dan XLSX', assignee: 'Fajar Nugroho', priority: 'Urgent', budget: 0, dueDate: '2026-09-30', status: 'Selesai', variant: 'success' },
  { id: 111, code: 'INV-6', task: 'Sprint 6: Validasi Penerima Email', assignee: 'Nadia Putri', priority: 'High', budget: 2800000, dueDate: '2026-10-29', status: 'Selesai', variant: 'success' },
  { id: 112, code: 'INV-7', task: 'Sprint 7: Panel Tautan Editor', assignee: '', priority: 'Medium', budget: 1500000, dueDate: '2026-11-01', status: 'Review', variant: 'info' },
])

function handleBulkDelete(rows: any[]) {
  const idsToDelete = new Set(rows.map((r) => r.id))
  dataTableItems.value = dataTableItems.value.filter((item) => !idsToDelete.has(item.id))
  toast.success('Pilihan Berhasil Dihapus', `${rows.length} tugas telah dihapus dari tabel.`)
}

function handleDemoTableReorder(orderedIds: PropertyKey[]) {
  dataTableItems.value = applySubsetRowOrder(dataTableItems.value, orderedIds, (row) => row.id)
}
</script>

<template>
  <UiDataTable
    :columns="dataTableColumns"
    :items="dataTableItems"
    :extra-sort-options="dataTableExtraSort"
    :filters="dataTableFilters"
    preferences-key="components-demo"
    draggable-rows
    :page-size-options="[5, 10, 20]"
    :initial-page-size="5"
    selectable
    searchable
    export-title="Demo DataTable Tinkit"
    @reorder="handleDemoTableReorder"
    @bulk-delete="handleBulkDelete"
  >
    <template #cell-code="{ item }">
      <div>
        <span class="font-mono text-xs font-semibold text-[var(--text)]">{{ item.code }}</span>
        <p class="text-[11px] text-[var(--text-muted)]">{{ item.dueDate ?? 'Tanpa tenggat' }}</p>
      </div>
    </template>
    <template #cell-assignee="{ value }">
      <span v-if="value">{{ value }}</span>
      <span v-else class="text-xs italic text-[var(--text-faint)]">Belum ditentukan</span>
    </template>
    <template #cell-priority="{ value }">
      <UiBadge
        :variant="value === 'Urgent' ? 'error' : value === 'High' ? 'warning' : 'info'"
        soft
        size="sm"
      >
        {{ value }}
      </UiBadge>
    </template>
    <template #cell-budget="{ value }">
      <span v-if="typeof value === 'number'" class="font-mono font-bold text-base-content">
        {{ formatIDR(value) }}
      </span>
      <span v-else class="text-xs italic text-[var(--text-faint)]">Kosong</span>
    </template>
    <template #cell-status="{ item }">
      <UiBadge :variant="item.variant" soft dot size="sm">
        {{ item.status }}
      </UiBadge>
    </template>
  </UiDataTable>
</template>
