import { describe, expect, it } from 'vitest'
import { findPage, pages } from '../navigation'

describe('sidebar navigation', () => {
  it('keeps each destination searchable exactly once, including submenu links', () => {
    expect(new Set(pages.map(page => page.to)).size).toBe(pages.length)
    for (const page of pages) expect(findPage(page.to)).toBe(page)
    expect(pages.filter(page => page.parent === 'Proyek').map(page => page.to))
      .toEqual(['/kanban', '/calendar', '/project-wizard'])
  })

  it.each([
    ['/products/new/', 'Tambah produk'],
    ['/products/123/edit', 'Daftar produk'],
    ['/mail/compose', 'Tulis email'],
    ['/mail/123', 'Email'],
    ['/error/500', 'Halaman kesalahan'],
  ])('selects the right submenu link for %s', (path, label) => {
    expect(findPage(path)?.label).toBe(label)
  })
})
