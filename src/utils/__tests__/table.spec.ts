import { beforeEach, describe, expect, it } from 'vitest'
import type { TableColumn, TableFilterConfig, TableSortOption } from '@/types/table'
import {
  applySubsetRowOrder,
  clearTablePreferences,
  createStaleGuard,
  filterTableRows,
  formatSortSummary,
  getActiveFilterChips,
  loadTablePreferences,
  reconcileColumnPreferences,
  saveTablePreferences,
  sortTableRows,
} from '@/utils/table'

describe('table sorting and comparator engine', () => {
  it('sorts natural invoice numbers, raw numbers, stock zero, cross-month dates, and places empty values last in both directions', () => {
    const rows = [
      { id: 'INV-10', price: 12000, stock: 10, date: '2026-10-02' },
      { id: 'INV-2', price: 900, stock: 0, date: '2026-09-29' },
      { id: 'INV-1', price: null as number | null, stock: 2, date: '' },
      { id: 'INV-3', price: 0, stock: null as number | null, date: '2026-11-05' },
    ]
    const snapshot = JSON.stringify(rows)

    const descriptors: Record<string, TableSortOption<(typeof rows)[number]>> = {
      id: { key: 'id', label: 'Faktur', sortType: 'text' },
      price: { key: 'price', label: 'Harga', sortType: 'number' },
      stock: { key: 'stock', label: 'Stok', sortType: 'number' },
      date: { key: 'date', label: 'Tanggal', sortType: 'date' },
    }

    expect(sortTableRows(rows, [{ key: 'id', direction: 'asc' }], descriptors).map((r) => r.id)).toEqual([
      'INV-1',
      'INV-2',
      'INV-3',
      'INV-10',
    ])
    expect(sortTableRows(rows, [{ key: 'id', direction: 'desc' }], descriptors).map((r) => r.id)).toEqual([
      'INV-10',
      'INV-3',
      'INV-2',
      'INV-1',
    ])

    // Number: 0 < 900 < 12000, null always last in both asc and desc.
    expect(sortTableRows(rows, [{ key: 'price', direction: 'asc' }], descriptors).map((r) => r.price)).toEqual([
      0,
      900,
      12000,
      null,
    ])
    expect(sortTableRows(rows, [{ key: 'price', direction: 'desc' }], descriptors).map((r) => r.price)).toEqual([
      12000,
      900,
      0,
      null,
    ])

    // Stock: 0 before 2 and 10, null last in both directions.
    expect(sortTableRows(rows, [{ key: 'stock', direction: 'asc' }], descriptors).map((r) => r.stock)).toEqual([
      0,
      2,
      10,
      null,
    ])
    expect(sortTableRows(rows, [{ key: 'stock', direction: 'desc' }], descriptors).map((r) => r.stock)).toEqual([
      10,
      2,
      0,
      null,
    ])

    // Cross-month dates with empty string always at the end.
    expect(sortTableRows(rows, [{ key: 'date', direction: 'asc' }], descriptors).map((r) => r.date)).toEqual([
      '2026-09-29',
      '2026-10-02',
      '2026-11-05',
      '',
    ])
    expect(sortTableRows(rows, [{ key: 'date', direction: 'desc' }], descriptors).map((r) => r.date)).toEqual([
      '2026-11-05',
      '2026-10-02',
      '2026-09-29',
      '',
    ])

    // Source array must never be mutated.
    expect(JSON.stringify(rows)).toBe(snapshot)
  })

  it('breaks ties across multiple criteria and preserves source order stably when all criteria match', () => {
    const orders = [
      { id: 'ORD-A', date: '2026-10-15', total: 90_000 },
      { id: 'ORD-B', date: '2026-10-15', total: 120_000 },
      { id: 'ORD-C', date: '2026-10-16', total: 80_000 },
      { id: 'ORD-D', date: '2026-10-15', total: 120_000 },
    ]
    const descriptors: Record<string, TableSortOption<(typeof orders)[number]>> = {
      date: { key: 'date', label: 'Tanggal', sortType: 'date' },
      total: { key: 'total', label: 'Total', sortType: 'number' },
    }

    const sorted = sortTableRows(
      orders,
      [
        { key: 'date', direction: 'desc' },
        { key: 'total', direction: 'desc' },
      ],
      descriptors,
    )

    expect(sorted.map((o) => o.id)).toEqual(['ORD-C', 'ORD-B', 'ORD-D', 'ORD-A'])
    expect(
      formatSortSummary(
        [
          { key: 'date', direction: 'desc' },
          { key: 'total', direction: 'desc' },
        ],
        descriptors,
      ),
    ).toBe('Tanggal terbaru · Total terbesar')
  })

  it('orders status priorities according to explicit business rank', () => {
    const tasks = [
      { id: 1, priority: 'Low' },
      { id: 2, priority: 'Urgent' },
      { id: 3, priority: 'High' },
      { id: 4, priority: '' },
    ]
    const descriptors: Record<string, TableSortOption<(typeof tasks)[number]>> = {
      priority: {
        key: 'priority',
        label: 'Prioritas',
        sortType: 'status',
        statusOrder: { Urgent: 0, High: 1, Medium: 2, Low: 3 },
      },
    }

    expect(sortTableRows(tasks, [{ key: 'priority', direction: 'asc' }], descriptors).map((t) => t.id)).toEqual([
      2, 3, 1, 4,
    ])
  })
})

describe('table filters, column preferences, and stale response guard', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('filters select, number-range (including zero), and date-range values and builds removable chips', () => {
    const items = [
      { id: 1, category: 'Audio', stock: 0, date: '2026-10-01' },
      { id: 2, category: 'Audio', stock: 15, date: '2026-10-15' },
      { id: 3, category: 'Displays', stock: 50, date: '2026-11-02' },
    ]
    const configs: TableFilterConfig<(typeof items)[number]>[] = [
      {
        key: 'category',
        label: 'Kategori',
        type: 'select',
        options: [
          { label: 'Audio', value: 'Audio' },
          { label: 'Displays', value: 'Displays' },
        ],
      },
      { key: 'stock', label: 'Stok', type: 'number-range' },
      { key: 'date', label: 'Tanggal', type: 'date-range' },
    ]

    const values = {
      category: 'Audio',
      stock: { min: '0', max: '10' },
      date: { min: '2026-10-01', max: '2026-10-31' },
    }
    expect(filterTableRows(items, values, configs).map((i) => i.id)).toEqual([1])
    expect(getActiveFilterChips(values, configs)).toHaveLength(3)
  })

  it('reconciles persisted preferences against schema changes, ignores obsolete columns, and guards minimum visibility', () => {
    const columns: TableColumn[] = [
      { key: 'name', label: 'Produk', hideable: false },
      { key: 'stock', label: 'Stok' },
      { key: 'rating', label: 'Rating' },
      { key: 'createdAt', label: 'Dibuat' },
      { key: 'actions', label: 'Aksi', pinned: 'right' },
    ]

    saveTablePreferences('products-test', {
      columnOrder: ['stock', 'obsoleteCol', 'name', 'actions'],
      hiddenColumns: ['rating', 'name', 'obsoleteCol'],
      pageSize: 10,
    })

    const loaded = loadTablePreferences('products-test', columns)
    expect(loaded.order).toEqual(['stock', 'name', 'rating', 'createdAt', 'actions'])
    expect(loaded.hidden).toEqual(['rating'])
    expect(loaded.pageSize).toBe(10)

    // Hiding every column keeps at least one data column visible.
    const allHidden = reconcileColumnPreferences(
      [
        { key: 'a', label: 'A' },
        { key: 'b', label: 'B' },
      ],
      { version: 1, columnOrder: ['a', 'b'], hiddenColumns: ['a', 'b'] },
    )
    expect(allHidden.hidden).toEqual(['b'])

    // Corrupt storage falls back cleanly.
    window.localStorage.setItem('tinkit:table:v1:broken', '{not-json')
    const fallback = loadTablePreferences('broken', columns)
    expect(fallback.order).toEqual(['name', 'stock', 'rating', 'createdAt', 'actions'])

    clearTablePreferences('products-test')
  })

  it('ignores stale out-of-order server responses with createStaleGuard', () => {
    const guard = createStaleGuard()
    const first = guard.next()
    const second = guard.next()

    expect(guard.isCurrent(first)).toBe(false)
    expect(guard.isCurrent(second)).toBe(true)
  })

  it('reorders only the visible subset slots while keeping hidden rows in place', () => {
    const all = [
      { id: 'A', group: 'x' },
      { id: 'B', group: 'y' },
      { id: 'C', group: 'x' },
      { id: 'D', group: 'y' },
      { id: 'E', group: 'x' },
    ]
    const next = applySubsetRowOrder(all, ['E', 'A', 'C'], (item) => item.id)
    expect(next.map((item) => item.id)).toEqual(['E', 'B', 'A', 'D', 'C'])
  })
})
