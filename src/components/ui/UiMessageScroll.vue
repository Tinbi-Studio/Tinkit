<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowDown } from 'lucide-vue-next'

export interface UiMessageScrollProps {
  autoScroll?: boolean
  smooth?: boolean
  showScrollButton?: boolean
  threshold?: number
}

const props = withDefaults(defineProps<UiMessageScrollProps>(), {
  autoScroll: true,
  smooth: true,
  showScrollButton: true,
  threshold: 80,
})

const emit = defineEmits<{
  'scroll-bottom': []
  'scroll-top': []
}>()

const scrollContainerRef = ref<HTMLDivElement | null>(null)
const isAtBottom = ref(true)
const hasNewMessages = ref(false)

function checkIfAtBottom(): boolean {
  if (!scrollContainerRef.value) return true
  const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.value
  return scrollHeight - scrollTop - clientHeight <= props.threshold
}

function handleScroll() {
  if (!scrollContainerRef.value) return
  const atBottom = checkIfAtBottom()
  isAtBottom.value = atBottom

  if (atBottom) {
    hasNewMessages.value = false
    emit('scroll-bottom')
  } else if (scrollContainerRef.value.scrollTop === 0) {
    emit('scroll-top')
  }
}

function scrollToBottom(forceSmooth = props.smooth) {
  if (!scrollContainerRef.value) return
  const el = scrollContainerRef.value
  el.scrollTo({
    top: el.scrollHeight,
    behavior: forceSmooth && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
  })
  isAtBottom.value = true
  hasNewMessages.value = false
}

// Expose scrollToBottom to parent components
defineExpose({
  scrollToBottom,
  scrollContainerRef,
})

let observer: MutationObserver | null = null
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (scrollContainerRef.value) {
    scrollToBottom(false)

    // Status icons and timestamps can change without adding a message.
    observer = new MutationObserver((changes) => {
      if (!changes.some(change => change.addedNodes.length)) return
      if (props.autoScroll && isAtBottom.value) {
        scrollToBottom()
      } else {
        hasNewMessages.value = true
      }
    })
    observer.observe(scrollContainerRef.value, { childList: true })
    resizeObserver = new ResizeObserver(() => {
      if (props.autoScroll && isAtBottom.value) scrollToBottom(false)
    })
    resizeObserver.observe(scrollContainerRef.value)
  }
})

onUnmounted(() => {
  observer?.disconnect()
  resizeObserver?.disconnect()
})
</script>

<template>
  <div class="relative w-full h-full min-h-0 flex flex-col overflow-hidden">
    <!-- Main Scrollable Message Feed -->
    <div
      ref="scrollContainerRef"
      class="w-full flex-1 select-text space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4"
      role="log" tabindex="0" aria-label="Riwayat percakapan" aria-relevant="additions"
      @scroll.passive="handleScroll"
    >
      <slot />
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2 scale-90"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-2 scale-90"
    >
      <div
        v-if="showScrollButton && (!isAtBottom || hasNewMessages)"
        class="absolute bottom-4 right-6 z-20"
      >
        <button
          type="button"
          class="btn btn-primary btn-sm min-h-9 rounded-full border-0 px-2.5 shadow-none"
          aria-label="Ke pesan terbaru"
          @click="scrollToBottom(true)"
        >
          <ArrowDown class="h-4 w-4" />

          <span v-if="hasNewMessages">Pesan baru</span>
        </button>
      </div>
    </Transition>
  </div>
</template>
