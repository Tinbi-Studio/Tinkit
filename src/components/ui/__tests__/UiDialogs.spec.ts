import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiDrawer from '../UiDrawer.vue'
import UiConfirmDialog from '../UiConfirmDialog.vue'

vi.mock('@/utils/gsap', () => ({ animateTap: vi.fn() }))
enableAutoUnmount(afterEach)

describe('UiConfirmDialog', () => {
  it('focuses cancel and never confirms when dismissed with Escape', async () => {
    const wrapper = mount(UiConfirmDialog, {
      props: { modelValue: true, title: 'Hapus produk?', message: 'Produk akan dihapus.' },
    })
    await nextTick()
    expect(document.activeElement?.textContent?.trim()).toBe('Batal')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('confirm')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })

  it('fires confirm only on explicit approval', async () => {
    const wrapper = mount(UiConfirmDialog, {
      props: { modelValue: true, title: 'Hapus produk?', message: 'Produk akan dihapus.', danger: true },
    })
    document.querySelector<HTMLButtonElement>('[role="alertdialog"] .btn-error')!.click()
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })
})

describe('UiDrawer', () => {
  it('respects backdrop settings, locks scrolling and restores focus', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const wrapper = mount(UiDrawer, {
      props: { modelValue: true, title: 'Faktur', side: 'left', closeOnBackdrop: false },
    })
    await nextTick()
    const panel = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(document.activeElement).toBe(panel)
    expect(document.body.style.overflow).toBe('hidden')
    expect(panel.dataset.side).toBe('left')
    panel.parentElement!.click()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    panel.querySelector('button')!.click()
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    await wrapper.setProps({ modelValue: false })
    expect(document.activeElement).toBe(opener)
    expect(document.body.style.overflow).not.toBe('hidden')
    opener.remove()
  })
})
