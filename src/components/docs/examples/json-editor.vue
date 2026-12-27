<script setup lang="ts">
import { ref, defineAsyncComponent } from 'vue'
import { useToast } from '@/stores/toast'
import UiBadge from '@/components/ui/UiBadge.vue'

const UiJsonEditor = defineAsyncComponent(() => import('@/components/ui/UiJsonEditor.vue'))

const toast = useToast()

const initial = {
  preset: 'tinkit',
  darkMode: false,
  radiusScale: 'lg',
  fontFamily: 'Inter',
  contentWidth: 'compact',
  tokens: {
    primary: '34 40 49',
    secondary: '82 101 122',
    accent: '34 40 49',
    roundedBox: '0.625rem',
    roundedBtn: '0.5rem',
  },
}

const jsonEditorValue = ref<unknown>(initial)

const jsonEditorError = ref<string | null>(null)
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-5 items-start">
    <UiJsonEditor
      :initial-data="initial"
      title="theme-studio-export.json"
      :default-expand-depth="2"
      max-height="380px"
      @change="jsonEditorValue = $event"
      @error="jsonEditorError = $event"
      @copy="toast.info('Disalin ke Clipboard', 'Data JSON berhasil disalin.')"
    />

    <div class="rounded-box border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-3">
      <div class="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Output Ter-parse (@change)
        </p>
        <UiBadge :variant="jsonEditorError ? 'error' : 'success'" size="sm" soft>
          {{ jsonEditorError ? 'Tidak Valid' : 'Valid' }}
        </UiBadge>
      </div>
      <pre class="max-h-[300px] overflow-auto rounded-btn bg-base-100 border border-[var(--border)] p-3 font-mono text-[11px] leading-relaxed text-base-content">{{ jsonEditorError ?? JSON.stringify(jsonEditorValue, null, 2) }}</pre>
    </div>
  </div>
</template>
