import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useToastStore } from '@/stores/toast'
import UiChatMessage from '../UiChatMessage.vue'
import UiToastContainer from '../UiToastContainer.vue'

afterEach(() => {
  vi.useRealTimers()
})

describe('chat messages', () => {
  it('keeps message text intact and exposes delivery changes without an author', async () => {
    const view = mount(UiChatMessage, {
      props: { content: 'Pesan\n<b>baru</b>', status: 'sending', timestamp: '11:03' },
    })
    expect(view.get('.bubble').text()).toBe('Pesan\n<b>baru</b>')
    expect(view.find('b').exists()).toBe(false)
    expect(view.text()).toContain('Mengirim')
    await view.setProps({ status: 'delivered' })
    expect(view.text()).toContain('Tersampaikan')
    expect(view.text()).not.toContain('Mengirim')
    expect(view.text()).toContain('11:03')
    view.unmount()
  })

  it('lets a custom footer replace the status and renders system notes separately', async () => {
    const view = mount(UiChatMessage, {
      props: { status: 'read', content: 'Pesan' },
      slots: { footer: 'Detail pengiriman' },
    })
    expect(view.text()).toContain('Detail pengiriman')
    expect(view.text()).not.toContain('Dibaca')
    await view.setProps({ role: 'system', content: 'Hari ini' })
    expect(view.text()).toBe('Hari ini')
    expect(view.find('.bubble').exists()).toBe(false)
    view.unmount()
  })
})

describe('toast notifications', () => {
  it('announces each variant and keeps persistent items until individually dismissed', async () => {
    vi.useFakeTimers()
    const pinia = createPinia()
    const store = useToastStore(pinia)
    const view = mount(UiToastContainer, { global: { plugins: [pinia] } })
    store.info('Pesan masuk')
    store.error('Koneksi terputus', 'Coba lagi', 0)
    store.warning('Hampir penuh')
    store.success('Berhasil disimpan')
    store.primary('Tema diterapkan')
    await nextTick()
    expect(view.get('[role="region"]').attributes('aria-live')).toBe('polite')
    expect(view.findAll('.toast')).toHaveLength(5)
    await vi.advanceTimersByTimeAsync(4000)
    expect(view.findAll('.toast')).toHaveLength(1)
    expect(view.text()).toContain('Koneksi terputus')
    await view.get('button[aria-label="Tutup notifikasi"]').trigger('click')
    expect(store.toasts).toHaveLength(0)
    view.unmount()
  })
})
