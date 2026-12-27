<script setup lang="ts">
import UiBadge from '@/components/ui/UiBadge.vue'
import type { ColorVariant } from '@/types/theme'

const variants: ColorVariant[] = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'info',
  'success',
  'warning',
  'error',
]
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2.5">
      <UiBadge v-for="v in variants" :key="`badge-solid-${v}`" :variant="v" class="capitalize">
        {{ v }}
      </UiBadge>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <UiBadge
        v-for="v in variants.filter((x) => x !== 'neutral')"
        :key="`badge-soft-${v}`"
        :variant="v"
        soft
        dot
        class="capitalize"
      >
        {{ v }} status
      </UiBadge>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <UiBadge
        v-for="v in variants.filter((x) => x !== 'neutral')"
        :key="`badge-outline-${v}`"
        :variant="v"
        outline
        class="capitalize"
      >
        {{ v }} outline
      </UiBadge>
    </div>
  </div>
</template>
