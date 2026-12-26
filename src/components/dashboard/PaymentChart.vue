<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatIDR } from '@/data/products'

const props = defineProps<{ daily: { day: string; amount: number }[] }>()
const cumulative = ref(true)
const selected = ref<number>()
watch([() => props.daily, cumulative], () => { selected.value = undefined })

const values = computed(() => {
  let running = 0
  return props.daily.map(({ day, amount }) => {
    running += amount
    return { day, value: cumulative.value ? running : amount }
  })
})
const step = computed(() => {
  const peak = Math.max(...values.value.map(p => p.value))
  return [1, 2, 5, 10, 15, 20, 25, 50].find(n => n * 4e6 >= peak) ?? Math.ceil(peak / 4e6)
})
const points = computed(() => values.value.map(({ day, value }, i) => ({
  day, value,
  x: cumulative.value ? i * 100 / (values.value.length - 1) : (i + 0.5) * 100 / values.value.length,
  y: 100 * (1 - value / (step.value * 4_000_000)),
})))
const line = computed(() => points.value.map(p => p.x + ',' + p.y).join(' '))
const active = computed(() => selected.value == null ? null : points.value[selected.value])
const current = computed(() => active.value ?? points.value[points.value.length - 1])

function inspect(event: PointerEvent) {
  const el = event.currentTarget as HTMLInputElement
  const x = Math.max(0, Math.min(1, event.offsetX / el.clientWidth))
  const count = points.value.length
  selected.value = cumulative.value ? Math.round(x * (count - 1)) : Math.min(count - 1, Math.floor(x * count))
}
</script>

<template>
  <section class="card card-bordered min-w-0 gap-6 p-5 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2>Tren pembayaran</h2>
      <div role="group" aria-label="Tampilan grafik" class="flex rounded-btn bg-surface-bg p-1">
        <button v-for="mode in [true, false]" :key="String(mode)" type="button"
          class="filter-option rounded-field px-3 py-1.5 text-xs font-medium"
          :class="cumulative === mode ? 'bg-[var(--surface-card-elevated)] text-primary-ink shadow-xs' : 'text-theme-muted hover:bg-surface-raised'"
          :aria-pressed="cumulative === mode" @click="cumulative = mode">{{ mode ? 'Kumulatif' : 'Harian' }}</button>
      </div>
    </div>
    <div class="relative mb-6 ml-10 mr-2 min-h-40 flex-1 text-xs text-theme-muted focus-within:outline focus-within:outline-2 focus-within:outline-offset-4">
      <div v-for="i in [0, 1, 2, 3, 4]" :key="i" class="absolute w-full border-t border-dashed border-theme-border-strong"
        :style="{ top: i * 25 + '%' }">
        <span class="absolute right-full mr-2 -translate-y-1/2 whitespace-nowrap">{{ i === 4 ? 0 : (4 - i) * step + ' jt' }}</span>
      </div>
      <svg v-if="cumulative" viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute h-full w-full overflow-visible text-primary" aria-hidden="true">
        <defs>
          <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.28" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        <polygon :points="'0,100 ' + line + ' 100,100'" fill="url(#income)" />
        <polyline :points="line" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" fill="none" />
      </svg>
      <div v-else class="absolute inset-0 flex" aria-hidden="true">
        <div v-for="p in points" :key="p.day" class="flex flex-1 justify-center">
          <span class="bar h-full w-3/5 max-w-10 origin-bottom rounded-t bg-primary"
            :class="{ 'opacity-45': active && active !== p }" :style="{ transform: 'scaleY(' + (1 - p.y / 100) + ')' }" />
        </div>
      </div>
      <template v-for="(p, i) in points" :key="p.day">
        <span v-if="i === points.length - 1 || (i % (points.length === 7 ? 2 : 3) === 0 && i < points.length - 2)"
          class="absolute top-full mt-2.5 -translate-x-1/2 whitespace-nowrap" :style="{ left: p.x + '%' }">{{ p.day }}</span>
        <span v-if="cumulative && (active === p || i === points.length - 1)"
          class="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-base-100 bg-primary"
          :style="{ top: p.y + '%', left: p.x + '%' }" />
      </template>
      <input type="range" min="0" :max="points.length - 1" :value="selected ?? points.length - 1"
        :aria-label="cumulative ? 'Pembayaran kumulatif per tanggal' : 'Pembayaran per hari'"
        :aria-valuetext="current.day + ' Oktober, ' + formatIDR(current.value)"
        class="absolute inset-0 h-full w-full cursor-crosshair opacity-0"
        @input="selected = ($event.target as HTMLInputElement).valueAsNumber"
        @pointermove="inspect" @pointerleave="selected = undefined"
        @focus="selected ??= points.length - 1" @blur="selected = undefined" @keydown.esc="selected = undefined" />
      <Transition name="chart">
        <div v-if="active" class="pointer-events-none absolute inset-0" aria-hidden="true">
          <div class="absolute inset-y-0 border-l border-primary/50" :style="{ left: active.x + '%' }" />
          <div class="absolute top-0 whitespace-nowrap rounded-field border border-theme-border-strong bg-[var(--surface-overlay)] px-3 py-2 text-theme-text shadow-sm"
            :style="{ left: 'clamp(0px, calc(' + active.x + '% - 4.5rem), 100% - 9rem)' }">
            {{ active.day }} Oktober
            <div class="metric-detail">{{ formatIDR(active.value) }}</div>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .bar {
    animation: rise 380ms cubic-bezier(0.22, 1, 0.36, 1);
    transition: opacity 140ms ease, transform 300ms ease;
  }
  @keyframes rise { from { transform: scaleY(0); } }
  .chart-enter-active, .chart-leave-active { transition: opacity 140ms, transform 140ms; }
  .chart-enter-from, .chart-leave-to { opacity: 0; transform: translateY(4px); }
}
</style>
