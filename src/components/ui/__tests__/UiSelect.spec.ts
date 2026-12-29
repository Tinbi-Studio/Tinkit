import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import UiSelect from '@/components/ui/UiSelect.vue'

const { enterSnapshots } = vi.hoisted(() => ({
  enterSnapshots: [] as Array<{ top: string; left: string; width: string }>,
}))

vi.mock('@/utils/gsap', () => ({
  animateDropdownIn: (el: Element, done?: () => void) => {
    const htmlEl = el as HTMLElement
    enterSnapshots.push({
      top: htmlEl.style.top,
      left: htmlEl.style.left,
      width: htmlEl.style.width,
    })
    done?.()
  },
  animateDropdownOut: (_el: Element, done?: () => void) => done?.(),
}))

async function flush(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0))
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('UiSelect floating panel', () => {
  it('teleports the option list to document.body', async () => {
    const wrapper = mount(UiSelect, {
      props: { modelValue: '', options: ['Alpha', 'Beta'] },
      attachTo: document.body,
    })

    await wrapper.get('[role="combobox"]').trigger('click')
    await flush()

    const panel = document.body.querySelector('[data-floating-panel="listbox"]')
    expect(panel).not.toBeNull()
    expect(wrapper.element.contains(panel)).toBe(false)

    wrapper.unmount()
  })

  it('skips disabled choices and restores focus on keyboard selection', async () => {
    const wrapper = mount(UiSelect, {
      props: { searchable: false, options: [{ label: 'A', value: 'A', disabled: true }, { label: 'B', value: 'B' }] },
      attachTo: document.body,
    })
    const control = wrapper.get('[role=combobox]')
    await control.trigger('keydown', { key: 'ArrowDown' })
    await flush()
    const id = control.attributes('aria-activedescendant')
    expect(id).toBeTruthy()
    expect(document.getElementById(id ?? '')?.textContent?.trim()).toBe('B')
    await control.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['B'])
    expect(document.activeElement).toBe(control.element)
    wrapper.unmount()
  })

  it('starts keyboard navigation at the current value in a simple select', async () => {
    const wrapper = mount(UiSelect, {
      props: { searchable: false, options: ['sm', 'md', 'lg'], modelValue: 'md' },
      attachTo: document.body,
    })
    const control = wrapper.get('[role=combobox]')
    await control.trigger('click')
    await flush()
    const active = document.getElementById(control.attributes('aria-activedescendant') ?? '')
    expect(active?.textContent?.trim()).toBe('md')
    await control.trigger('keydown', { key: 'ArrowDown' })
    await control.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['lg'])
    wrapper.unmount()
  })

  it('selects an option and closes the panel', async () => {
    const wrapper = mount(UiSelect, {
      props: { modelValue: '', options: ['Alpha', 'Beta'] },
      attachTo: document.body,
    })

    await wrapper.get('[role="combobox"]').trigger('click')
    await flush()
    const option = document.body.querySelector('[role="listbox"] button')
    expect(option).not.toBeNull()
    ;(option as HTMLButtonElement).click()
    await flush()

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Alpha'])
    expect(document.body.querySelector('[data-floating-panel="listbox"]')).toBeNull()

    wrapper.unmount()
  })

  it('positions the floating panel synchronously before the enter animation starts', async () => {
    enterSnapshots.length = 0
    const wrapper = mount(UiSelect, {
      props: {
        modelValue: 'vue',
        options: [
          { label: 'Vue 3', value: 'vue', description: 'Composition API' },
          { label: 'React', value: 'react', description: 'Server Components' },
        ],
        searchable: true,
        pageSize: 5,
      },
      global: {
        stubs: { transition: false },
      },
      attachTo: document.body,
    })

    const trigger = wrapper.get('[role="combobox"]').element as HTMLElement
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 240,
      left: 160,
      right: 480,
      bottom: 282,
      width: 320,
      height: 42,
      x: 160,
      y: 240,
      toJSON: () => ({}),
    } as DOMRect)

    await wrapper.get('[role="combobox"]').trigger('click')
    await flush()

    expect(enterSnapshots).toHaveLength(1)
    expect(enterSnapshots[0]).toEqual({
      top: '288px',
      left: '160px',
      width: '320px',
    })

    wrapper.unmount()
  })
})
