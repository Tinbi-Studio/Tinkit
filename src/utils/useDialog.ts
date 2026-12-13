import { nextTick, watch, type Ref } from 'vue'
import { lockScroll, unlockScroll } from './scrollLock'

const stack: symbol[] = []
const focusable = 'a[href],button,input,textarea,select,[tabindex],[contenteditable="true"]'

export function useDialog(open: () => boolean, panel: Ref<HTMLElement | null>, close: () => void) {
  watch(open, (active, _, cleanup) => {
    if (!active || typeof document === 'undefined') return
    const trigger = document.activeElement
    const token = Symbol()
    stack.push(token)
    lockScroll()

    const isTop = () => stack.at(-1) === token
    function onKey(event: KeyboardEvent) {
      const root = panel.value
      if (!root || !isTop() || event.defaultPrevented || event.isComposing) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      } else if (event.key === 'Tab') {
        const targets = Array.from(root.querySelectorAll<HTMLElement>(focusable)).filter(el =>
          el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length,
        )
        const first = targets[0] ?? root
        const last = targets.at(-1) ?? root
        if (!root.contains(document.activeElement) || document.activeElement === root ||
            document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault()
          ;(event.shiftKey ? last : first).focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    nextTick(() => {
      const root = panel.value
      if (root && isTop()) (root.querySelector<HTMLElement>('[autofocus]') ?? root).focus({ preventScroll: true })
    })
    cleanup(() => {
      const restore = isTop()
      stack.splice(stack.indexOf(token), 1)
      document.removeEventListener('keydown', onKey)
      unlockScroll()
      if (restore && trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    })
  }, { immediate: true })
}
