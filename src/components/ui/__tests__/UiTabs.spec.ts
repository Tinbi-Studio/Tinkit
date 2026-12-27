import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiTabs from '../UiTabs.vue'

const items = [
  { id: 0, label: 'Pesanan' },
  { id: 'disabled', label: 'Arsip', disabled: true },
  { id: 'shipping', label: 'Pengiriman' },
]

describe('UiTabs', () => {
  it('works without a binding and connects each tab to its own panel', async () => {
    const view = mount(UiTabs, {
      attachTo: document.body,
      props: { items, label: 'Detail pesanan' },
      slots: { shipping: 'Bandung' },
    })
    const tabs = view.findAll('[role="tab"]')
    const panels = view.findAll('[role="tabpanel"]')
    expect(view.get('[role="tablist"]').attributes('aria-label')).toBe('Detail pesanan')
    expect(tabs[0].attributes('tabindex')).toBe('0')
    expect(tabs[2].attributes('tabindex')).toBe('-1')
    await tabs[2].trigger('click')
    expect(tabs[2].attributes('aria-controls')).toBe(panels[2].attributes('id'))
    expect(panels[2].attributes('aria-labelledby')).toBe(tabs[2].attributes('id'))
    expect(panels[2].text()).toBe('Bandung')
    expect(panels[0].isVisible()).toBe(false)
    expect(view.emitted('update:modelValue')).toEqual([['shipping']])
    view.unmount()
  })

  it('respects the parent selection and uses the first enabled tab if the ID disappears', async () => {
    const view = mount(UiTabs, { props: { items, modelValue: 'shipping' } })
    await view.get('button').trigger('click')
    expect(view.emitted('change')).toEqual([[0]])
    expect(view.get('[aria-selected=true]').text()).toBe('Pengiriman')
    await view.setProps({ modelValue: 0 })
    expect(view.get('[aria-selected=true]').text()).toBe('Pesanan')
    await view.setProps({ items: items.slice(1) })
    expect(view.get('[aria-selected=true]').text()).toBe('Pengiriman')
    view.unmount()
  })

  it('moves keyboard focus across enabled tabs and wraps in both directions', async () => {
    const view = mount(UiTabs, { attachTo: document.body, props: { items } })
    try {
      const tabs = view.findAll('button')
      for (const [key, from, to] of [
        ['ArrowRight', 0, 2], ['ArrowRight', 2, 0], ['ArrowLeft', 0, 2], ['Home', 2, 0], ['End', 0, 2],
      ] as const) {
        await tabs[from].trigger('keydown', { key })
        expect(document.activeElement).toBe(tabs[to].element)
        expect(tabs[to].attributes('aria-selected')).toBe('true')
      }
    } finally {
      view.unmount()
    }
  })
})
