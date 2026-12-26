<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ChevronRight, SlidersHorizontal, X } from 'lucide-vue-next'
import { findPage, navigation, type Submenu } from '@/config/navigation'
import UiFloatingPanel from '@/components/ui/UiFloatingPanel.vue'
import { useThemeStore } from '@/stores/theme'
import { useDialog } from '@/utils/useDialog'
import AppBrand from '@/components/brand/AppBrand.vue'
import { version } from '../../../package.json'

const theme = useThemeStore()
const route = useRoute()
const sidebar = ref<HTMLElement | null>(null)
const collapsed = computed(() => theme.sidebarCollapsed && !theme.mobileSidebarOpen)
const current = computed(() => findPage(route.path))
const expanded = ref('')
const flyout = ref<Submenu>()
const flyoutLinks = ref<HTMLElement | null>(null)
const anchor = ref<HTMLButtonElement | null>(null)
const close = () => {
  flyout.value = undefined
  theme.mobileSidebarOpen = false
}
const desktop = window.matchMedia?.('(min-width: 1024px)')
onMounted(() => desktop?.addEventListener('change', close))
onBeforeUnmount(() => desktop?.removeEventListener('change', close))
watch(() => route.fullPath, close)
watch([current, collapsed, () => theme.mobileSidebarOpen], ([page]) => {
  flyout.value = undefined
  expanded.value = page?.parent ?? ''
}, { immediate: true })
watch(flyoutLinks, links => links?.querySelector('a')?.focus({ preventScroll: true }))
useDialog(() => theme.mobileSidebarOpen, sidebar, close)

function isOpen(item: Submenu) {
  return collapsed.value ? flyout.value?.label === item.label : expanded.value === item.label
}

function toggle(item: Submenu, event: MouseEvent) {
  const button = event.currentTarget as HTMLButtonElement
  if (collapsed.value) {
    anchor.value = button
    flyout.value = isOpen(item) ? undefined : item
    return
  }
  expanded.value = isOpen(item) ? '' : item.label
  if (expanded.value) {
    nextTick(() => button.parentElement?.scrollIntoView({ block: 'nearest' }))
  }
}

function closeBranch(event: KeyboardEvent, item: Submenu) {
  if (!isOpen(item) || collapsed.value) return
  event.preventDefault()
  expanded.value = ''
  const branch = event.currentTarget as HTMLElement
  branch.querySelector('button')?.focus()
}

function leaveFlyout(event: KeyboardEvent) {
  const links = (event.currentTarget as HTMLElement).querySelectorAll('a')
  if (event.target !== links[event.shiftKey ? 0 : links.length - 1]) return
  if (event.shiftKey) event.preventDefault()
  anchor.value?.focus({ preventScroll: true })
  flyout.value = undefined
}

function onFlyoutBlur(event: FocusEvent) {
  const next = event.relatedTarget
  if (next instanceof Node && next !== anchor.value && !(event.currentTarget as HTMLElement).contains(next)) {
    flyout.value = undefined
  }
}
</script>

<template>
  <div v-if="theme.mobileSidebarOpen" class="fixed inset-0 z-40 bg-black/45 lg:hidden" @click="close" />
  <aside
    id="sidebar" ref="sidebar" tabindex="-1" aria-label="Navigasi utama"
    :role="theme.mobileSidebarOpen ? 'dialog' : undefined"
    :aria-modal="theme.mobileSidebarOpen || undefined"
    class="fixed inset-y-0 left-0 z-40 max-w-[88vw] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface-sidebar)] outline-none lg:sticky lg:top-0 lg:flex lg:h-dvh"
    :class="[theme.mobileSidebarOpen ? 'flex' : 'hidden', collapsed ? 'w-16' : 'w-[228px]']"
  >
    <div class="flex h-14 shrink-0 items-center" :class="collapsed ? 'justify-center' : 'px-5 gap-2'">
      <RouterLink to="/" aria-label="Dasbor Tinkit" class="flex items-center" @click="close">
        <AppBrand :icon-only="collapsed" size="sm" />
      </RouterLink>
      <span v-if="!collapsed" class="text-xs text-[var(--text-muted)]">v{{ version }}</span>
      <button type="button" aria-label="Tutup menu" class="btn btn-ghost btn-square ml-auto lg:hidden" @click="close">
        <X :size="18" />
      </button>
    </div>
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3">
      <nav v-for="(group, index) in navigation" :key="group.label" :aria-label="group.label"
        class="space-y-0.5 [&+nav]:mt-4" :class="{ 'border-t border-[var(--border)] pt-3': collapsed && index }">
        <h2 v-if="!collapsed" class="metric-label px-3 pb-1.5">{{ group.label }}</h2>
        <template v-for="(item, position) in group.items" :key="item.label">
          <RouterLink v-if="'to' in item" :to="item.to"
            :aria-label="item.label" :title="collapsed ? item.label : undefined"
            class="nav-item sidebar-row"
            :class="[collapsed ? 'justify-center' : 'px-3', current?.to === item.to && 'nav-current']"
            @click="close">
            <component :is="item.icon" aria-hidden="true" :size="17" :stroke-width="1.8" />
            <span v-if="!collapsed">{{ item.label }}</span>
          </RouterLink>
          <div v-else @keydown.esc="closeBranch($event, item)">
            <button type="button" class="nav-item sidebar-row"
              :class="[collapsed ? 'justify-center' : 'px-3', {
                'nav-current': current?.parent === item.label && (collapsed || !isOpen(item)),
                'font-semibold': isOpen(item),
                'text-primary-ink': current?.parent === item.label,
              }]"
              :aria-label="item.label" :title="collapsed ? item.label : undefined"
              :aria-expanded="isOpen(item)"
              :aria-controls="collapsed ? (isOpen(item) ? 'sidebar-flyout' : undefined) : 'submenu-' + index + '-' + position"
              @click="toggle(item, $event)">
              <component :is="item.icon" aria-hidden="true" :size="17" :stroke-width="1.8" />
              <span v-if="!collapsed">{{ item.label }}</span>
              <ChevronRight aria-hidden="true" :size="collapsed ? 10 : 15"
                class="text-theme-muted motion-safe:transition-transform motion-safe:duration-150"
                :class="collapsed ? 'absolute right-0' : ['ml-auto', isOpen(item) && 'rotate-90']" />
            </button>
            <div v-if="!collapsed" v-show="isOpen(item)" :id="'submenu-' + index + '-' + position"
              class="subnav relative ml-5 space-y-0.5 py-0.5 pl-3">
              <RouterLink v-for="child in item.children" :key="child.to" :to="child.to"
                class="nav-item sidebar-row px-3 text-theme-muted"
                :class="{ 'nav-current': current?.to === child.to }"
                @click="close">{{ child.label }}</RouterLink>
            </div>
          </div>
        </template>
      </nav>
    </div>
    <div class="border-t border-[var(--border)] p-2.5">
      <button type="button" class="nav-item flex min-h-10 w-full items-center gap-3 rounded-btn text-sm hover:bg-[var(--surface-raised)]"
        :class="collapsed ? 'justify-center' : 'px-3'" title="Theme Studio"
        @click="close(); theme.customizerOpen = true">
        <SlidersHorizontal :size="16" aria-hidden="true" />
        <template v-if="!collapsed">Theme Studio</template>
      </button>
    </div>
  </aside>
  <UiFloatingPanel id="sidebar-flyout" :open="!!flyout" :anchor="anchor" side="right" :offset="14"
    panel-role="navigation" :aria-label="flyout?.label"
    panel-class="w-52 overflow-y-auto rounded-panel border border-theme-border-strong bg-[var(--surface-overlay)] p-2 text-theme-text shadow-lg"
    @close="flyout = undefined">
    <div v-if="flyout" ref="flyoutLinks" class="space-y-0.5"
      @keydown.tab="leaveFlyout" @focusout="onFlyoutBlur">
      <p class="metric-label px-3 py-2">{{ flyout.label }}</p>
      <RouterLink v-for="child in flyout.children" :key="child.to" :to="child.to"
        class="nav-item sidebar-row px-3" :class="{ 'nav-current': current?.to === child.to }"
        @click="close">{{ child.label }}</RouterLink>
    </div>
  </UiFloatingPanel>
</template>

<style scoped>
.sidebar-row {
  @apply relative flex min-h-9 w-full items-center gap-3 rounded-btn text-sm max-lg:min-h-11;
}
.sidebar-row:not(.nav-current):hover {
  background: var(--surface-raised);
  color: var(--text);
}
.subnav::before {
  content: '';
  position: absolute;
  inset: 0.25rem auto 0.25rem 0;
  width: 1px;
  background: var(--border-strong);
}
.subnav .nav-current::before { left: -13px; }
@media (prefers-reduced-motion: no-preference) {
  .subnav { animation: reveal 160ms ease-out; }
  @keyframes reveal { from { opacity: 0; transform: translateY(-4px); } }
}
.nav-current {
  background: var(--accent-soft);
  font-weight: 600;
  color: color-mix(in srgb, rgb(var(--p-ink)) 75%, var(--text));
}
.nav-current::before {
  content: '';
  position: absolute;
  left: 0;
  top: 20%;
  height: 60%;
  width: 3px;
  background: rgb(var(--p));
  border-radius: 3px;
}
</style>
