<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { formatIDR } from '@/data/products'
import { useOrderStore, type Order, type OrderStatus } from '@/stores/orders'
import UiBadge from '@/components/ui/UiBadge.vue'

const store = useOrderStore()
const period = ref(16)
const selectedDay = ref<number>()
const processingOnly = ref(false)
const statuses = {
  Processing: ['Diproses', 'warning'],
  Shipped: ['Dikirim', 'info'],
  Completed: ['Selesai', 'success'],
  Refunded: ['Refund', 'neutral'],
  Cancelled: ['Dibatalkan', 'error'],
} as const satisfies Record<OrderStatus, readonly [string, string]>

const dates = computed(() => Array.from({ length: period.value }, (_, i) =>
  '2026-10-' + (28 - period.value + i),
))
const orders = computed(() => store.orders.filter(order => dates.value.includes(order.date)))
const processing = computed(() => orders.value.filter(order => order.status === 'Processing'))
const visible = computed(() => (processingOnly.value ? processing.value : orders.value).slice(0, 5))
const paid = computed(() => orders.value.filter(order => order.payment === 'Paid'))
const sum = (rows: Order[]) => rows.reduce((total, order) => total + order.total - (order.refundAmount ?? 0), 0)
const total = computed(() => sum(paid.value))
const channels = computed(() => ['Website', 'Marketplace', 'Retail'].map((label, index) => {
  const count = orders.value.filter(order => order.channel === label).length
  return { label, count, share: count / (orders.value.length || 1) * 100,
    color: ['var(--accent)', 'rgb(var(--in))', 'rgb(var(--su))'][index] }
}))
const segments = computed(() => {
  let offset = 0
  return channels.value.map(channel => {
    const start = offset
    offset += channel.share
    return channel.color + ' ' + start + '% ' + offset + '%'
  }).join(', ')
})

const ceiling = computed(() => Math.max(4, Math.ceil(total.value / 4e6) * 4))
const points = computed(() => {
  let value = 0
  return dates.value.map((date, i) => {
    value += sum(paid.value.filter(order => order.date === date))
    return { date, value, x: i * 100 / (period.value - 1), y: 100 - value / 1e4 / ceiling.value }
  })
})
const line = computed(() => points.value.map(p => p.x + ',' + p.y).join(' '))
const point = computed(() => selectedDay.value == null ? null : points.value[selectedDay.value])
watch(period, () => { selectedDay.value = undefined })
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p class="mt-1 text-sm text-[var(--text-muted)]">Data contoh · {{ 28 - period }}–27 Oktober 2026</p>
      </div>
      <div class="flex rounded-btn border border-[var(--border)] bg-[var(--surface-1)] p-1" role="group" aria-label="Periode">
        <button v-for="n in [7, 14, 16]" :key="n" type="button" class="rounded-field px-3 py-1.5 text-xs font-medium"
          :class="period === n ? 'bg-primary text-primary-content' : 'text-[var(--text-muted)] hover:bg-[var(--surface-raised)]'"
          :aria-pressed="period === n" @click="period = n">{{ n === 16 ? 'Semua' : n + ' hari' }}</button>
      </div>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <section class="card card-bordered min-w-0 p-5">
        <h2 class="text-sm font-medium text-[var(--text-muted)]">Pembayaran diterima · kumulatif</h2>
        <div class="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <strong class="text-[1.8rem] font-semibold tracking-tight">{{ formatIDR(total) }}</strong>
          <span class="text-xs text-[var(--text-muted)]">{{ paid.length }} dari {{ orders.length }} pesanan dibayar</span>
        </div>
        <div class="relative mb-6 ml-12 mr-4 mt-7 h-44 focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 text-xs text-[var(--text-muted)]">
          <div v-for="i in [0, 1, 2, 3, 4]" :key="i" class="absolute w-full border-t border-dashed border-[var(--border)]"
            :style="{ top: i * 25 + '%' }">
            <span class="absolute right-full mr-3 -translate-y-1/2 whitespace-nowrap">{{ i === 4 ? 0 : (4 - i) * ceiling / 4 + ' jt' }}</span>
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute h-full w-full overflow-visible text-primary" aria-hidden="true">
            <defs>
              <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="currentColor" stop-opacity="0.22" />
                <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <polygon :points="'0,100 ' + line + ' 100,100'" fill="url(#income)" />
            <polyline :points="line" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" fill="none" />
          </svg>
          <div v-for="(p,i) in points" :key="p.date" class="absolute top-full mt-2 -translate-x-1/2 whitespace-nowrap"
            :class="{ hidden: i !== period - 1 && (i % (period === 7 ? 2 : 3) !== 0 || i === period - 2) }"
            :style="{ left: p.x + '%' }">{{ p.date.slice(-2) }}</div>
          <input @input="selectedDay = ($event.target as HTMLInputElement).valueAsNumber" type="range" min="0" :max="period - 1" :value="selectedDay ?? period - 1"
            aria-label="Pembayaran kumulatif per tanggal" :aria-valuetext="point ? point.date + ' ' + formatIDR(point.value) : formatIDR(total)"
            class="absolute inset-0 h-full w-full cursor-crosshair opacity-0"
            @pointermove="selectedDay = Math.round($event.offsetX / ($event.currentTarget as HTMLInputElement).clientWidth * (period - 1))"
            @pointerleave="selectedDay = undefined" @focus="selectedDay ??= period - 1" @blur="selectedDay = undefined" />
          <div v-if="point" class="pointer-events-none absolute inset-y-0 border-l border-primary/50" :style="{ left: point.x + '%' }">
            <span class="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-base-100 bg-primary" :style="{ top: point.y + '%' }" />
            <span class="absolute top-0 whitespace-nowrap rounded-btn bg-primary px-2 py-1.5 text-primary-content"
              :class="point.x > 50 ? 'right-2' : 'left-2'">{{ point.date.slice(-2) }} Okt · {{ formatIDR(point.value) }}</span>
          </div>
        </div>
      </section>

      <section class="card card-bordered p-5">
        <h2 class="text-base font-semibold">Pesanan per kanal</h2>
        <div class="flex flex-1 flex-col items-center justify-evenly gap-4 pt-4 sm:flex-row xl:flex-col">
          <div class="grid h-36 w-36 shrink-0 place-items-center rounded-full"
            :style="{ background: orders.length ? 'conic-gradient(' + segments + ')' : 'var(--border)' }">
            <div class="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[var(--surface-card)]">
              <strong class="text-3xl font-semibold">{{ orders.length }}</strong>
              <span class="text-xs text-[var(--text-muted)]">Pesanan</span>
            </div>
          </div>
          <dl class="w-full space-y-2 text-sm sm:max-w-xs xl:max-w-none">
            <div v-for="item in channels" :key="item.label" class="flex items-center gap-2">
              <dt class="flex flex-1 items-center gap-2">
                <span class="h-2.5 w-2.5 rounded-sm" :style="{ background: item.color }" />{{ item.label }}
              </dt>
              <dd class="font-medium">{{ item.count }}</dd>
              <dd class="w-12 text-right text-[var(--text-muted)]">{{ item.share.toFixed(0) }}%</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>

    <section class="card card-bordered overflow-hidden">
      <div class="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
        <h2 class="mr-auto text-base font-semibold">Pesanan terbaru</h2>
        <button type="button" class="btn btn-sm" :class="{ 'btn-active': processingOnly }"
          :aria-pressed="processingOnly" @click="processingOnly = !processingOnly">Diproses ({{ processing.length }})</button>
        <RouterLink to="/orders" class="btn btn-primary btn-sm">Semua pesanan</RouterLink>
      </div>
      <div class="overflow-x-auto">
        <table class="table table-hover whitespace-nowrap">
          <thead>
            <tr><th>Invoice</th><th>Pelanggan</th><th>Tanggal</th><th>Kanal</th><th>Pembayaran</th><th>Status</th><th class="text-right">Total</th></tr>
          </thead>
          <tbody>
            <tr v-for="order in visible" :key="order.id">
              <td><RouterLink :to="{ path: '/orders', query: { invoice: order.id } }" class="font-semibold hover:underline">{{ order.id }}</RouterLink></td>
              <td>{{ order.customer }}</td>
              <td>{{ order.date.slice(-2) }} Okt</td>
              <td>{{ order.channel }}</td>
              <td>{{ { Paid: 'Lunas', Pending: 'Menunggu', Refunded: 'Dikembalikan' }[order.payment] }}</td>
              <td><UiBadge :variant="statuses[order.status][1]" soft size="sm">{{ statuses[order.status][0] }}</UiBadge></td>
              <td class="text-right font-medium">{{ formatIDR(order.total) }}</td>
            </tr>
            <tr v-if="!visible.length"><td colspan="7">{{ processingOnly ? 'Tidak ada pesanan yang sedang diproses. Nonaktifkan filter untuk melihat semua.' : 'Tidak ada pesanan pada periode ini.' }}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
