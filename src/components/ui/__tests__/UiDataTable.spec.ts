import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiDataTable from '@/components/ui/UiDataTable.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import * as exportData from '@/utils/exportData'
import type { TableColumn, TableFilterConfig, TableSortOption } from '@/types/table'

interface OrderRow {
  id: string
  date: string
  customer: string
  total: number
  status: string
}

const sampleOrders: OrderRow[] = [
  { id: 'INV-2', date: '2026-10-15', customer: 'Budi', total: 90_000, status: 'Processing' },
  { id: 'INV-10', date: '2026-10-15', customer: 'Ani', total: 120_000, status: 'Completed' },
  { id: 'INV-1', date: '2026-10-16', customer: 'Citra', total: 75_000, status: 'Shipped' },
  { id: 'INV-3', date: '2026-10-12', customer: 'Deni', total: 200_000, status: 'Completed' },
  { id: 'INV-4', date: '2026-10-18', customer: 'Eka', total: 50_000, status: 'Processing' },
  { id: 'INV-5', date: '2026-10-15', customer: 'Fani', total: 150_000, status: 'Shipped' },
]

const orderColumns: TableColumn[] = [
  { key: 'id', label: 'Faktur', sortable: true, sortType: 'text', hideable: false },
  { key: 'customer', label: 'Pelanggan', sortable: true, sortType: 'text' },
  { key: 'total', label: 'Total', sortable: true, sortType: 'number', align: 'right' },
  { key: 'status', label: 'Status', sortable: true, sortType: 'text' },
  { key: 'actions', label: 'Aksi', pinned: 'right', exportable: false },
]

const orderExtraSort: TableSortOption[] = [
  { key: 'date', label: 'Tanggal', sortType: 'date', ascLabel: 'Tanggal terlama', descLabel: 'Tanggal terbaru' },
]

const orderFilters: TableFilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'Processing', value: 'Processing' },
      { label: 'Shipped', value: 'Shipped' },
      { label: 'Completed', value: 'Completed' },
    ],
  },
]

describe('UiDataTable P0/P1/P2 interactions', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    document.body.replaceChildren()
  })

  it('replaces decorative loading placeholders with rows when loading finishes', async () => {
    const wrapper = mount(UiDataTable, {
      props: { columns: orderColumns, items: sampleOrders, loading: true },
    })
    expect(wrapper.get('[role="status"]').text()).toContain('Memuat data')
    expect(wrapper.getComponent(UiSkeleton).attributes('aria-hidden')).toBe('true')
    await wrapper.setProps({ loading: false })
    expect(wrapper.findComponent(UiSkeleton).exists()).toBe(false)
    expect(wrapper.get('tbody').text()).toContain('Budi')
    wrapper.unmount()
  })

  it('keeps selected IDs from page 2 across multi-column sorting, resets cleanly, and exports full sorted results without actions', async () => {
    const csvSpy = vi.spyOn(exportData, 'exportToCSV').mockImplementation(() => {})

    const wrapper = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: orderColumns,
        items: sampleOrders,
        extraSortOptions: orderExtraSort,
        initialPageSize: 3,
        pageSizeOptions: [3, 6],
        exportTitle: 'Pesanan Uji',
      },
    })

    // Navigate to page 2 and select 2 rows (INV-3 and INV-4).
    await wrapper.get('[aria-label="Next page"]').trigger('click')
    const checkboxes = wrapper.findAll('tbody input[type="checkbox"]')
    await checkboxes[0].setValue(true)
    await checkboxes[1].setValue(true)
    expect(wrapper.emitted('selection-change')?.at(-1)?.[0]).toEqual([
      sampleOrders[3],
      sampleOrders[4],
    ])

    // Open Urutkan panel -> Date desc, then add Total desc -> Terapkan.
    const sortTrigger = wrapper.get('button[aria-label^="Urutkan"]')
    await sortTrigger.trigger('click')
    await nextTick()

    const dialog = document.body.querySelector('[role="dialog"][aria-label="Atur urutan data"]')!

    async function pickUiSelect(comboboxLabel: string, optionText: string) {
      const combobox = dialog.querySelector(`[role="combobox"][aria-label="${comboboxLabel}"]`) as HTMLElement
      combobox.click()
      await nextTick()
      await nextTick()
      const listbox = document.body.querySelector('[data-floating-panel="listbox"]')!
      const option = Array.from(listbox.querySelectorAll('button[role="option"]')).find(
        (btn) => btn.textContent?.trim() === optionText,
      ) as HTMLButtonElement
      option.click()
      await nextTick()
      await nextTick()
    }

    await pickUiSelect('Kolom urutan ke-1', 'Tanggal')
    await pickUiSelect('Arah urutan ke-1', 'Tanggal terbaru')

    const addRuleBtn = Array.from(dialog.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tambah aturan'),
    ) as HTMLButtonElement
    addRuleBtn.click()
    await nextTick()

    await pickUiSelect('Kolom urutan ke-2', 'Total')
    await pickUiSelect('Arah urutan ke-2', 'terbesar')

    const applyBtn = Array.from(dialog.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Terapkan',
    ) as HTMLButtonElement
    applyBtn.click()
    await nextTick()

    // Back on page 1, focus restored, summary shows both rules, and INV-4 (2026-10-18) is first.
    expect(wrapper.text()).toContain('Tanggal terbaru · Total terbesar')
    expect(wrapper.get('button[aria-current="page"]').text()).toBe('1')
    const visibleRowIds = wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[1].text())
    expect(visibleRowIds).toEqual(['INV-4', 'INV-1', 'INV-5'])
    // INV-4 is selected on page 1 while INV-3 remains selected on page 2.
    expect(wrapper.text()).toContain('2 terpilih')

    // Export CSV exports ALL 6 rows in sorted order (same-date 2026-10-15: 150k > 120k > 90k) and excludes actions.
    const exportTrigger = wrapper.get('button[aria-label="Ekspor"]')
    await exportTrigger.trigger('click')
    await nextTick()
    const exportDialog = document.body.querySelector('[role="dialog"][aria-label="Ekspor data"]')!
    const csvBtn = Array.from(exportDialog.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'CSV',
    ) as HTMLButtonElement
    csvBtn.click()
    await nextTick()

    expect(csvSpy).toHaveBeenCalledTimes(1)
    const [exportedCols, exportedRows] = csvSpy.mock.calls[0]
    expect(exportedCols.map((c) => c.key)).toEqual(['id', 'customer', 'total', 'status'])
    expect(exportedRows.map((r) => r.id)).toEqual(['INV-4', 'INV-1', 'INV-5', 'INV-10', 'INV-2', 'INV-3'])

    // Reset sort restores source order without clearing selection.
    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset urutan'))!
    await resetBtn.trigger('click')
    await nextTick()
    expect(wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[1].text())).toEqual([
      'INV-2',
      'INV-10',
      'INV-1',
    ])
    expect(wrapper.text()).toContain('2 terpilih')

    wrapper.unmount()
  })

  it('persists column order and visibility preferences, recovers them on remount, and guards hidden selected rows on bulk delete', async () => {
    const onBulkDelete = vi.fn()
    const wrapper = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: orderColumns,
        items: sampleOrders,
        filters: orderFilters,
        preferencesKey: 'orders-spec',
        initialPageSize: 6,
        pageSizeOptions: [3, 6],
        onBulkDelete,
      },
    })

    // Open Kolom panel, hide Status, move Total left before Pelanggan.
    const colTrigger = wrapper.get('button[aria-label="Kolom"]')
    await colTrigger.trigger('click')
    await nextTick()

    const colDialog = document.body.querySelector('[role="dialog"][aria-label="Atur kolom tabel"]')!
    const hideStatus = colDialog.querySelector(
      'input[aria-label="Tampilkan kolom Status"]',
    ) as HTMLInputElement
    hideStatus.checked = false
    hideStatus.dispatchEvent(new Event('change'))
    await nextTick()

    const moveTotalLeft = colDialog.querySelector(
      'button[aria-label="Pindahkan kolom Total ke kiri"]',
    ) as HTMLButtonElement
    moveTotalLeft.click()
    await nextTick()

    const headersAfter = wrapper.findAll('thead th').map((th) => th.text().trim()).filter(Boolean)
    expect(headersAfter).toEqual(['Faktur', 'Total', 'Pelanggan', 'Aksi'])

    // Remount with same preferencesKey restores saved column order and visibility.
    wrapper.unmount()
    const remounted = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: orderColumns,
        items: sampleOrders,
        filters: orderFilters,
        preferencesKey: 'orders-spec',
        initialPageSize: 6,
        pageSizeOptions: [3, 6],
        onBulkDelete,
      },
    })
    const recoveredHeaders = remounted.findAll('thead th').map((th) => th.text().trim()).filter(Boolean)
    expect(recoveredHeaders).toEqual(['Faktur', 'Total', 'Pelanggan', 'Aksi'])

    // Select Budi (INV-2) and Ani (INV-10), then search "Budi" so Ani is hidden.
    const rowBoxes = remounted.findAll('tbody input[type="checkbox"]')
    await rowBoxes[0].setValue(true)
    await rowBoxes[1].setValue(true)
    await remounted.get('input[type="search"]').setValue('Budi')
    await nextTick()

    expect(remounted.text()).toContain('1 tampil, 1 tersembunyi oleh filter')

    await remounted.get('button.text-error').trigger('click')
    await nextTick()

    // Explicit scope confirmation dialog prevents silent deletion of hidden selected rows.
    const confirmDialog = document.body.querySelector('[role="dialog"]')!
    expect(confirmDialog.textContent).toContain('Konfirmasi cakupan penghapusan')
    const deleteVisibleOnly = Array.from(confirmDialog.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Hapus yang tampil (1)'),
    ) as HTMLButtonElement
    deleteVisibleOnly.click()
    await nextTick()

    expect(onBulkDelete).toHaveBeenCalledExactlyOnceWith([sampleOrders[0]])
    remounted.unmount()
  })

  it('supports manual row reordering with cancel, rollback on save failure, and retry', async () => {
    let shouldFail = true
    const onSaveOrder = vi.fn(async (_ids: PropertyKey[], _rows: Record<string, any>[]) => {
      if (shouldFail) throw new Error('Koneksi server terputus')
    })

    const rows = [
      { id: 'p-1', name: 'Produk A' },
      { id: 'p-2', name: 'Produk B' },
      { id: 'p-3', name: 'Produk C' },
    ]

    const wrapper = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: [{ key: 'name', label: 'Produk', sortable: true }],
        items: rows,
        selectable: false,
        manualReorder: true,
        onSaveOrder,
      },
    })

    // Sort first -> manual reorder should explain why it's blocked.
    await wrapper.get('thead button').trigger('click')
    await nextTick()
    const startBtn = wrapper.findAll('button').find((b) => b.text().includes('Susun baris'))!
    await startBtn.trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('pengurutan kolom')

    const prepareBtn = wrapper.findAll('button').find((b) =>
      b.text().includes('Siapkan daftar lengkap'),
    )!
    await prepareBtn.trigger('click')
    await nextTick()

    // Move row 3 up to row 2, then cancel -> restores original order.
    await wrapper.get('button[aria-label="Naikkan baris 3"]').trigger('click')
    await nextTick()
    expect(wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[1].text())).toEqual([
      'Produk A',
      'Produk C',
      'Produk B',
    ])

    const cancelBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Batal')!
    await cancelBtn.trigger('click')
    await nextTick()
    expect(wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[0].text())).toEqual([
      'Produk A',
      'Produk B',
      'Produk C',
    ])

    // Enter manual mode again, move row 3 to position 1 via position input, fail save -> rollback + retry succeeds.
    await wrapper.findAll('button').find((b) => b.text().includes('Susun baris'))!.trigger('click')
    await nextTick()
    const posInput = wrapper.get('input[aria-label="Posisi baris 3"]')
    await posInput.setValue('1')
    await posInput.trigger('change')
    await nextTick()

    const saveBtn = wrapper.findAll('button').find((b) => b.text().includes('Simpan urutan'))!
    await saveBtn.trigger('click')
    await nextTick()
    await nextTick()

    expect(wrapper.get('[role="alert"]').text()).toContain('Koneksi server terputus')
    // Preview rolled back to original order.
    expect(wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[1].text())).toEqual([
      'Produk A',
      'Produk B',
      'Produk C',
    ])

    shouldFail = false
    const retryBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Coba lagi')!
    await retryBtn.trigger('click')
    await nextTick()
    await nextTick()

    expect(onSaveOrder).toHaveBeenCalledTimes(2)
    expect(onSaveOrder.mock.calls[1][0]).toEqual(['p-3', 'p-1', 'p-2'])
    wrapper.unmount()
  })

  it('delegates pagination and sorting in server mode without client-side re-sorting', async () => {
    const serverPageRows = [
      { id: 'S-2', name: 'Zebra' },
      { id: 'S-1', name: 'Alpha' },
    ]
    const wrapper = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: [{ key: 'name', label: 'Nama', sortable: true }],
        items: serverPageRows,
        selectable: false,
        serverMode: true,
        totalItems: 20,
        initialPageSize: 2,
      },
    })

    // Click header sort -> emits query-change with requestId=1, does NOT re-sort current page locally.
    await wrapper.get('thead button').trigger('click')
    await nextTick()
    expect(wrapper.findAll('tbody tr').map((tr) => tr.text())).toEqual(['Zebra', 'Alpha'])
    const queries = wrapper.emitted('query-change')
    expect(queries?.length).toBeGreaterThanOrEqual(1)
    expect(queries!.at(-1)![0]).toMatchObject({
      page: 1,
      pageSize: 2,
      sort: [{ key: 'name', direction: 'asc' }],
      requestId: 1,
    })

    await wrapper.get('[aria-label="Next page"]').trigger('click')
    await nextTick()
    expect(wrapper.emitted('query-change')?.at(-1)?.[0]).toMatchObject({
      page: 2,
      requestId: 2,
    })

    wrapper.unmount()
  })

  it('supports direct draggable row ordering, keyboard arrow moves on the grip handle, and direct header column dragging', async () => {
    const rows = [
      { id: 'INV-1', customer: 'Ani', total: 100, status: 'Paid' },
      { id: 'INV-2', customer: 'Budi', total: 200, status: 'Pending' },
      { id: 'INV-3', customer: 'Citra', total: 300, status: 'Paid' },
    ]

    const wrapper = mount(UiDataTable, {
      attachTo: document.body,
      props: {
        columns: orderColumns,
        items: rows,
        draggableRows: true,
        selectable: true,
        initialPageSize: 5,
      },
    })

    // Drag row 0 onto row 2 -> emits reordered IDs ['INV-2', 'INV-3', 'INV-1'].
    const bodyRows = wrapper.findAll('tbody tr')
    expect(bodyRows[0].attributes('draggable')).toBe('true')
    await bodyRows[0].trigger('dragstart')
    await bodyRows[2].trigger('dragover')
    await bodyRows[2].trigger('drop')
    await nextTick()

    expect(wrapper.emitted('reorder')?.[0]?.[0]).toEqual(['INV-2', 'INV-3', 'INV-1'])

    // Keyboard ArrowUp on row 3's grip handle moves it up cleanly.
    const gripRow3 = wrapper.get('button[aria-label*="memindahkan baris 3"]')
    await gripRow3.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(wrapper.emitted('reorder')?.[1]?.[0]).toEqual(['INV-1', 'INV-3', 'INV-2'])

    // Direct column header drag moves Total before Pelanggan.
    const headers = wrapper.findAll('thead th')
    const totalTh = headers.find((th) => th.text().includes('Total'))!
    const customerTh = headers.find((th) => th.text().includes('Pelanggan'))!
    expect(totalTh.attributes('draggable')).toBe('true')

    await totalTh.trigger('dragstart')
    await customerTh.trigger('dragover')
    await customerTh.trigger('drop')
    await nextTick()

    const updatedHeaders = wrapper
      .findAll('thead th')
      .map((th) => th.text().trim())
      .filter((t) => t && t !== 'Urutan baris')
    expect(updatedHeaders).toEqual(['Faktur', 'Total', 'Pelanggan', 'Status', 'Aksi'])
    wrapper.unmount()
  })
})
