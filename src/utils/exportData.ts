import tinkitSymbol from '@/assets/brand/tinkit-symbol-ink.png?inline'

export interface ExportColumn<T = Record<string, any>> {
  key: string
  label: string
  value?: (row: T) => unknown
}

function resolveExportValue<T extends Record<string, any>>(col: ExportColumn<T>, row: T): unknown {
  return col.value ? col.value(row) : row[col.key]
}

export function csvCell(value: unknown): string {
  let text = String(value ?? '')
  if (typeof value === 'string' && /^\s*[=+@-]/.test(text)) text = "'" + text
  return '"' + text.replace(/"/g, '""') + '"'
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * 1. Export data to CSV (.csv) with UTF-8 BOM so Excel opens Indonesian characters cleanly
 */
export function exportToCSV<T extends Record<string, any>>(
  columns: ExportColumn<T>[],
  rows: T[],
  filename = 'tinkit-export',
) {
  if (!rows.length) return

  const headerLine = columns.map(c => csvCell(c.label)).join(',')
  const dataLines = rows.map(row => columns.map(col => csvCell(resolveExportValue(col, row))).join(','))

  const csvString = '\uFEFF' + [headerLine, ...dataLines].join('\r\n')
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, `${filename}-${formatTimestamp()}.csv`)
}

export async function exportToXLSX<T extends Record<string, any>>(
  columns: ExportColumn<T>[],
  rows: T[],
  options?: {
    filename?: string
    sheetName?: string
    title?: string
  },
) {
  if (!rows.length) return

  const { default: writeWorkbook } = await import('write-excel-file/browser')
  const blob = await writeWorkbook([
    [{ value: options?.title ?? 'Tinkit', fontWeight: 'bold', columnSpan: columns.length }],
    columns.map(col => ({ value: col.label, backgroundColor: '#222831', textColor: '#FFFFFF' })),
    ...rows.map(row => columns.map(col => {
      const value = resolveExportValue(col, row)
      return typeof value === 'number' && Number.isFinite(value) ? value : String(value ?? '')
    })),
  ], {
    sheet: options?.sheetName ?? 'Data Export',
    columns: columns.map(() => ({ width: 24 })),
  }).toBlob()
  triggerDownload(blob, (options?.filename ?? 'tinkit-data') + '-' + formatTimestamp() + '.xlsx')
}

/**
 * 3. Export data to PDF (Opens a clean, print-ready Enterprise PDF Report view & triggers Save as PDF)
 */
export function exportToPDF<T extends Record<string, any>>(
  columns: ExportColumn<T>[],
  rows: T[],
  options?: {
    title?: string
    subtitle?: string
  },
) {
  if (!rows.length) return

  const title = options?.title ?? 'Tinkit Enterprise Data Report'
  const subtitle =
    options?.subtitle ??
    `Dicetak pada ${new Date().toLocaleString('id-ID')} • Total ${rows.length} baris data`

  const theadHtml = columns
    .map((c) => `<th>${escapeHtml(c.label)}</th>`)
    .join('')

  const tbodyHtml = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((c) => `<td>${escapeHtml(resolveExportValue(c, row))}</td>`)
          .join('')}</tr>`,
    )
    .join('')

  const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; font-family: system-ui, sans-serif; }
    body { margin: 0; color: #222831; background: #fff; font-size: 12px; }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #222831; padding-bottom: 12px; margin-bottom: 16px; }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-symbol { width: 46px; height: 28px; object-fit: contain; }
    h1 { margin: 0; font-size: 18px; font-weight: 700; color: #222831; }
    p.sub { margin: 3px 0 0; font-size: 11px; color: #6d728a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #f3f4f8; color: #222831; text-transform: uppercase; font-size: 10.5px; letter-spacing: 0.05em; font-weight: 700; text-align: left; padding: 9px 10px; border-bottom: 1.5px solid #d8dae5; }
    td { padding: 8px 10px; border-bottom: 1px solid #eceef4; color: #3b4056; font-size: 11.5px; }
    tr:nth-child(even) td { background: #fafafd; }
    .footer { margin-top: 16px; font-size: 11px; color: #56606d; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <img class="brand-symbol" src="${tinkitSymbol}" alt="" />
      <div>
        <h1>${escapeHtml(title)}</h1>
        <p class="sub">${escapeHtml(subtitle)}</p>
      </div>
    </div>
    <div style="text-align:right;font-size:11px;color:#6d728a;">
      <strong>Tinkit Workspace</strong><br/>CONFIDENTIAL REPORT
    </div>
  </div>
  <table>
    <thead><tr>${theadHtml}</tr></thead>
    <tbody>${tbodyHtml}</tbody>
  </table>
  <div class="footer">
    <span>Generated by Tinkit Enterprise UI</span>
    <span>Total Records: ${rows.length}</span>
  </div>
</body>
</html>`

  const printWin = window.open('', '_blank', 'width=1024,height=768')
  if (!printWin) return false
  const doc = new DOMParser().parseFromString(htmlDoc, 'text/html')
  printWin.document.replaceChild(printWin.document.importNode(doc.documentElement, true), printWin.document.documentElement)
  printWin.print()
  return true
}

function formatTimestamp(): string {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
