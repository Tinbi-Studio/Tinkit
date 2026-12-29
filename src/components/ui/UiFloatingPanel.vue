<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'
import { animateDropdownIn, animateDropdownOut } from '@/utils/gsap'
import {
  computeFloatingPosition,
  createFloatingStackEntry,
  getFloatingStackIndex,
  isTargetInsideUpperFloatingPanel,
  isTopFloatingPanel,
  pushFloatingStackEntry,
  removeFloatingStackEntry,
  type FloatingAlign,
  type FloatingPlacement,
  type FloatingSide,
} from '@/utils/floating'

defineOptions({ inheritAttrs: false })

export interface UiFloatingPanelProps {
  open: boolean
  anchor: HTMLElement | null
  align?: FloatingAlign
  side?: FloatingSide
  offset?: number
  matchWidth?: boolean
  constrainToSide?: boolean
  panelClass?: string
  panelRole?: string
  ariaLabel?: string
}

const props = withDefaults(defineProps<UiFloatingPanelProps>(), {
  align: 'start',
  side: 'auto',
  offset: 6,
  matchWidth: false,
  constrainToSide: false,
  panelClass: '',
  panelRole: 'listbox',
  ariaLabel: undefined,
})

const emit = defineEmits<{ close: [] }>()

const panelRef = ref<HTMLElement | null>(null)
const placement = ref<FloatingPlacement>('bottom')
const stackEntry = createFloatingStackEntry(
  () => panelRef.value,
  () => props.anchor,
)
const style = ref<CSSProperties>({
  position: 'fixed',
  zIndex: 'var(--z-floating, 1000)',
})

let resizeObserver: ResizeObserver | null = null
let rafId: number | null = null

function cancelRaf() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function updatePosition(target?: HTMLElement | null) {
  const panel = target ?? panelRef.value
  const anchor = props.anchor
  if (!panel || !anchor) return

  const anchorRect = anchor.getBoundingClientRect()
  const isVerticalSide = props.side !== 'left' && props.side !== 'right'

  // Measure natural dimensions at the target width without stale maxHeight capping.
  const prevMaxHeight = panel.style.maxHeight
  const prevWidth = panel.style.width
  panel.style.maxHeight = ''
  panel.style.width = props.matchWidth && isVerticalSide ? `${Math.round(anchorRect.width)}px` : ''

  // offsetWidth/offsetHeight include borders and ignore CSS transforms (scale during entry).
  const measuredWidth = panel.offsetWidth
  const measuredHeight = Math.max(panel.offsetHeight, panel.scrollHeight)

  panel.style.maxHeight = prevMaxHeight
  panel.style.width = prevWidth

  const result = computeFloatingPosition(
    {
      top: anchorRect.top,
      left: anchorRect.left,
      width: anchorRect.width,
      height: anchorRect.height,
    },
    { width: measuredWidth, height: measuredHeight },
    { width: window.innerWidth, height: window.innerHeight },
    {
      align: props.align,
      side: props.side,
      offset: props.offset,
      matchWidth: props.matchWidth,
      constrainToSide: props.constrainToSide,
      padding: 8,
    },
  )

  const layerOffset = Math.max(0, getFloatingStackIndex(stackEntry.id))
  const origin =
    result.placement === 'bottom'
      ? 'top center'
      : result.placement === 'top'
        ? 'bottom center'
        : result.placement === 'right'
          ? 'left center'
          : 'right center'

  placement.value = result.placement
  panel.setAttribute('data-placement', result.placement)

  const topPx = `${result.top}px`
  const leftPx = `${result.left}px`
  const zIndex = `calc(var(--z-floating, 1000) + ${layerOffset})`
  const widthPx = result.width !== null ? `${result.width}px` : ''
  const maxHeightPx = result.maxHeight !== null ? `${result.maxHeight}px` : ''

  // Write directly to the DOM so synchronous @enter animations start at the exact anchor coordinates.
  panel.style.position = 'fixed'
  panel.style.top = topPx
  panel.style.left = leftPx
  panel.style.zIndex = zIndex
  panel.style.transformOrigin = origin
  panel.style.width = widthPx
  panel.style.maxHeight = maxHeightPx

  style.value = {
    position: 'fixed',
    top: topPx,
    left: leftPx,
    zIndex,
    transformOrigin: origin,
    ...(result.width !== null ? { width: widthPx } : {}),
    ...(result.maxHeight !== null ? { maxHeight: maxHeightPx } : {}),
  }
}

function onBeforeEnter(el: Element) {
  const panel = el as HTMLElement
  panel.style.position = 'fixed'
  panel.style.opacity = '0'
}

function onEnter(el: Element, done: () => void) {
  const panel = el as HTMLElement
  pushFloatingStackEntry(stackEntry)
  updatePosition(panel)
  panel.style.opacity = ''
  animateDropdownIn(panel, done)
  cancelRaf()
  rafId = requestAnimationFrame(() => {
    rafId = null
    if (props.open && panelRef.value) updatePosition(panelRef.value)
  })
}

function onLeave(el: Element, done: () => void) {
  animateDropdownOut(el, done)
}

function onScroll(event: Event) {
  const target = event.target as Node | null
  if (target && panelRef.value?.contains(target)) return
  updatePosition()
}

function onWindowResize() {
  updatePosition()
}

function onPointerDown(event: PointerEvent) {
  const target = event.target as Node | null
  if (!target) return
  if (panelRef.value?.contains(target) || props.anchor?.contains(target)) return
  if (isTargetInsideUpperFloatingPanel(stackEntry.id, target)) return
  emit('close')
}

function onKeyDown(event: KeyboardEvent) {
  if (event.defaultPrevented || !isTopFloatingPanel(stackEntry.id)) return
  if (props.panelRole === 'menu' && panelRef.value) {
    const options = Array.from(panelRef.value.querySelectorAll<HTMLButtonElement>('button:enabled'))
    if (event.key === 'Tab') {
      emit('close')
      focusAnchor()
      return
    }
    if (options.length && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const index = options.indexOf(document.activeElement as HTMLButtonElement)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : index + (event.key === 'ArrowUp' ? -1 : 1)
      options[(next + options.length) % options.length].focus()
      return
    }
  }
  if (event.key !== 'Escape') return
  event.preventDefault()
  emit('close')
  focusAnchor()
}

function focusAnchor() {
  const anchor = props.anchor
  if (!anchor) return
  const target = anchor.tabIndex >= 0 ? anchor : anchor.querySelector<HTMLElement>('button:enabled, input:enabled')
  target?.focus({ preventScroll: true })
}

function addListeners() {
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', onWindowResize)
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)

  if (typeof ResizeObserver !== 'undefined' && panelRef.value) {
    resizeObserver = new ResizeObserver(() => updatePosition())
    resizeObserver.observe(panelRef.value)
    if (props.anchor) resizeObserver.observe(props.anchor)
  }
}

function removeListeners() {
  removeFloatingStackEntry(stackEntry.id)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onWindowResize)
  document.removeEventListener('pointerdown', onPointerDown, true)
  document.removeEventListener('keydown', onKeyDown, true)
  resizeObserver?.disconnect()
  resizeObserver = null
}

watch(
  () => props.open,
  async (open) => {
    removeListeners()
    if (!open) {
      cancelRaf()
      return
    }
    pushFloatingStackEntry(stackEntry)
    await nextTick()
    if (!props.open || !panelRef.value) {
      removeFloatingStackEntry(stackEntry.id)
      return
    }
    updatePosition()
    addListeners()
    if (props.panelRole === 'menu') panelRef.value.querySelector<HTMLElement>('button:enabled')?.focus({ preventScroll: true })
  },
  { flush: 'post', immediate: true },
)

watch(
  () => [props.anchor, props.align, props.side, props.offset, props.matchWidth, props.constrainToSide],
  () => {
    if (props.open && panelRef.value) updatePosition()
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  cancelRaf()
  removeListeners()
})
</script>

<template>
  <Teleport to="body">
    <Transition
      :css="false"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <div
        v-if="open"
        ref="panelRef"
        v-bind="$attrs"
        :role="panelRole"
        :aria-label="ariaLabel"
        :data-floating-panel="panelRole"
        :data-placement="placement"
        class="fixed"
        :class="panelClass"
        :style="style"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>
