<script setup lang="ts">
import { ref } from 'vue'
import UiSelectTag from '@/components/ui/UiSelectTag.vue'

const selectedTags = ref<string[]>(['vue', 'typescript', 'tailwind'])

const availableTagOptions = [
  { label: 'Vue 3.5', value: 'vue', variant: 'primary' as const },
  { label: 'TypeScript', value: 'typescript', variant: 'secondary' as const },
  { label: 'Tailwind CSS', value: 'tailwind', variant: 'accent' as const },
  { label: 'Bun Runtime', value: 'bun', variant: 'warning' as const },
  { label: 'Vite 6', value: 'vite', variant: 'info' as const },
  { label: 'Pinia Store', value: 'pinia', variant: 'success' as const },
  { label: 'Vue Router', value: 'router', variant: 'primary' as const },
]
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="space-y-4">
      <UiSelectTag
        v-model="selectedTags"
        :options="availableTagOptions"
        label="Keahlian dan teknologi"
        placeholder="Ketik untuk mencari atau menambah tag..."
        allow-create
      />
      <p class="text-xs text-theme-muted leading-relaxed">
        Cobalah mengetik nama tag baru (misal: <em>Docker</em> atau <em>GraphQL</em>) lalu tekan <strong>Enter</strong>.
        Tekan <strong>Backspace</strong> ketika input kosong untuk menghapus tag terakhir.
      </p>
    </div>

    <div class="rounded-box border border-base-300 bg-base-200/50 p-4 space-y-2">
      <div class="flex items-center justify-between text-xs font-bold text-base-content/70">
        <span>Isi v-model</span>
        <span class="badge badge-primary badge-sm font-mono">{{ selectedTags.length }} tag</span>
      </div>
      <pre class="rounded-btn bg-base-100 p-3 font-mono text-xs text-primary border border-base-300 overflow-x-auto">{{ JSON.stringify(selectedTags, null, 2) }}</pre>
    </div>
  </div>
</template>
