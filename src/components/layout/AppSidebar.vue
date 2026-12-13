<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { SlidersHorizontal, X } from 'lucide-vue-next'
import { navigation } from '@/config/navigation'
import { useThemeStore } from '@/stores/theme'
import { useDialog } from '@/utils/useDialog'
import AppBrand from '@/components/brand/AppBrand.vue'
import { version } from '../../../package.json'

const theme = useThemeStore()
const route = useRoute()
const sidebar = ref<HTMLElement | null>(null)
const collapsed = computed(() => theme.sidebarCollapsed && !theme.mobileSidebarOpen)
const close = () => { theme.mobileSidebarOpen = false }
const desktop = window.matchMedia?.('(min-width: 1024px)')
onMounted(() => desktop?.addEventListener('change', close))
onBeforeUnmount(() => desktop?.removeEventListener('change', close))
watch(() => route.fullPath, close)
useDialog(() => theme.mobileSidebarOpen, sidebar, close)

function isActive(path: string) {
  if (path === '/error/404') return route.name === 'error'
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<template>
  <div v-if="theme.mobileSidebarOpen" class="fixed inset-0 z-40 bg-black/45 lg:hidden" @click="close" />
  <aside
    id="sidebar" ref="sidebar" tabindex="-1" aria-label="Navigasi utama"
    :role="theme.mobileSidebarOpen ? 'dialog' : undefined"
    :aria-modal="theme.mobileSidebarOpen || undefined"
    class="fixed inset-y-0 left-0 z-40 max-w-[88vw] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface-1)] outline-none lg:sticky lg:top-0 lg:flex lg:h-dvh"
    :class="[theme.mobileSidebarOpen ? 'flex' : 'hidden', collapsed ? 'w-16' : 'w-[228px]']"
  >
    <div class="flex h-14 shrink-0 items-center" :class="collapsed ? 'justify-center' : 'px-5 gap-2'">
      <RouterLink to="/" aria-label="Tinkit dashboard" class="flex items-center" @click="close">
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
        <h2 v-if="!collapsed" class="px-3 pb-1 text-xs font-medium text-[var(--text-muted)]">{{ group.label }}</h2>
        <RouterLink v-for="item in group.items" :key="item.to" :to="item.to"
          :aria-label="item.label" :title="collapsed ? item.label : undefined"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="flex min-h-9 items-center gap-3 rounded-btn text-sm transition-colors max-lg:min-h-11"
          :class="[collapsed ? 'justify-center' : 'px-3', isActive(item.to)
            ? 'bg-primary font-semibold text-primary-content'
            : 'text-[var(--text)] hover:bg-[var(--surface-raised)]']"
          @click="close">
          <component :is="item.icon" v-if="collapsed || index < 2" aria-hidden="true" :size="17" :stroke-width="1.8" />
          <span v-if="!collapsed">{{ item.label }}</span>
        </RouterLink>
      </nav>
    </div>
    <div class="border-t border-[var(--border)] p-2.5">
      <button type="button" class="flex min-h-10 w-full items-center gap-3 rounded-btn text-sm hover:bg-[var(--surface-raised)]"
        :class="collapsed ? 'justify-center' : 'px-3'" title="Theme Studio"
        @click="close(); theme.customizerOpen = true">
        <SlidersHorizontal :size="16" aria-hidden="true" />
        <template v-if="!collapsed">Theme Studio</template>
      </button>
    </div>
  </aside>
</template>
