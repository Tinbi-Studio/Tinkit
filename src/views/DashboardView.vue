<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { CalendarDays, FileText } from 'lucide-vue-next'
import { formatIDR } from '@/data/products'
import { useOrderStore, channelLabels, paymentLabels, paidRevenueFor, type OrderStatus, type Channel } from '@/stores/orders'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiModal from '@/components/ui/UiModal.vue'
import PaymentChart from '@/components/dashboard/PaymentChart.vue'
import RevenueFigure from '@/components/dashboard/RevenueFigure.vue'

const store = useOrderStore()
const period = ref(16)
const processingOnly = ref(false)
const reportOpen = ref(false)
const statuses = {
  Processing: ['Diproses', 'warning'],
  Shipped: ['Dikirim', 'info'],
  Completed: ['Selesai', 'success'],
  Refunded: ['Dikembalikan', 'neutral'],
  Cancelled: ['Dibatalkan', 'error'],
} as const satisfies Record<OrderStatus, readonly [string, string]>
const channelColors: Record<Channel, string> = {
  Website: 'rgb(var(--p))',
  Marketplace: 'rgb(var(--su))',
  Retail: 'rgb(var(--wa))',
}

// The sample covers 12–27 October. Prorate its sales goal with the selected window.
const target = computed(() => period.value * 4_500_000)
const range = computed(() => (28 - period.value) + '–27 Oktober 2026')
const dates = computed(() => Array.from({ length: period.value }, (_, i) =>
  '2026-10-' + (28 - period.value + i),
))
const orders = computed(() => store.orders.filter(order => dates.value.includes(order.date)))
const processing = computed(() => orders.value.filter(order => order.status === 'Processing'))
const visible = computed(() => (processingOnly.value ? processing.value : orders.value).slice(0, 5))
const paid = computed(() => orders.value.filter(order => order.payment === 'Paid'))
const total = computed(() => paidRevenueFor(orders.value))
const progress = computed(() => total.value / target.value)
const percentage = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 })
const daily = computed(() => dates.value.map(date => ({
  day: date.slice(-2),
  amount: paidRevenueFor(orders.value.filter(order => order.date === date)),
})))

const channels = computed(() => (Object.keys(channelLabels) as Channel[]).map(key => {
  const rows = orders.value.filter(order => order.channel === key)
  const payments = rows.filter(order => order.payment === 'Paid')
  return {
    label: channelLabels[key], color: channelColors[key],
    count: rows.length, paid: payments.length, amount: paidRevenueFor(rows),
    share: rows.length / (orders.value.length || 1),
  }
}))
const segments = computed(() => {
  let offset = 0
  return channels.value.filter(item => item.count).map(channel => {
    const start = offset
    offset += channel.share * 100
    return channel.color + ' ' + start + '% ' + offset + '%'
  }).join(', ')
})
</script>

<template>
  <div class="sales space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Ringkasan penjualan</h1>
        <p class="mt-1.5 flex items-center gap-2 text-theme-muted">
          <CalendarDays :size="15" aria-hidden="true" /> {{ range }} · Data contoh
        </p>
      </div>
      <div class="flex rounded-btn border border-theme-border bg-surface-1 p-1" role="group" aria-label="Periode">
        <button v-for="n in [7, 14, 16]" :key="n" type="button"
          class="filter-option rounded-field px-3.5 py-2 text-sm font-medium"
          :class="period === n ? 'bg-primary text-primary-content' : 'text-theme-muted hover:bg-surface-raised'"
          :aria-pressed="period === n" @click="period = n">{{ n === 16 ? 'Semua' : n + ' hari' }}</button>
      </div>
    </div>

    <div class="sales-grid grid gap-4">
      <section class="card card-bordered summary justify-between gap-5 p-5 sm:p-6">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="metric-label">Pembayaran diterima</h2>
            <button type="button" class="btn btn-sm btn-ghost -mr-2 px-2 text-primary-ink"
              aria-haspopup="dialog" @click="reportOpen = true">
              <FileText :size="15" aria-hidden="true" /> Laporan
            </button>
          </div>
          <RevenueFigure :amount="total" />
        </div>
        <div>
          <div class="mb-2 flex flex-wrap items-center justify-between gap-1">
            <span class="text-theme-muted">Target {{ formatIDR(target) }}</span>
            <span class="metric-detail">{{ percentage.format(progress) }}</span>
          </div>
          <div role="progressbar" aria-label="Pencapaian target" :aria-valuenow="Math.min(100, progress * 100)"
            :aria-valuetext="percentage.format(progress)" class="h-2 overflow-hidden rounded-full bg-primary/15">
            <div class="h-full origin-left rounded-full bg-primary transition-transform duration-300"
              :style="{ transform: 'scaleX(' + Math.min(1, progress) + ')' }" />
          </div>
        </div>
        <dl class="flex flex-wrap justify-between gap-3 border-t border-theme-border-strong pt-4">
          <div>
            <dt class="text-theme-muted">Pesanan lunas</dt>
            <dd class="metric-value mt-1">{{ paid.length }}<span class="ml-1 text-sm text-theme-muted">/ {{ orders.length }}</span></dd>
          </div>
          <div>
            <dt class="text-theme-muted">Rata-rata per pesanan</dt>
            <dd class="metric-value mt-1">{{ paid.length ? formatIDR(total / paid.length) : '–' }}</dd>
          </div>
        </dl>
      </section>

      <PaymentChart :daily="daily" />

      <section class="card card-bordered p-5 sm:p-6">
        <h2>Pesanan per kanal</h2>
        <div class="channels mt-5 flex flex-1 flex-col items-center justify-evenly gap-6">
          <div class="grid size-44 shrink-0 place-items-center rounded-full"
            :style="{ background: segments ? 'conic-gradient(' + segments + ')' : 'var(--border)' }">
            <div class="flex size-32 flex-col items-center justify-center rounded-full bg-[var(--surface-card)]">
              <strong class="metric-value">{{ orders.length }}</strong>
              <span class="text-xs text-theme-muted">Pesanan</span>
            </div>
          </div>
          <dl class="w-full space-y-3">
            <div v-for="item in channels" :key="item.label" class="flex items-center gap-2">
              <dt class="flex flex-1 items-center gap-2">
                <span class="size-2.5 rounded-sm" :style="{ background: item.color }" />{{ item.label }}
              </dt>
              <dd class="font-medium">{{ item.count }}</dd>
              <dd class="metric-detail w-16 text-right text-theme-muted">{{ percentage.format(item.share) }}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section class="orders card card-bordered min-w-0 self-start overflow-hidden">
        <div class="flex flex-wrap items-center gap-2 px-4 py-4 sm:px-5">
          <h2 class="mr-auto max-sm:w-full">Pesanan terbaru</h2>
          <button type="button" class="btn btn-sm" :class="{ 'btn-active': processingOnly }"
            :aria-pressed="processingOnly" @click="processingOnly = !processingOnly">Diproses ({{ processing.length }})</button>
          <RouterLink to="/orders" class="btn btn-ghost btn-sm text-primary-ink max-sm:ml-auto">Semua pesanan</RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-hover whitespace-nowrap">
            <thead class="max-sm:sr-only">
              <tr><th>Faktur</th><th>Pelanggan</th><th>Status</th><th class="text-right">Total</th></tr>
            </thead>
            <tbody>
              <tr v-for="order in visible" :key="order.id" class="order-row">
                <td>
                  <RouterLink :to="{ path: '/orders', query: { invoice: order.id } }" class="metric-detail text-primary-ink hover:underline">{{ order.id }}</RouterLink>
                  <span class="block text-xs text-theme-muted">{{ order.date.slice(-2) }} Okt · {{ channelLabels[order.channel] }}</span>
                </td>
                <td>
                  <span class="font-medium">{{ order.customer }}</span>
                  <span class="email block max-w-[180px] truncate text-xs text-theme-muted" :title="order.email">{{ order.email }}</span>
                </td>
                <td><UiBadge :variant="statuses[order.status][1]" soft size="sm">{{ statuses[order.status][0] }}</UiBadge></td>
                <td class="text-right">
                  <span class="font-mono text-[13px] font-medium">{{ formatIDR(order.total) }}</span>
                  <span class="block text-xs text-theme-muted">{{ paymentLabels[order.payment] }}</span>
                </td>
              </tr>
              <tr v-if="!visible.length"><td colspan="4" class="whitespace-normal">{{ processingOnly ? 'Tidak ada pesanan yang sedang diproses. Nonaktifkan filter untuk melihat semua.' : 'Tidak ada pesanan pada periode ini.' }}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <UiModal v-model="reportOpen" title="Laporan pembayaran" :subtitle="range + ' · Data contoh'">
      <table class="table report">
        <thead><tr><th>Kanal</th><th class="text-right">Lunas</th><th class="text-right">Diterima</th></tr></thead>
        <tbody>
          <tr v-for="item in channels" :key="item.label">
            <td>{{ item.label }}</td><td class="text-right">{{ item.paid }}</td><td class="text-right">{{ formatIDR(item.amount) }}</td>
          </tr>
          <tr class="font-semibold"><td>Total</td><td class="text-right">{{ paid.length }}</td><td class="text-right">{{ formatIDR(total) }}</td></tr>
        </tbody>
      </table>
      <p class="mt-4 text-theme-muted">Jumlah yang diterima sudah dikurangi pengembalian dana. Target harian {{ formatIDR(target / period) }}.</p>
    </UiModal>
  </div>
</template>

<style scoped>
.summary {
  background-color: var(--surface-card-elevated);
  border-color: var(--ring);
  box-shadow: var(--highlight-top);
}
html:not(.dark) .summary {
  background-image: linear-gradient(165deg, var(--accent-soft), transparent 65%);
}
.sales, .orders { container-type: inline-size; }
.sales-grid { grid-template-columns: minmax(0, 1fr); }
@container (min-width: 550px) and (width < 860px) {
  .channels { flex-direction: row; justify-content: space-evenly; }
  .channels dl { max-width: 20rem; }
}
@container (min-width: 860px) {
  .sales-grid { grid-template-columns: minmax(360px, 35fr) minmax(0, 65fr); }
}
@container (max-width: 600px) {
  .orders .table :is(th, td) { padding-inline: 0.5rem; }
  .orders .email { max-width: 128px; }
}
@media (max-width: 639px) {
  .orders :is(table, tbody) { display: block; }
  .order-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    border-top: 1px solid var(--border);
  }
  .orders .order-row td { border: 0; padding: 0; min-width: 0; }
  .order-row td:nth-child(2) { grid-area: 1 / 1; }
  .order-row td:nth-child(3) { grid-area: 2 / 2; text-align: right; }
  .order-row td:nth-child(4) { grid-area: 1 / 2; }
  .order-row td:nth-child(2) .email { max-width: min(100%, 180px); }
  .report :is(th, td) { padding-inline: 0.25rem; font-size: 0.75rem; }
}
</style>
