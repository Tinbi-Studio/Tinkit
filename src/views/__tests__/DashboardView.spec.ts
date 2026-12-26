import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatIDR } from '@/data/products'
import { useOrderStore } from '@/stores/orders'
import DashboardView from '../DashboardView.vue'

function dashboard() {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  return mount(DashboardView, {
    global: { plugins: [createPinia()], stubs: { RouterLink: RouterLinkStub, teleport: true } },
  })
}

afterEach(() => { vi.unstubAllGlobals() })

describe('dashboard payments', () => {
  it('keeps the hero, chart and report in sync when filtering and refunding', async () => {
    const view = dashboard()
    const store = useOrderStore()
    const figure = () => view.get('.metric-hero [aria-hidden]').text()
    const chart = () => view.get('input[type=range]')
    expect(chart().attributes('aria-valuetext')).toContain(figure())
    await view.get('[aria-label="Periode"] button').trigger('click')
    const paid = store.orders.filter(order => order.date >= '2026-10-21' && order.payment === 'Paid')
    const total = paid.reduce((sum, order) => sum + order.total, 0)
    expect(figure()).toBe(formatIDR(total))
    expect(chart().attributes('max')).toBe('6')
    expect(Number(view.get('[role=progressbar]').attributes('aria-valuenow'))).toBeCloseTo(total / 31_500_000 * 100)
    paid[0].refundAmount = 100_000
    await nextTick()
    expect(figure()).toBe(formatIDR(total - 100_000))
    expect(chart().attributes('aria-valuetext')).toContain(figure())
    await view.get('.summary button').trigger('click')
    expect(view.get('[role=dialog] tbody tr:last-child td:last-child').text()).toBe(figure())
    view.unmount()
  })

  it('handles an empty period and keyboard inspection of daily bars', async () => {
    const view = dashboard()
    useOrderStore().orders = []
    await view.get('[aria-label="Tampilan grafik"] button:last-child').trigger('click')
    await view.get('input[type=range]').setValue('2')
    expect(view.get('input[type=range]').attributes('aria-valuetext')).toBe('14 Oktober, ' + formatIDR(0))
    expect(view.get('[role=progressbar]').attributes('aria-valuenow')).toBe('0')
    expect(view.get('.orders tbody').text()).toContain('Tidak ada pesanan')
    view.unmount()
  })
})
