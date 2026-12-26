<script setup lang="ts">
import { Bell, Check, Info, AlertTriangle, AlertCircle, X, type LucideIcon } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'
import type { ToastVariant } from '@/types/toast'

const toastStore = useToastStore()

const variants = {
  success: { icon: Check, label: 'Berhasil', color: 'var(--su)' },
  error: { icon: AlertCircle, label: 'Kesalahan', color: 'var(--er)' },
  warning: { icon: AlertTriangle, label: 'Peringatan', color: 'var(--wa)' },
  info: { icon: Info, label: 'Informasi', color: 'var(--in)' },
  primary: { icon: Bell, label: 'Notifikasi', color: 'var(--p)' },
} satisfies Record<ToastVariant, { icon: LucideIcon; label: string; color: string }>
</script>

<template>
  <div
    class="toast-stack pointer-events-none fixed inset-x-0 z-[var(--z-toast)] mx-auto w-full max-w-sm px-3 sm:left-auto sm:right-5 sm:px-0"
    role="region" aria-live="polite" aria-relevant="additions" aria-label="Notifikasi"
  >
    <TransitionGroup name="toast" tag="div" class="flex shrink-0 flex-col gap-2">
      <div v-for="toast in toastStore.toasts" :key="toast.id"
        class="toast pointer-events-auto flex items-start gap-3 rounded-panel py-3 pl-4 pr-2"
        :style="{ '--tone': 'rgb(' + variants[toast.variant].color + ')' }">
        <span class="toast-icon mt-0.5 grid size-7 shrink-0 place-items-center rounded-full">
          <component :is="variants[toast.variant].icon" aria-hidden="true" :size="17" :stroke-width="2.3" />
          <span class="sr-only">{{ variants[toast.variant].label }}</span>
        </span>
        <div class="min-w-0 flex-1 self-center py-1 [overflow-wrap:anywhere]">
          <p class="toast-title text-sm font-semibold leading-5">{{ toast.title }}</p>
          <p v-if="toast.message" class="mt-0.5 text-[13px] leading-5 text-white/80">{{ toast.message }}</p>
        </div>
        <button type="button" aria-label="Tutup notifikasi"
          class="grid size-8 shrink-0 place-items-center rounded-field text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-white active:bg-white/15"
          @click="toastStore.remove(toast.id)">
          <X :size="16" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-stack {
  bottom: max(1.25rem, env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column-reverse;
  max-height: 55dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.toast {
  --base: #202938;
  --signal: color-mix(in srgb, var(--tone) 40%, white);
  background: color-mix(in srgb, var(--base) 91%, var(--tone));
  color: white;
}
html.dark .toast {
  --base: color-mix(in srgb, var(--surface-raised) 88%, white);
  --signal: color-mix(in srgb, var(--tone) 72%, white);
}
.toast-title { font-family: var(--font-heading); }
.toast-icon {
  background: var(--signal);
  color: #111827;
}
@media (prefers-reduced-motion: no-preference) {
  .toast-enter-active, .toast-move {
    transition: opacity 180ms, transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .toast-leave-active {
    pointer-events: none;
    transition: opacity 140ms, transform 140ms;
  }
  .toast-enter-from, .toast-leave-to {
    opacity: 0;
    transform: translateY(8px);
  }
}
</style>
