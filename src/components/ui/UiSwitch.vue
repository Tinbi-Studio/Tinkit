<script setup lang="ts">
import { useId } from 'vue'
import { Loader2 } from 'lucide-vue-next'

export interface UiSwitchProps {
  modelValue: boolean
  label: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary' | 'accent' | 'success'
  disabled?: boolean
  loading?: boolean
  name?: string
}
withDefaults(defineProps<UiSwitchProps>(), { size: 'md', variant: 'primary' })
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [value: boolean] }>()
const id = useId()
const tracks = { sm: 'h-4 w-7', md: 'h-5 w-9', lg: 'h-6 w-11' }
const colors = { primary: 'bg-primary', secondary: 'bg-secondary', accent: 'bg-accent', success: 'bg-success' }

function change(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  emit('update:modelValue', checked)
  emit('change', checked)
}
</script>

<template>
  <label class="inline-flex min-h-8 items-center justify-between gap-3"
    :class="disabled || loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'">
    <span class="min-w-0">
      <span :id="id" class="block font-medium" :class="size === 'sm' ? 'text-xs' : 'text-sm'">{{ label }}</span>
      <span v-if="description" :id="id + '-hint'" class="mt-0.5 block text-xs text-theme-muted">{{ description }}</span>
    </span>
    <span class="relative inline-flex shrink-0">
      <input type="checkbox" role="switch" class="peer absolute inset-0 z-10 size-full cursor-[inherit] opacity-0" :name="name" :checked="modelValue"
        :aria-checked="modelValue" :aria-labelledby="id" :aria-describedby="description ? id + '-hint' : undefined"
        :disabled="disabled || loading" :aria-busy="loading || undefined" @change="change" />
      <span aria-hidden="true" class="rounded-full p-0.5 motion-safe:transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
        :class="[tracks[size], modelValue ? colors[variant] : 'bg-[var(--text-faint)]']">
        <span class="grid aspect-square h-full place-items-center rounded-full bg-white motion-safe:transition-transform"
          :class="{ 'translate-x-full': modelValue }">
          <Loader2 v-if="loading" class="size-3 text-slate-700 motion-safe:animate-spin" />
        </span>
      </span>
    </span>
  </label>
</template>
