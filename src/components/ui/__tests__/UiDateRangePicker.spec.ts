import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiDateRangePicker from '../UiDateRangePicker.vue'

vi.mock('@/utils/gsap', () => ({
  animateDropdownIn: (_el: Element, done?: () => void) => done?.(),
  animateDropdownOut: (_el: Element, done?: () => void) => done?.(),
  animateTap: vi.fn(),
}))

enableAutoUnmount(afterEach)
afterEach(() => vi.useRealTimers())

async function openCalendar() {
  const wrapper = mount(UiDateRangePicker, {
    attachTo: document.body,
    props: { modelValue: { start: '2024-02-20', end: '2024-02-25' } },
  })
  await wrapper.get('[aria-haspopup="dialog"]').trigger('click')
  await nextTick()
  return wrapper
}

function button(name: string) {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'))
  const target = buttons.find(el => (el.getAttribute('aria-label') || el.textContent?.trim()) === name)
  if (!target) throw new Error('Missing button ' + name)
  return target
}

describe('UiDateRangePicker', () => {
  it('shows the entire leap month and orders reversed endpoints across months', async () => {
    const wrapper = await openCalendar()
    expect(button('1 Feb 2024').textContent).toBe('1')
    expect(document.querySelectorAll('[aria-pressed]').length).toBe(29)
    button('29 Feb 2024').click()
    await nextTick()
    expect(button('Terapkan').disabled).toBe(true)
    button('Bulan sebelumnya').click()
    await nextTick()
    button('31 Jan 2024').click()
    await nextTick()
    expect(wrapper.emitted('change')).toBeUndefined()
    button('Terapkan').click()
    expect(wrapper.emitted('update:modelValue')).toEqual([[{ start: '2024-01-31', end: '2024-02-29' }]])
  })

  it('counts today in the last seven days even at a year boundary', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 0, 3, 0, 10))
    const wrapper = await openCalendar()
    button('7 hari terakhir').click()
    await nextTick()
    button('Terapkan').click()
    expect(wrapper.emitted('change')).toEqual([[{ start: '2025-12-28', end: '2026-01-03' }]])
  })

  it('discards the draft on cancel and emits null only on clear', async () => {
    const wrapper = await openCalendar()
    button('1 Feb 2024').click()
    button('Batal').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(document.activeElement).toBe(wrapper.get('[aria-haspopup="dialog"]').element)
    await wrapper.get('[aria-label="Hapus rentang tanggal"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
  })
})
