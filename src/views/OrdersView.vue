<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useToast } from '@/stores/toast'
import {
  Wallet,
  Truck,
  Undo2,
  Eye,
  Send,
  XCircle,
  Printer,
  ReceiptText,
  PackageCheck,
  MapPin,
  CreditCard,
  Boxes,
  CircleDollarSign,
  Building2,
} from 'lucide-vue-next'
import { formatIDR } from '@/data/products'
import UiCard from '@/components/ui/UiCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiAvatar from '@/components/ui/UiAvatar.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiDatePicker from '@/components/ui/UiDatePicker.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiTimeline, { type TimelineItem } from '@/components/ui/UiTimeline.vue'
import UiProgress from '@/components/ui/UiProgress.vue'
import UiTable from '@/components/ui/UiTable.vue'
import UiDropdown, { type DropdownItem } from '@/components/ui/UiDropdown.vue'
import UiDataTable from '@/components/ui/UiDataTable.vue'
import UiInputCurrency from '@/components/ui/UiInputCurrency.vue'
import UiRadioCard, { type RadioCardOption } from '@/components/ui/UiRadioCard.vue'
import UiRichEditor from '@/components/ui/UiRichEditor.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'
import type { TableColumn, TableFilterConfig, TableSortOption } from '@/types/table'

import { exportToPDF } from '@/utils/exportData'
import { applySubsetRowOrder } from '@/utils/table'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  useOrderStore, channelLabels, paymentLabels, paidRevenueFor,
  type Order, type OrderLine, type OrderStatus, type PaymentStatus,
} from '@/stores/orders'

const toast = useToast()
const { orders } = storeToRefs(useOrderStore())
const route = useRoute()
const router = useRouter()
const activeStatus = ref<'ALL' | OrderStatus>('ALL')
const channelFilter = ref('ALL')
const dateFrom = ref('2026-10-01')
const dateTo = ref('2026-10-31')

const statusTabs: Array<{ id: 'ALL' | OrderStatus; label: string }> = [
  { id: 'ALL', label: 'Semua' },
  { id: 'Processing', label: 'Diproses' },
  { id: 'Shipped', label: 'Dikirim' },
  { id: 'Completed', label: 'Selesai' },
  { id: 'Refunded', label: 'Dikembalikan' },
  { id: 'Cancelled', label: 'Dibatalkan' },
]

function statusCount(status: 'ALL' | OrderStatus): number {
  return status === 'ALL'
    ? orders.value.length
    : orders.value.filter((order) => order.status === status).length
}

const channelOptions = [
  { label: 'Semua Kanal', value: 'ALL' },
  ...Object.entries(channelLabels).map(([value, label]) => ({ label, value })),
]

const dateError = computed(() => Boolean(dateFrom.value && dateTo.value && dateFrom.value > dateTo.value))

const filteredOrders = computed(() => {
  if (dateError.value) return []
  return orders.value.filter((order) => {
    const matchStatus = activeStatus.value === 'ALL' || order.status === activeStatus.value
    const matchChannel = channelFilter.value === 'ALL' || order.channel === channelFilter.value
    const matchFrom = !dateFrom.value || order.date >= dateFrom.value
    const matchTo = !dateTo.value || order.date <= dateTo.value
    return matchStatus && matchChannel && matchFrom && matchTo
  })
})

const paidRevenue = computed(() => paidRevenueFor(orders.value))
const processingCount = computed(() => orders.value.filter((order) => order.status === 'Processing').length)
const shippedCount = computed(() => orders.value.filter((order) => order.status === 'Shipped').length)
const refundedTotal = computed(() =>
  orders.value
    .reduce((total, order) => total + (order.refundAmount ?? 0), 0),
)

function resetDateRange() {
  dateFrom.value = '2026-10-01'
  dateTo.value = '2026-10-31'
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(value),
  )
}

type BadgeVariant = 'primary' | 'secondary' | 'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'error'

const statusVariant: Record<OrderStatus, BadgeVariant> = {
  Processing: 'warning',
  Shipped: 'info',
  Completed: 'success',
  Refunded: 'error',
  Cancelled: 'neutral',
}
const paymentVariant: Record<PaymentStatus, BadgeVariant> = {
  Paid: 'success',
  Pending: 'warning',
  Refunded: 'error',
}

function statusBadge(status: string): BadgeVariant {
  return statusVariant[status as OrderStatus] ?? 'neutral'
}

function paymentBadge(payment: string): BadgeVariant {
  return paymentVariant[payment as PaymentStatus] ?? 'neutral'
}

function statusLabel(status: string): string {
  return statusTabs.find((tab) => tab.id === status)?.label ?? status
}

const columns: TableColumn<Order>[] = [
  { key: 'id', label: 'Faktur', sortable: true, sortType: 'text', hideable: false },
  { key: 'customer', label: 'Pelanggan', sortable: true, sortType: 'text' },
  {
    key: 'channel',
    label: 'Kanal',
    sortable: true,
    sortType: 'text',
    sortValue: (row) => channelLabels[row.channel],
    exportValue: (row) => channelLabels[row.channel],
  },
  {
    key: 'total',
    label: 'Total',
    sortable: true,
    sortType: 'number',
    align: 'right',
    ascLabel: 'Total terkecil',
    descLabel: 'Total terbesar',
  },
  {
    key: 'fulfillment',
    label: 'Pengiriman',
    sortable: true,
    sortType: 'number',
    width: '136px',
    ascLabel: 'Progres terendah',
    descLabel: 'Progres tertinggi',
    exportValue: (row) => `${row.fulfillment}%`,
  },
  {
    key: 'payment',
    label: 'Pembayaran',
    sortable: true,
    sortType: 'status',
    statusOrder: { Paid: 0, Pending: 1, Refunded: 2 },
    exportValue: (row) => paymentLabels[row.payment],
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    sortType: 'status',
    statusOrder: { Processing: 0, Shipped: 1, Completed: 2, Refunded: 3, Cancelled: 4 },
    exportValue: (row) => statusLabel(row.status),
  },
  { key: 'actions', label: 'Aksi', align: 'right', width: '92px', pinned: 'right', exportable: false },
]

const extraSortOptions: TableSortOption<Order>[] = [
  {
    key: 'date',
    label: 'Tanggal',
    sortType: 'date',
    ascLabel: 'Tanggal terlama',
    descLabel: 'Tanggal terbaru',
  },
]

const tableFilters: TableFilterConfig<Order>[] = [
  {
    key: 'total',
    label: 'Rentang Total (Rp)',
    type: 'number-range',
    minPlaceholder: 'Min Rp',
    maxPlaceholder: 'Maks Rp',
  },
]

function rowActions(order: Order): DropdownItem[] {
  return [
    { label: 'Lihat faktur', value: 'view', icon: Eye },
    { label: 'Kirim pesanan', value: 'ship', icon: Send, disabled: order.status !== 'Processing' || order.payment !== 'Paid' },
    { divider: true },
    { label: 'Kembalikan dana', value: 'refund', icon: Undo2, disabled: order.payment !== 'Paid' },
    { label: 'Batalkan', value: 'cancel', icon: XCircle, danger: true, disabled: order.status === 'Completed' || order.status === 'Cancelled' },
  ]
}

const showDetail = ref(false)
const selectedOrder = ref<Order | null>(null)

function openDetail(order: Order) {
  selectedOrder.value = order
  showDetail.value = true
}

watch(() => route.query.invoice, id => {
  const invoice = orders.value.find(order => order.id === id)
  if (invoice) openDetail(invoice)
}, { immediate: true })
watch(showDetail, open => {
  if (!open && route.query.invoice) router.replace({ query: { ...route.query, invoice: undefined } })
})

const detailTimeline = computed<TimelineItem[]>(() => {
  const order = selectedOrder.value
  if (!order) return []
  if (order.status === 'Cancelled' || order.status === 'Refunded') {
    return [{
      id: 'closed',
      title: order.status === 'Cancelled' ? 'Pesanan dibatalkan' : 'Pengembalian dana diproses',
      description: order.tracking,
      variant: 'neutral',
      time: formatDate(order.date),
    }]
  }
  return [
    {
      id: 'paid',
      title: order.payment === 'Paid' ? 'Pembayaran diterima' : 'Menunggu pembayaran',
      description: `${order.payment === 'Paid' ? 'Dana masuk' : 'Instruksi pembayaran dikirim'} melalui ${channelLabels[order.channel]}`,
      time: formatDate(order.date) + ', 09:12',
      variant: order.payment === 'Paid' ? 'success' : 'warning',
      badge: paymentLabels[order.payment],
      icon: CircleDollarSign,
    },
    {
      id: 'packing',
      title: 'Pesanan diproses gudang',
      description: order.tracking,
      time: formatDate(order.date) + ', 11:40',
      variant: 'primary',
      badge: `${order.items} barang`,
      icon: Boxes,
    },
    {
      id: 'shipped',
      title: order.status === 'Processing' ? 'Menunggu penjemputan kurir' : 'Paket dikirim',
      description: order.fulfillment > 40 ? order.tracking : 'Kurir belum ditugaskan',
      time: order.status === 'Processing' ? '—' : formatDate(order.date) + ', 15:20',
      variant: order.status === 'Processing' ? 'neutral' : 'info',
      badge: order.status === 'Processing' ? 'Menunggu' : 'Dikirim',
      icon: Truck,
    },
    {
      id: 'done',
      title: order.status === 'Completed' ? 'Pesanan diterima' : 'Menunggu konfirmasi penerima',
      description: order.status === 'Completed' ? 'Pelanggan mengonfirmasi paket diterima dengan baik.' : 'Konfirmasi otomatis setelah 7 hari.',
      time: order.status === 'Completed' ? formatDate(order.date) + ', 18:02' : '—',
      variant: order.status === 'Completed' ? 'success' : 'neutral',
      badge: order.status === 'Completed' ? 'Selesai' : 'Menunggu',
      icon: PackageCheck,
    },
  ]
})

const lineColumns: TableColumn<OrderLine>[] = [
  { key: 'name', label: 'Produk' },
  { key: 'qty', label: 'Jumlah', align: 'right', width: '70px' },
  { key: 'price', label: 'Harga', align: 'right' },
  { key: 'subtotal', label: 'Subtotal', align: 'right' },
]

const lineItems = computed(() => {
  const order = selectedOrder.value
  if (!order) return []
  return order.lines.map((line) => ({
    ...line,
    subtotal: line.price * line.qty,
  }))
})

const orderSubtotal = computed(() => lineItems.value.reduce((total, line) => total + line.subtotal, 0))

function shipOrder(order: Order) {
  order.status = 'Shipped'
  order.fulfillment = Math.max(order.fulfillment, 80)
  order.tracking = 'Resi dibuat · menunggu penjemputan kurir'
  toast.success('Pesanan Dikirim', `Faktur ${order.id} telah diserahkan ke kurir.`)
}

function shipSelected() {
  if (!selectedOrder.value) return
  shipOrder(selectedOrder.value)
  showDetail.value = false
}

function cancelOrder(order: Order) {
  if (!window.confirm('Batalkan pesanan ' + order.id + '?')) return
  order.status = 'Cancelled'
  order.fulfillment = 0
  order.tracking = 'Pesanan dibatalkan'
  toast.warning('Pesanan Dibatalkan', `Faktur ${order.id} dibatalkan dan stok dikembalikan.`)
}

function printInvoice() {
  const order = selectedOrder.value
  if (!order) return
  const opened = exportToPDF(lineColumns, lineItems.value, {
    title: 'Faktur ' + order.id,
    subtitle: [order.customer, formatDate(order.date), order.payment, formatIDR(order.total)].join(' · '),
  })
  if (!opened) toast.error('Izinkan jendela baru untuk mencetak faktur.')
}

const showRefundModal = ref(false)
const refundOrder = ref<Order | null>(null)
const refundMethod = ref<string | number>('original')
const refundForm = ref({
  amount: 0 as number | null,
  reason: 'DAMAGED',
  restock: true,
  note: '<p>Barang diterima dalam kondisi rusak. Pengembalian dana penuh disetujui tim QC.</p>',
})

const reasonOptions = [
  { label: 'Barang rusak / cacat', value: 'DAMAGED', description: 'Kerusakan fisik atau malfungsi' },
  { label: 'Tidak sesuai deskripsi', value: 'MISMATCH', description: 'Produk berbeda dari katalog' },
  { label: 'Keterlambatan pengiriman', value: 'LATE', description: 'Melewati SLA pengiriman' },
  { label: 'Permintaan pelanggan', value: 'CUSTOMER', description: 'Alasan lain yang disetujui' },
]

const refundMethods: RadioCardOption[] = [
  {
    value: 'original',
    title: 'Metode Asal',
    subtitle: 'Kembali ke sumber pembayaran',
    icon: CreditCard,
    badge: 'Instan',
    badgeVariant: 'success',
    meta: '1-3 hari kerja',
  },
  {
    value: 'store-credit',
    title: 'Saldo Toko',
    subtitle: 'Kredit untuk pembelian berikutnya',
    icon: Wallet,
    badge: 'Bonus 5%',
    badgeVariant: 'primary',
    meta: 'Langsung',
    recommended: true,
  },
  {
    value: 'transfer',
    title: 'Transfer Bank',
    subtitle: 'Manual ke rekening pelanggan',
    icon: Building2,
    badge: 'Manual',
    badgeVariant: 'warning',
    meta: '2-5 hari kerja',
  },
]

function openRefund(order: Order) {
  refundOrder.value = order
  refundForm.value = {
    amount: order.total - (order.refundAmount ?? 0),
    reason: 'DAMAGED',
    restock: true,
    note: '<p>Barang diterima dalam kondisi rusak. Pengembalian dana penuh disetujui tim QC.</p>',
  }
  refundMethod.value = 'original'
  showRefundModal.value = true
}

function submitRefund() {
  const order = refundOrder.value
  if (!order) return
  if (!refundForm.value.amount || refundForm.value.amount <= 0 || refundForm.value.amount > order.total - (order.refundAmount ?? 0)) {
    toast.error('Nominal Tidak Valid', 'Masukkan nilai positif hingga total pesanan.')
    return
  }
  order.refundAmount = (order.refundAmount ?? 0) + refundForm.value.amount
  if (order.refundAmount === order.total) {
    order.status = 'Refunded'
    order.payment = 'Refunded'
  }
  order.tracking = `Pengembalian dana ${formatIDR(refundForm.value.amount)} diproses`
  showRefundModal.value = false
  toast.success('Pengembalian dana diproses', `${formatIDR(refundForm.value.amount)} untuk ${order.id} sedang diproses.`)
}

function handleBulkDelete(rows: Order[]) {
  if (!window.confirm('Hapus ' + rows.length + ' pesanan terpilih?')) return
  orders.value = orders.value.filter((order) => !rows.some((row) => row.id === order.id))
  toast.error('Pesanan Dihapus', `${rows.length} pesanan dihapus dari daftar.`)
}

function handleOrderReorder(orderedIds: PropertyKey[]) {
  orders.value = applySubsetRowOrder(orders.value, orderedIds, (order) => order.id)
}

</script>

<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="min-w-0 flex-1">
        <h1>Pesanan dan faktur</h1>
        <p class="mt-0.5 text-sm text-[var(--text-muted)]">
          Data contoh Oktober 2026. Perubahan berlaku selama halaman belum dimuat ulang.
        </p>
      </div>
      <div class="flex shrink-0 flex-wrap items-center gap-2">
        <UiButton size="sm" @click="channelFilter = 'ALL'; activeStatus = 'ALL'; resetDateRange()">Atur ulang filter</UiButton>
        <UiButton variant="primary" size="sm" :disabled="!orders.length" @click="openDetail(orders[0])">
          Faktur terbaru
        </UiButton>
      </div>
    </div>

    <dl class="card card-bordered grid grid-cols-1 gap-4 p-4 min-[380px]:grid-cols-2 sm:p-5 lg:grid-cols-4">
      <div v-for="(value, label) in { Terbayar: formatIDR(paidRevenue), Diproses: processingCount, Dikirim: shippedCount, Pengembalian: formatIDR(refundedTotal) }" :key="label" class="min-w-0">
        <dt class="metric-label">{{ label }}</dt>
        <dd class="metric-value mt-1 truncate">{{ value }}</dd>
      </div>
    </dl>

    <UiCard bordered compact>
      <div class="space-y-4">
        <div class="flex flex-wrap gap-2">
          <button
            v-for="tab in statusTabs"
            :key="tab.id"
            type="button"
            class="filter-option inline-flex items-center gap-1.5 rounded-btn border px-3 py-1.5 text-xs font-semibold"
            :class="
              activeStatus === tab.id
                ? 'border-primary bg-primary text-primary-content shadow-none'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
            "
            :aria-pressed="activeStatus === tab.id"
            @click="activeStatus = tab.id"
          >
            {{ tab.label }}
            <span class="ml-1 font-normal opacity-80">
              {{ statusCount(tab.id) }}
            </span>
          </button>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          <div class="sm:col-span-2 lg:col-span-1">
            <UiSelect v-model="channelFilter" :options="channelOptions" :clearable="false" label="Kanal Penjualan" />
          </div>
          <UiDatePicker v-model="dateFrom" label="Dari Tanggal" />
          <UiDatePicker v-model="dateTo" label="Sampai Tanggal" />
        </div>

        <UiAlert v-if="dateError" variant="error" title="Rentang tanggal tidak valid">
          <p>Tanggal awal melewati tanggal akhir. Perbaiki rentang atau reset filter.</p>
          <template #actions>
            <button class="btn btn-error btn-sm" @click="resetDateRange">Reset Rentang</button>
          </template>
        </UiAlert>
      </div>
    </UiCard>

    <!-- Orders Table -->
    <UiDataTable
      v-if="!dateError"
      class="orders-table"
      :columns="columns"
      :items="filteredOrders"
      :extra-sort-options="extraSortOptions"
      :filters="tableFilters"
      preferences-key="orders"
      draggable-rows
      :initial-page-size="5"
      :page-size-options="[5, 10, 25]"
      export-title="Laporan pesanan dan faktur Tinkit"
      export-filename="tinkit-pesanan"
      @reorder="handleOrderReorder"
      @bulk-delete="handleBulkDelete"
    >
      <template #cell-id="{ item }">
        <div>
          <button class="metric-detail whitespace-nowrap hover:underline" @click="openDetail(item)">{{ item.id }}</button>
          <p class="whitespace-nowrap text-xs text-[var(--text-muted)]">{{ formatDate(item.date) }}</p>
        </div>
      </template>

      <template #cell-customer="{ item }">
        <div class="flex items-center gap-2.5">
          <UiAvatar :name="item.customer" variant="primary" size="sm" />
          <div class="min-w-0">
            <p class="whitespace-nowrap text-sm font-semibold text-base-content">{{ item.customer }}</p>
            <p class="max-w-[140px] truncate text-xs text-theme-muted xl:max-w-[180px]" :title="item.email">{{ item.email }}</p>
          </div>
        </div>
      </template>

      <template #cell-channel="{ item }">
        <span class="whitespace-nowrap">{{ channelLabels[item.channel] }}</span>
      </template>
      <template #cell-total="{ value }">
        <span class="whitespace-nowrap font-mono text-[13px] font-medium">{{ formatIDR(Number(value)) }}</span>
      </template>

      <template #cell-fulfillment="{ item }">
        <div class="space-y-1">
          <UiProgress
            :value="item.fulfillment"
            :variant="item.fulfillment >= 100 ? 'success' : item.fulfillment >= 60 ? 'info' : 'warning'"
            size="xs"
          />
          <p class="max-w-[120px] truncate text-xs text-theme-muted" :title="item.tracking">{{ item.tracking }}</p>
        </div>
      </template>

      <template #cell-payment="{ item }">
        <span class="whitespace-nowrap">{{ paymentLabels[item.payment] }}</span>
      </template>

      <template #cell-status="{ value }">
        <UiBadge :variant="statusBadge(String(value))" soft size="sm">{{ statusTabs.find(tab => tab.id === value)?.label }}</UiBadge>
      </template>

      <template #cell-actions="{ item }">
        <UiDropdown
          align="right"
          variant="ghost"
          size="xs"
          label="Aksi"
          :items="rowActions(item)"
          @select="
            (action) => {
              if (action.value === 'view') openDetail(item)
              if (action.value === 'ship') shipOrder(item)
              if (action.value === 'refund') openRefund(item)
              if (action.value === 'cancel') cancelOrder(item)
            }
          "
        />
      </template>
    </UiDataTable>

    <UiEmptyState
      v-else
      title="Rentang Tanggal Tidak Valid"
      description="Tanggal awal tidak boleh melewati tanggal akhir. Reset rentang untuk menampilkan kembali pesanan."
      :icon="ReceiptText"
      variant="error"
    >
      <UiButton variant="error" soft size="sm" @click="resetDateRange">Reset Rentang Tanggal</UiButton>
    </UiEmptyState>

    <!-- Order Detail Modal -->
    <UiModal v-model="showDetail" :title="`Faktur ${selectedOrder?.id ?? ''}`" subtitle="Rincian pesanan, pengiriman, dan status pembayaran." max-width="xl">
      <div v-if="selectedOrder" class="space-y-5">
        <UiAlert
          v-if="selectedOrder.payment === 'Pending'"
          variant="warning"
          title="Pembayaran belum terkonfirmasi"
          dismissible
        >
          <p>
            Pesanan dibuat pada {{ formatDate(selectedOrder.date) }}. Batas pembayaran 24 jam sebelum otomatis dibatalkan.
          </p>
        </UiAlert>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="rounded-box border border-base-300 bg-base-200/35 p-3.5">
            <p class="text-[11px] font-semibold text-base-content/45">Status</p>
            <UiBadge :variant="statusBadge(selectedOrder.status)" soft dot class="mt-1.5">{{ statusTabs.find(tab => tab.id === selectedOrder?.status)?.label }}</UiBadge>
          </div>
          <div class="rounded-box border border-base-300 bg-base-200/35 p-3.5">
            <p class="text-[11px] font-semibold text-base-content/45">Pembayaran</p>
            <UiBadge :variant="paymentBadge(selectedOrder.payment)" soft class="mt-1.5">{{ paymentLabels[selectedOrder.payment] }}</UiBadge>
          </div>
          <div class="rounded-box border border-base-300 bg-base-200/35 p-3.5">
            <p class="text-[11px] font-semibold text-base-content/45">Total</p>
            <p class="mt-1 font-mono text-base font-extrabold text-base-content">{{ formatIDR(selectedOrder.total) }}</p>
          </div>
        </div>

        <UiProgress :value="selectedOrder.fulfillment" label="Progres pengiriman" show-value :variant="selectedOrder.fulfillment >= 100 ? 'success' : 'primary'" />

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="rounded-box border border-base-300 p-4">
            <div class="mb-2 flex items-center gap-2 text-xs font-bold text-base-content/50">
              <MapPin class="h-3.5 w-3.5 text-primary" />
              Alamat Pengiriman
            </div>
            <p class="text-sm font-semibold text-base-content">{{ selectedOrder.customer }}</p>
            <p class="mt-1 text-xs leading-relaxed text-base-content/65">
              {{ selectedOrder.address }}<br />
              {{ selectedOrder.city }}, Indonesia<br />
              {{ selectedOrder.email }}
            </p>
          </div>
          <div class="rounded-box border border-base-300 p-4">
            <div class="mb-2 flex items-center gap-2 text-xs font-bold text-base-content/50">
              <Truck class="h-3.5 w-3.5 text-info" />
              Informasi Kurir
            </div>
            <p class="text-sm font-semibold text-base-content">{{ selectedOrder.tracking }}</p>
            <p class="mt-1 text-xs text-base-content/65">
              Kanal: {{ channelLabels[selectedOrder.channel] }} · {{ selectedOrder.items }} barang
            </p>
          </div>
        </div>

        <div>
          <h5 class="card-title mb-2">Rincian pesanan</h5>
          <UiTable :columns="lineColumns" :items="lineItems" compact>
            <template #cell-name="{ item }">
              <span class="text-sm font-medium text-base-content">{{ item.name }}</span>
            </template>
            <template #cell-price="{ value }">
              <span class="font-mono text-xs">{{ formatIDR(Number(value)) }}</span>
            </template>
            <template #cell-subtotal="{ value }">
              <span class="font-mono text-xs font-bold">{{ formatIDR(Number(value)) }}</span>
            </template>
            <template #footer>
              <div class="space-y-1 text-xs">
                <div class="flex justify-between border-t border-base-300 pt-1 text-sm font-bold text-base-content">
                  <span>Total Tagihan</span>
                  <span class="font-mono">{{ formatIDR(orderSubtotal) }}</span>
                </div>
              </div>
            </template>
          </UiTable>
        </div>

        <div>
          <h5 class="card-title mb-3">Riwayat Status</h5>
          <UiTimeline :items="detailTimeline" />
        </div>
      </div>

      <template #footer="{ close }">
        <UiButton variant="ghost" size="sm" @click="close">Tutup</UiButton>
        <UiButton variant="info" soft size="sm" :icon="Printer" @click="printInvoice">Cetak Faktur</UiButton>
        <UiButton
          v-if="selectedOrder?.status === 'Processing' && selectedOrder.payment === 'Paid'"
          variant="primary"
          size="sm"
          :icon="Send"
          @click="shipSelected"
        >
          Kirim Pesanan
        </UiButton>
      </template>
    </UiModal>

    <!-- Refund Modal -->
    <UiModal v-model="showRefundModal" title="Pengembalian dana" subtitle="Tinjau nominal, alasan, dan metode pengembalian dana." max-width="xl">
      <div v-if="refundOrder" class="space-y-5">
        <UiAlert variant="warning" title="Konfirmasi Sebelum Memproses">
          <p>
            Pengembalian dana untuk <strong>{{ refundOrder.id }}</strong> ({{ refundOrder.customer }}) tidak dapat dibatalkan setelah diproses.
            Nilai transaksi asli {{ formatIDR(refundOrder.total) }}.
          </p>
        </UiAlert>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UiInputCurrency v-model="refundForm.amount" label="Nominal pengembalian" currency="IDR" :max="refundOrder.total - (refundOrder.refundAmount ?? 0)" />
          <UiSelect v-model="refundForm.reason" :options="reasonOptions" label="Alasan pengembalian" />
        </div>

        <div>
          <p class="label-text mb-2">Metode Pengembalian</p>
          <UiRadioCard v-model="refundMethod" :options="refundMethods" :columns="3" gap="sm" />
        </div>

        <UiCheckbox
          v-model="refundForm.restock"
          label="Kembalikan stok ke inventori"
          description="Aktifkan jika barang kembali dalam kondisi layak jual."
          variant="success"
        />

        <UiRichEditor v-model="refundForm.note" label="Catatan Internal QC" min-height="120px" />
      </div>

      <template #footer="{ close }">
        <UiButton variant="ghost" size="sm" @click="close">Batalkan</UiButton>
        <UiButton variant="error" size="sm" :icon="Undo2" @click="submitRefund">Kembalikan dana</UiButton>
      </template>
    </UiModal>
  </div>
</template>

<style scoped>
@media (max-width: 1410px) {
  .orders-table :deep(.table :is(th, td)) {
    padding-inline: 0.625rem;
  }
  .orders-table :deep(.table :is(th, td):first-child) {
    padding-left: 1rem;
  }
  .orders-table :deep(.table :is(th, td):last-child) {
    padding-right: 1rem;
  }
}
</style>
