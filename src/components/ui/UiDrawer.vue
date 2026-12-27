<script setup lang="ts">
import { ref, useId } from 'vue'
import { X } from 'lucide-vue-next'
import { useDialog } from '@/utils/useDialog'

export interface UiDrawerProps {
  modelValue: boolean
  title: string
  subtitle?: string
  side?: 'left' | 'right'
  size?: 'sm' | 'md' | 'lg'
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<UiDrawerProps>(), {
  side: 'right', size: 'md', closeOnBackdrop: true,
})
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()
const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }
function close() {
  emit('update:modelValue', false)
}
useDialog(() => props.modelValue, panel, close)
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex bg-black/40" :class="{ 'justify-end': side === 'right' }"
        @click.self="closeOnBackdrop && close()">
        <aside ref="panel" role="dialog" aria-modal="true" tabindex="-1" :aria-labelledby="titleId"
          :data-side="side" :class="widths[size]"
          class="flex h-full min-w-0 w-full flex-col bg-[var(--surface-overlay)] text-[var(--text)] outline-none">
          <header class="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] p-5">
            <div class="min-w-0">
              <h2 :id="titleId" class="break-words text-lg font-bold">{{ title }}</h2>
              <p v-if="subtitle" class="mt-1 text-sm text-theme-muted">{{ subtitle }}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm btn-circle shrink-0" aria-label="Tutup panel" @click="close">
              <X class="size-4" />
            </button>
          </header>
          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
            <slot :close="close" />
          </div>
          <footer v-if="$slots.footer" class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] p-4">
            <slot name="footer" :close="close" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .drawer-enter-active, .drawer-leave-active { transition: opacity 180ms ease; }
  .drawer-enter-active > aside, .drawer-leave-active > aside { transition: transform 180ms ease-out; }
  .drawer-enter-from, .drawer-leave-to { opacity: 0; }
  .drawer-enter-from > aside, .drawer-leave-to > aside { transform: translateX(100%); }
  .drawer-enter-from > aside[data-side="left"], .drawer-leave-to > aside[data-side="left"] { transform: translateX(-100%); }
}
</style>
