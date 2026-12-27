import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import UiAccordion from '@/components/ui/UiAccordion.vue'

const items = [
  { id: 'a', title: 'Alpha', content: 'Isi Alpha' },
  { id: 'b', title: 'Beta', content: 'Isi Beta' },
]

describe('UiAccordion', () => {
  it('opens an item without a v-model binding', async () => {
    const wrapper = mount(UiAccordion, { props: { items } })
    const headers = wrapper.findAll('button')

    expect(headers[0].attributes('aria-expanded')).toBe('false')
    await headers[0].trigger('click')
    expect(headers[0].attributes('aria-expanded')).toBe('true')
  })

  it('keeps only one item open in single mode', async () => {
    const wrapper = mount(UiAccordion, { props: { items } })
    const headers = wrapper.findAll('button')

    await headers[0].trigger('click')
    await headers[1].trigger('click')

    expect(headers[0].attributes('aria-expanded')).toBe('false')
    expect(headers[1].attributes('aria-expanded')).toBe('true')
  })

  it('allows multiple open items when multiple is set', async () => {
    const wrapper = mount(UiAccordion, { props: { items, multiple: true } })
    const headers = wrapper.findAll('button')

    await headers[0].trigger('click')
    await headers[1].trigger('click')

    expect(headers[0].attributes('aria-expanded')).toBe('true')
    expect(headers[1].attributes('aria-expanded')).toBe('true')
  })

  it('connects each trigger to its panel and removes closed content from tab navigation', async () => {
    const wrapper = mount(UiAccordion, {
      props: { items },
      slots: { 'content-a': '<a href="/orders">Pesanan</a>' },
    })
    const trigger = wrapper.get('button')
    const panel = wrapper.get('[role="region"]')
    expect(trigger.attributes('aria-controls')).toBe(panel.attributes('id'))
    expect(panel.attributes('aria-labelledby')).toBe(trigger.attributes('id'))
    expect(panel.attributes('inert')).toBeDefined()
    await trigger.trigger('click')
    expect(panel.attributes('inert')).toBeUndefined()
    await wrapper.setProps({ modelValue: 'b' })
    expect(panel.attributes('inert')).toBeDefined()
  })

  it('skips disabled items and wraps keyboard focus without opening a panel', async () => {
    const wrapper = mount(UiAccordion, {
      attachTo: document.body,
      props: { items: [items[0], { id: 'locked', title: 'Terkunci', disabled: true }, items[1]] },
    })
    try {
      const headers = wrapper.findAll('button')
      await headers[0].trigger('keydown', { key: 'ArrowDown' })
      expect(document.activeElement).toBe(headers[2].element)
      await headers[2].trigger('keydown', { key: 'ArrowDown' })
      expect(document.activeElement).toBe(headers[0].element)
      await headers[0].trigger('keydown', { key: 'End' })
      expect(document.activeElement).toBe(headers[2].element)
      await headers[2].trigger('keydown', { key: 'Home' })
      expect(document.activeElement).toBe(headers[0].element)
      expect(wrapper.emitted('change')).toBeUndefined()
    } finally {
      wrapper.unmount()
    }
  })
})
