<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import type { ColorVariant } from '@/types/theme'

export interface AccordionItem {
  id: string | number
  title: string
  content?: string
  icon?: unknown
  disabled?: boolean
  badge?: string
  badgeVariant?: ColorVariant
}

export interface UiAccordionProps {
  items: AccordionItem[]
  modelValue?: (string | number)[] | string | number | null
  multiple?: boolean
  variant?: 'default' | 'bordered' | 'separated' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<UiAccordionProps>(), {
  modelValue: () => [],
  multiple: false,
  variant: 'default',
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[] | string | number | null]
  change: [id: string | number, isOpen: boolean]
}>()

function normalizeIds(value: UiAccordionProps['modelValue']): (string | number)[] {
  if (value === null || value === undefined) return []
  return Array.isArray(value) ? [...value] : [value]
}

// Internal active IDs state so the accordion works with or without v-model.
const internalIds = ref<(string | number)[]>(normalizeIds(props.modelValue))

watch(
  () => props.modelValue,
  (value) => {
    internalIds.value = normalizeIds(value)
  },
  { deep: true },
)

function isOpen(id: string | number): boolean {
  return internalIds.value.includes(id)
}

function toggle(item: AccordionItem) {
  if (item.disabled) return

  const currentlyOpen = isOpen(item.id)
  let next: (string | number)[] = []

  if (props.multiple) {
    if (currentlyOpen) {
      next = internalIds.value.filter((i) => i !== item.id)
    } else {
      next = [...internalIds.value, item.id]
    }
  } else {
    next = currentlyOpen ? [] : [item.id]
  }

  internalIds.value = next
  emit('update:modelValue', props.multiple ? next : (next[0] ?? null))
  emit('change', item.id, !currentlyOpen)
}

const uid = useId()
const root = ref<HTMLElement>()

function moveFocus(event: KeyboardEvent) {
  const buttons = Array.from(root.value?.querySelectorAll<HTMLButtonElement>(
    ':scope > .accordion-item > button:enabled',
  ) ?? [])
  const index = buttons.indexOf(event.currentTarget as HTMLButtonElement)
  const delta = event.key === 'ArrowDown' ? 1 : -1
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : (index + delta + buttons.length) % buttons.length
  buttons[target]?.focus()
}
</script>

<template>
  <div ref="root" class="accordion w-full min-w-0" :class="[variant, size]">
    <div v-for="(item, index) in items" :key="item.id" class="accordion-item" :class="{ open: isOpen(item.id), illustrated: item.icon }">
      <button
        :id="`${uid}-trigger-${index}`"
        type="button"
        class="flex w-full items-center gap-2.5 text-left font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        :aria-controls="`${uid}-panel-${index}`"
        :aria-expanded="isOpen(item.id)"
        :disabled="item.disabled"
        @click="toggle(item)"
        @keydown.up.down.home.end.prevent="moveFocus"
      >
        <component v-if="item.icon" :is="item.icon" class="symbol shrink-0" aria-hidden="true" />
        <span class="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <slot :name="`title-${item.id}`" :item="item" :is-open="isOpen(item.id)">{{ item.title }}</slot>
        </span>
        <span v-if="item.badge" class="badge badge-soft badge-sm max-w-[38%] [overflow-wrap:anywhere]"
          :class="item.badgeVariant ? `badge-${item.badgeVariant}` : 'bg-base-content/5'">
          {{ item.badge }}
        </span>
        <ChevronDown class="symbol shrink-0 transition-transform duration-200"
          :class="{ 'rotate-180': isOpen(item.id) }" aria-hidden="true" />
      </button>
      <div
        :id="`${uid}-panel-${index}`"
        role="region"
        :aria-labelledby="`${uid}-trigger-${index}`"
        :inert="isOpen(item.id) ? undefined : true"
        class="panel grid transition-[grid-template-rows] duration-200 ease-out"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="answer text-theme-muted [overflow-wrap:anywhere]">
            <slot :name="`content-${item.id}`" :item="item">
              <slot :item="item">{{ item.content }}</slot>
            </slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.accordion {
  --pad: 1rem;
  --icon: 1.125rem;
  font-size: .875rem;
  color: var(--text);
  container-type: inline-size;
}
.sm { --pad: .75rem; --icon: 1rem; font-size: .8125rem; }
.lg { --pad: 1.25rem; --icon: 1.25rem; font-size: 1rem; }
.accordion-item { --inset: var(--pad); --indent: 0px; }
.illustrated { --indent: calc(var(--icon) + .625rem); }
:is(.default, .ghost) > .accordion-item { --inset: 0px; }
.accordion-item > button {
  min-height: 2.75rem;
  padding: calc(var(--pad) * .85) var(--inset);
  line-height: 1.45;
  outline-offset: -3px;
  border-radius: inherit;
}
.symbol { width: var(--icon); height: var(--icon); color: var(--text-muted); }
button:enabled:hover, .open > button, .open > button .symbol { color: rgb(var(--p-ink)); }
.panel { grid-template-rows: 0fr; }
.open > .panel { grid-template-rows: 1fr; }
.answer {
  padding: 0 var(--inset) var(--pad);
  padding-inline-start: calc(var(--inset) + var(--indent));
  font-size: min(1em, .875rem);
  line-height: 1.65;
}
.bordered { border: 1px solid var(--border); border-radius: var(--rounded-box); }
:is(.default, .bordered) > .accordion-item + .accordion-item { border-top: 1px solid var(--border); }
.separated > .accordion-item {
  background: color-mix(in srgb, var(--surface-card) 95%, var(--text));
  border-radius: var(--rounded-box);
  transition: background-color 160ms ease;
}
.separated > .open { background: color-mix(in srgb, var(--surface-card) 91%, rgb(var(--p))); }
.separated > .accordion-item + .accordion-item { margin-top: .5rem; }
@container (max-width: 20rem) {
  .accordion-item > button { column-gap: .45rem; }
  .accordion-item > button > .symbol:first-child { display: none; }
  .illustrated { --indent: 0px; }
}
</style>
