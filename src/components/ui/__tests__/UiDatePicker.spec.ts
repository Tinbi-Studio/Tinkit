import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import UiDatePicker from '@/components/ui/UiDatePicker.vue'

vi.mock('@/utils/gsap', () => ({
  animateDropdownIn: (_el: Element, done?: () => void) => done?.(),
  animateDropdownOut: (_el: Element, done?: () => void) => done?.(),
}))

async function flush(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0))
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('UiDatePicker floating panel', () => {
  it('keeps the calendar open when choosing a time from nested lists', async () => {
    const wrapper = mount(UiDatePicker, {
      props: { modelValue: '2026-10-18 12:07', enableTime: true },
      attachTo: document.body,
    })
    await wrapper.get('[aria-haspopup="dialog"]').trigger('click')
    await flush()
    const calendar = document.body.querySelector<HTMLElement>('[data-floating-panel="dialog"]')!
    expect(calendar.querySelector('[aria-label="Menit"]')?.textContent?.trim()).toBe('07')
    for (const [label, value] of [['Jam', '23'], ['Menit', '55']]) {
      calendar.querySelector<HTMLElement>(`[role="combobox"][aria-label="${label}"]`)!.click()
      await flush()
      const options = document.querySelectorAll<HTMLButtonElement>('[role="option"]')
      const option = Array.from(options).find(item => item.textContent?.trim() === value)!
      option.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      option.click()
      await flush()
      expect(calendar.isConnected).toBe(true)
    }
    expect(wrapper.emitted('update:modelValue')).toEqual([['2026-10-18 23:07'], ['2026-10-18 23:55']])
    wrapper.unmount()
  })

  it('teleports the calendar to document.body and uses a real width class', async () => {
    const wrapper = mount(UiDatePicker, {
      props: { modelValue: '' },
      attachTo: document.body,
    })

    await wrapper.get('[aria-haspopup="dialog"]').trigger('click')
    await flush()

    const panel = document.body.querySelector('[data-floating-panel="dialog"]') as HTMLElement | null
    expect(panel).not.toBeNull()
    expect(panel?.className).toContain('w-[19rem]')
    expect(panel?.className).not.toContain('w-76')
    expect(wrapper.element.contains(panel)).toBe(false)

    wrapper.unmount()
  })
})
