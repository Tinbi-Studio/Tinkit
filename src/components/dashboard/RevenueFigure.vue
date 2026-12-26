<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { formatIDR } from '@/data/products'

const props = defineProps<{ amount: number }>()
const value = ref(props.amount)
let frame: number
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')

function finish() {
  cancelAnimationFrame(frame)
  value.value = props.amount
}

onMounted(() => {
  if (reduced?.matches || !props.amount) return
  reduced?.addEventListener('change', finish)
  const start = performance.now()
  function tick(now: number) {
    const t = Math.min(1, Math.max(0, (now - start) / 600))
    value.value = Math.round(props.amount * (1 - (1 - t) ** 3))
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  tick(start)
})
watch(() => props.amount, finish)
onUnmounted(() => {
  cancelAnimationFrame(frame)
  reduced?.removeEventListener('change', finish)
})
</script>

<template>
  <strong class="metric-hero mt-1 block">
    <span class="sr-only">{{ formatIDR(amount) }}</span>
    <span aria-hidden="true">{{ formatIDR(value) }}</span>
  </strong>
</template>
