<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import UiButton from './UiButton.vue'
import UiFloatingPanel from './UiFloatingPanel.vue'

export interface DateRange { start: string; end: string }
export type RangePreset = '7d' | '30d' | '90d' | 'month' | 'quarter' | 'year'
export interface UiDateRangePickerProps {
  modelValue: DateRange | null
  label?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  presets?: RangePreset[]
}

const props = withDefaults(defineProps<UiDateRangePickerProps>(), {
  placeholder: 'Pilih rentang tanggal',
  clearable: true,
  presets: () => ['7d', '30d', 'month'] as RangePreset[],
})
const emit = defineEmits<{ 'update:modelValue': [value: DateRange | null]; change: [value: DateRange | null] }>()
const id = useId()
const trigger = ref<HTMLButtonElement | null>(null)
const calendar = ref<HTMLElement>()
const open = ref(false)
const start = ref('')
const end = ref('')
const hovered = ref('')
const cursor = ref(iso(new Date()))
const currentDay = ref('')
const monthFormat = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const presetLabels = {
  '7d': '7 hari terakhir', '30d': '30 hari terakhir', '90d': '90 hari terakhir',
  month: 'Bulan ini', quarter: 'Kuartal ini', year: 'Tahun ini',
}

// Work in local calendar days so daylight saving and UTC offsets don't shift dates.
function iso(day: Date) {
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}
function date(value: string) {
  return new Date(value + 'T12:00:00')
}
function move(value: string, days: number) {
  const target = date(value)
  target.setDate(target.getDate() + days)
  return iso(target)
}
function format(value: string) {
  return dateFormat.format(date(value))
}
const display = computed(() => props.modelValue
  ? format(props.modelValue.start) + ' – ' + format(props.modelValue.end)
  : props.placeholder)
const month = computed(() => date(cursor.value))
const days = computed(() => {
  const year = month.value.getFullYear()
  const index = month.value.getMonth()
  const offset = new Date(year, index, 1).getDay()
  const count = new Date(year, index + 1, 0).getDate()
  return Array.from({ length: offset + count }, (_, i) =>
    i < offset ? '' : iso(new Date(year, index, i - offset + 1)))
})
const preview = computed(() => {
  if (!start.value) return ['', '']
  const to = end.value || hovered.value || start.value
  return [start.value, to].sort()
})

function focusDay() {
  nextTick(() => calendar.value?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true }))
}
function show() {
  if (open.value) return close()
  currentDay.value = iso(new Date())
  start.value = props.modelValue?.start ?? ''
  end.value = props.modelValue?.end ?? ''
  hovered.value = ''
  cursor.value = start.value || currentDay.value
  open.value = true
  focusDay()
}
function close() {
  open.value = false
  trigger.value?.focus({ preventScroll: true })
}
watch(() => props.disabled, disabled => { if (disabled) open.value = false })

function commit(value: DateRange | null) {
  emit('update:modelValue', value)
  emit('change', value)
  close()
}
function preset(key: RangePreset) {
  const today = date(currentDay.value)
  const m = today.getMonth()
  const from = key === 'year' ? 0 : key === 'quarter' ? m - m % 3 : m
  start.value = key.endsWith('d')
    ? move(currentDay.value, 1 - parseInt(key, 10))
    : iso(new Date(today.getFullYear(), from, 1))
  end.value = currentDay.value
  cursor.value = currentDay.value
  hovered.value = ''
}
function pick(value: string) {
  cursor.value = value
  hovered.value = ''
  if (!start.value || end.value) {
    start.value = value
    end.value = ''
  } else {
    const [first, last] = [start.value, value].sort()
    start.value = first
    end.value = last
  }
}
function changeMonth(delta: number) {
  const d = month.value
  const y = d.getFullYear()
  const m = d.getMonth() + delta
  const last = new Date(y, m + 1, 0).getDate()
  cursor.value = iso(new Date(y, m, Math.min(d.getDate(), last)))
  hovered.value = ''
}
function navigate(event: KeyboardEvent) {
  const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
  if (event.key in step) cursor.value = move(cursor.value, step[event.key])
  else if (event.key === 'PageUp' || event.key === 'PageDown') {
    changeMonth((event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1))
  } else return
  event.preventDefault()
  hovered.value = cursor.value
  focusDay()
}
function onTab(event: KeyboardEvent) {
  const buttons = calendar.value?.querySelectorAll<HTMLButtonElement>('button:enabled:not([tabindex="-1"])')
  if (!buttons?.length) return
  if (event.target === buttons[event.shiftKey ? 0 : buttons.length - 1]) {
    event.preventDefault()
    close()
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1.5">
    <label v-if="label" class="label-text" :for="id">{{ label }}</label>
    <div class="form-surface flex min-h-10 items-center gap-1 px-3" :class="{ 'form-surface-active': open, 'opacity-50': disabled }">
      <button :id="id" ref="trigger" type="button" class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-2 text-left text-sm disabled:cursor-not-allowed"
        aria-haspopup="dialog" :aria-expanded="open" :aria-label="label ? label + ', ' + display : display"
        :aria-controls="open ? id + '-calendar' : undefined" :disabled="disabled" @click="show">
        <CalendarDays class="size-4 shrink-0 text-theme-muted" />
        <span class="truncate" :class="{ 'text-theme-muted': !modelValue }">{{ display }}</span>
      </button>
      <button v-if="clearable && modelValue" type="button" class="btn btn-ghost btn-xs btn-circle shrink-0"
        aria-label="Hapus rentang tanggal" :disabled="disabled" @click="commit(null)">
        <X class="size-3.5" />
      </button>
    </div>
    <UiFloatingPanel :id="id + '-calendar'" :open="open" :anchor="trigger" panel-role="dialog"
      :aria-label="label || placeholder" panel-class="w-[22rem] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] text-[var(--text)] shadow-lg"
      @close="open = false">
      <div ref="calendar" class="p-3" @keydown.tab="onTab">
        <div v-if="presets.length" class="mb-3 grid grid-cols-3 gap-1">
          <button v-for="key in presets" :key="key" type="button"
            class="cursor-pointer rounded-field bg-[var(--surface-hover)] px-1 py-2 text-[11px] font-medium hover:text-primary"
            @click="preset(key)">{{ presetLabels[key] }}</button>
        </div>
        <div class="mb-2 flex items-center justify-between">
          <button class="btn btn-ghost btn-sm btn-circle" type="button" aria-label="Bulan sebelumnya" @click="changeMonth(-1)">
            <ChevronLeft class="size-4" />
          </button>
          <strong aria-live="polite" class="text-sm">{{ monthFormat.format(month) }}</strong>
          <button class="btn btn-ghost btn-sm btn-circle" type="button" aria-label="Bulan berikutnya" @click="changeMonth(1)">
            <ChevronRight class="size-4" />
          </button>
        </div>
        <div class="grid grid-cols-7 gap-y-1 text-center text-xs tabular-nums" @mouseleave="hovered = ''" @keydown="navigate">
          <span v-for="day in ['Min','Sen','Sel','Rab','Kam','Jum','Sab']" :key="day" class="py-1 text-theme-muted">{{ day }}</span>
          <template v-for="(day, index) in days" :key="day || index">
            <span v-if="!day" />
            <button v-else type="button" :aria-label="format(day)" :tabindex="day === cursor ? 0 : -1"
              :aria-pressed="day === start || day === end || (day > start && day < end)"
              :aria-current="day === currentDay ? 'date' : undefined"
              class="h-8 cursor-pointer font-medium focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary"
              :class="[
                day === start || day === end ? 'rounded-field bg-primary font-bold text-primary-content'
                  : day > preview[0] && day <= preview[1] ? 'bg-primary/15' : 'rounded-field hover:bg-[var(--surface-hover)]',
                day === currentDay ? 'underline underline-offset-4' : '',
              ]"
              @mouseenter="hovered = day" @click="pick(day)">{{ Number(day.slice(-2)) }}</button>
          </template>
        </div>
        <p class="mt-3 text-center text-xs text-theme-muted" aria-live="polite">
          {{ !start ? 'Pilih tanggal awal' : format(start) + ' – ' + (end ? format(end) : 'Pilih tanggal akhir') }}
        </p>
        <div class="mt-3 flex justify-end gap-2">
          <UiButton size="sm" variant="ghost" @click="close">Batal</UiButton>
          <UiButton size="sm" variant="primary" :disabled="!end" @click="commit({ start, end })">Terapkan</UiButton>
        </div>
      </div>
    </UiFloatingPanel>
  </div>
</template>
