import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import UiAlert from '../UiAlert.vue'
import UiInput from '../UiInput.vue'
import UiTextarea from '../UiTextarea.vue'
import UiDataTable from '../UiDataTable.vue'
import UiModal from '../UiModal.vue'
import UiRichEditor from '../UiRichEditor.vue'
import { csvCell } from '@/utils/exportData'
import { sanitizeRichText } from '@/utils/richText'

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

describe('admin forms', () => {
  it('reserves default alert icons for status and supports explicit overrides', async () => {
    const view = mount(UiAlert)
    expect(view.find('svg').exists()).toBe(false)
    await view.setProps({ variant: 'warning' })
    expect(view.find('[role=alert] svg').exists()).toBe(true)
    await view.setProps({ showIcon: false })
    expect(view.find('svg').exists()).toBe(false)
    view.unmount()
  })

  for (const field of [UiInput, UiTextarea]) {
    it('forwards native attributes, links errors and preserves wrapper classes on ' + field.__name, () => {
      const view = mount(field, {
        props: { label: 'Nama', error: 'Isi nama', id: 'nama' },
        attrs: { class: 'col-span-2', required: true, name: 'customer', 'aria-describedby': 'intro' },
      })
      const input = view.get('input,textarea')
      expect(view.classes()).toContain('col-span-2')
      expect(view.get('label').attributes('for')).toBe(input.attributes('id'))
      expect(input.attributes('name')).toBe('customer')
      expect(input.attributes('required')).toBeDefined()
      expect(input.attributes('aria-invalid')).toBe('true')
      expect(input.attributes('aria-describedby')).toBe('intro ' + view.get('[role=alert]').attributes('id'))
      view.unmount()
    })
  }

  it('dismisses only the top dialog and restores focus and scrolling', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const first = mount(UiModal, { props: { modelValue: true, title: 'Pesanan' } })
    await nextTick()
    const root = document.querySelector('[role=dialog]')
    expect(document.activeElement).toBe(root)
    const second = mount(UiModal, { props: { modelValue: true, title: 'Konfirmasi' } })
    await nextTick()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    expect(second.emitted('update:modelValue')).toEqual([[false]])
    expect(first.emitted('update:modelValue')).toBeUndefined()
    second.unmount()
    expect(document.activeElement).toBe(root)
    expect(document.body.style.overflow).toBe('hidden')
    first.unmount()
    expect(document.activeElement).toBe(trigger)
    expect(document.body.style.overflow).toBe('')
  })
})

describe('admin table', () => {
  const columns = [{ key: 'name', label: 'Nama', sortable: true }]
  it('keeps selection on the correct object across sorting and pages without ids', async () => {
    const items = [{ name: 'C' }, { name: 'B' }, { name: 'A' }]
    const table = mount(UiDataTable, { props: { columns, items, initialPageSize: 2 } })
    await table.get('[aria-label="Next page"]').trigger('click')
    await table.get('tbody input').setValue(true)
    expect(table.emitted('selection-change')?.at(-1)).toEqual([[items[2]]])
    await table.get('thead button').trigger('click')
    expect(table.get('th[aria-sort]').attributes('aria-sort')).toBe('ascending')
    expect((table.get('tbody input').element as HTMLInputElement).checked).toBe(true)
    expect((table.get('thead input').element as HTMLInputElement).indeterminate).toBe(true)
    await table.get('[aria-label="Next page"]').trigger('click')
    await table.setProps({ items: items.slice(0, 2) })
    expect(table.findAll('tbody tr')).toHaveLength(2)
    expect(table.emitted('selection-change')?.at(-1)).toEqual([[]])
    table.unmount()
  })

  it('only offers deletion when the consumer handles it', async () => {
    const items = [{ id: 1, name: 'A' }]
    const table = mount(UiDataTable, { props: { columns, items } })
    await table.get('tbody input').setValue(true)
    expect(table.text()).not.toContain('Hapus Pilihan')
    const onBulkDelete = vi.fn()
    await table.setProps({ onBulkDelete })
    await table.get('button.text-error').trigger('click')
    expect(onBulkDelete).toHaveBeenCalledExactlyOnceWith(items)
    table.unmount()
  })

  it('distinguishes loading, error, empty and filtered results with bounded pagination', async () => {
    const items = Array.from({ length: 500 }, (_, id) => ({ id, name: 'A' }))
    const table = mount(UiDataTable, { props: { columns, items, loading: true } })
    expect(table.get('[role=status]').text()).toContain('Memuat')
    await table.setProps({ loading: false, error: 'Koneksi gagal' })
    expect(table.get('[role=alert]').text()).toBe('Koneksi gagal')
    await table.setProps({ error: '' })
    expect(table.findAll('button').length).toBeLessThan(20)
    await table.get('input[type=search]').setValue('tidak cocok')
    expect(table.text()).toContain('Hapus pencarian')
    await table.get('tbody button').trigger('click')
    expect(table.findAll('tbody tr')).toHaveLength(5)
    await table.setProps({ items: [] })
    expect(table.text()).toContain('Belum ada data')
    table.unmount()
  })
})

describe('content and exports', () => {
  it('keeps rich formatting while removing active content', async () => {
    const html = '<p style="text-align: center;"><strong>Nama</strong><img src=x onerror="alert(1)"></p>'
    const view = mount(UiRichEditor, { props: { modelValue: html } })
    expect(view.find('strong').exists()).toBe(true)
    expect(view.find('img').exists()).toBe(false)
    await view.get('button[title*="HTML"]').trigger('click')
    await view.get('textarea').setValue('<a href="javascript:void(0)">test</a>')
    expect(view.emitted('update:modelValue')?.at(-1)).toEqual(['<a>test</a>'])
    expect(sanitizeRichText('<p style="position:fixed">OK</p>')).toBe('<p>OK</p>')
    view.unmount()
  })

  it('escapes formula-like CSV text and embedded quotes while retaining negative numbers', () => {
    expect(csvCell(' =1+1')).toBe('"\' =1+1"')
    expect(csvCell('a"b')).toBe('"a""b"')
    expect(csvCell(-42)).toBe('"-42"')
  })
})
