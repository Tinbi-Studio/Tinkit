<script setup lang="ts">
export interface UiSkeletonProps {
  shape?: 'text' | 'circle' | 'rect'
  width?: string
  height?: string
  animated?: boolean
}

withDefaults(defineProps<UiSkeletonProps>(), { shape: 'text', animated: true })
const shapes = {
  text: 'h-3 w-full rounded',
  circle: 'size-10 rounded-full',
  rect: 'h-24 w-full rounded-field',
}
</script>

<template>
  <span aria-hidden="true" class="block shrink-0 bg-[var(--border-strong)]"
    :class="[shapes[shape], { 'motion-safe:animate-pulse': animated }]" :style="{ width, height }" />
</template>
