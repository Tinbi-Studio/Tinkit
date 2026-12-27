<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue'
import type { ColorVariant } from '@/types/theme'

export interface TabItem {
  id: string | number
  label: string
  icon?: unknown
  badge?: string | number
  badgeVariant?: ColorVariant
  disabled?: boolean
}

export interface UiTabsProps {
  items: TabItem[]
  modelValue?: string | number
  variant?: 'attached' | 'pills' | 'underline' | 'boxed'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  label?: string
}

const props = withDefaults(defineProps<UiTabsProps>(), {
  modelValue: undefined,
  variant: 'attached',
  size: 'md',
  fullWidth: false,
  label: 'Bagian',
})

const emit = defineEmits<{
  'update:modelValue': [id: string | number]
  change: [id: string | number]
}>()

const uid = useId()
const tabList = ref<HTMLElement>()
const localId = ref<string | number>()
const activeTabId = computed(() => {
  const selected = props.modelValue ?? localId.value
  return props.items.find(item => !item.disabled && item.id === selected)?.id
    ?? props.items.find(item => !item.disabled)?.id
})

// Keep the selected label visible without moving the page vertically.
watchPostEffect(() => {
  const list = tabList.value
  if (!list || activeTabId.value === undefined) return
  const active = list.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!active || list.scrollWidth <= list.clientWidth) return
  const bounds = list.getBoundingClientRect()
  const tab = active.getBoundingClientRect()
  if (tab.left < bounds.left) list.scrollLeft += tab.left - bounds.left
  else if (tab.right > bounds.right) list.scrollLeft += tab.right - bounds.right
})

function selectTab(item: TabItem) {
  if (item.disabled || item.id === activeTabId.value) return
  localId.value = item.id
  emit('update:modelValue', item.id)
  emit('change', item.id)
}

function moveFocus(event: KeyboardEvent) {
  const list = event.currentTarget as HTMLElement
  const enabled = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:enabled'))
  const index = enabled.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  const step = event.key === 'ArrowRight' ? 1 : -1
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
    : (index + step + enabled.length) % enabled.length
  enabled[next].focus()
  enabled[next].click()
}
</script>

<template>
  <div class="ui-tabs w-full min-w-0" :class="[`tabs-${variant}`, `tabs-${size}`, { stretch: fullWidth }]">
    <div ref="tabList" role="tablist" :aria-label="label" class="tab-list" @keydown.left.right.home.end.prevent="moveFocus">
      <button
        v-for="(item, index) in items"
        :id="`${uid}-tab-${index}`"
        :key="item.id"
        type="button"
        role="tab"
        :tabindex="activeTabId === item.id ? 0 : -1"
        :aria-selected="activeTabId === item.id"
        :aria-controls="`${uid}-panel-${index}`"
        :disabled="item.disabled"
        class="tab-trigger inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45"
        @click="selectTab(item)"
      >
        <component v-if="item.icon" :is="item.icon" class="tab-icon" aria-hidden="true" />
        <slot :name="`tab-${item.id}`" :item="item" :is-active="activeTabId === item.id">
          {{ item.label }}
        </slot>
        <span v-if="item.badge !== undefined" class="badge badge-soft badge-xs font-semibold"
          :class="item.badgeVariant ? `badge-${item.badgeVariant}` : 'bg-base-content/5'">
          {{ item.badge }}
        </span>
      </button>
    </div>

    <div
      v-for="(item, index) in items"
      v-show="activeTabId === item.id"
      :id="`${uid}-panel-${index}`"
      :key="item.id"
      class="tab-panel min-w-0 text-sm"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-${index}`"
      tabindex="0"
    >
      <slot :name="item.id" :item="item">
        <slot :item="item" />
      </slot>
    </div>
  </div>
</template>

<style scoped>
.ui-tabs {
  --gap: 1rem;
  --height: 2.625rem;
  --pad: .875rem;
  --type: .875rem;
}
.tabs-sm { --gap: .75rem; --height: 2.25rem; --pad: .5rem; --type: .8125rem; }
.tabs-lg { --gap: 1.25rem; --height: 3rem; --pad: 1rem; --type: 1rem; }
.tab-list {
  display: flex;
  align-items: stretch;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: thin;
  gap: .25rem;
}
.tab-trigger {
  min-height: var(--height);
  padding-inline: var(--pad);
  font-size: var(--type);
  gap: .45em;
  color: var(--text-muted);
  position: relative;
  outline-offset: -3px;
  border-radius: var(--rounded-btn);
}
.tab-icon { flex-shrink: 0; width: 1.15em; height: 1.15em; }
.tab-trigger:enabled:hover { color: var(--text); background: var(--surface-hover); }
.tab-trigger[aria-selected=true] { font-weight: 600; color: rgb(var(--p-ink)); }
.stretch > .tab-list > .tab-trigger { flex: 1 0 auto; }
.tab-panel { padding-top: var(--gap); outline-offset: -2px; }
:is(.tabs-underline, .tabs-attached) > .tab-list { gap: 0; border-bottom: 1px solid var(--border); }
:is(.tabs-underline, .tabs-attached) > .tab-list > .tab-trigger { border-radius: var(--rounded-box) var(--rounded-box) 0 0; }
.tabs-underline > .tab-list > .tab-trigger[aria-selected=true]::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 2px;
  background: rgb(var(--p));
}
.tabs-attached {
  border-radius: var(--rounded-box);
  border: 1px solid var(--border);
  background: var(--surface-card);
}
.tabs-attached > .tab-list {
  border-radius: var(--rounded-box) var(--rounded-box) 0 0;
  background: color-mix(in srgb, var(--surface-card) 96%, var(--text));
}
.tabs-attached > .tab-list > .tab-trigger[aria-selected=true] {
  background: var(--surface-card);
  color: rgb(var(--p-ink));
}
.tabs-attached > .tab-list > .tab-trigger[aria-selected=true]::before {
  content: '';
  position: absolute;
  inset: 0 var(--pad) auto;
  height: 2px;
  background: rgb(var(--p));
}
.tabs-attached > .tab-panel { padding: var(--gap); }
.tabs-boxed > .tab-list {
  width: fit-content;
  gap: .125rem;
  padding: .25rem;
  background: color-mix(in srgb, var(--surface-card) 92%, var(--text));
  border-radius: var(--rounded-box);
}
.tabs-boxed.stretch > .tab-list { width: 100%; }
.tabs-boxed > .tab-list > .tab-trigger[aria-selected=true] { color: var(--text); background: var(--surface-card); }
.tabs-pills > .tab-list > .tab-trigger[aria-selected=true] { color: rgb(var(--pc)); background: rgb(var(--p)); }
.tabs-pills > .tab-list > .tab-trigger[aria-selected=true] .badge { color: inherit; background: rgb(var(--pc) / .14); }
</style>
