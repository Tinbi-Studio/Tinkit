import type {
  ActiveSortDirection,
  TableColumn,
  TableFilterConfig,
  TableFilterRangeValue,
  TableFilterState,
  TablePreferences,
  TableSortOption,
  TableSortRule,
  TableSortType,
} from '@/types/table'

const TABLE_PREFS_VERSION = 1
const TABLE_PREFS_PREFIX = 'tinkit:table:v1:'

const idCollator = new Intl.Collator('id-ID', {
  numeric: true,
  sensitivity: 'base',
})

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'number') return Number.isNaN(value) || !Number.isFinite(value)
  if (typeof value === 'string') return value.trim().length === 0
  return false
}

function toNumberValue(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function toTimestampValue(value: unknown): number | null {
  if (value instanceof Date) {
    const ts = value.getTime()
    return Number.isFinite(ts) ? ts : null
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const isoDate = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (isoDate) {
      return Date.UTC(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]))
    }
    const parsed = Date.parse(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function normalizeSortValue(
  value: unknown,
  type: TableSortType | undefined,
  statusOrder?: Record<string, number>,
): { valid: boolean; kind: 'number' | 'text'; num?: number; text?: string } {
  if (isEmptyValue(value)) return { valid: false, kind: 'text' }

  if (type === 'number') {
    const num = toNumberValue(value)
    return num === null ? { valid: false, kind: 'number' } : { valid: true, kind: 'number', num }
  }

  if (type === 'date') {
    const ts = toTimestampValue(value)
    return ts === null ? { valid: false, kind: 'number' } : { valid: true, kind: 'number', num: ts }
  }

  if (type === 'status' && statusOrder) {
    const key = String(value).trim()
    if (Object.prototype.hasOwnProperty.call(statusOrder, key)) {
      return { valid: true, kind: 'number', num: statusOrder[key] }
    }
    return { valid: true, kind: 'text', text: key }
  }

  if (!type && typeof value === 'number') {
    return Number.isFinite(value)
      ? { valid: true, kind: 'number', num: value }
      : { valid: false, kind: 'number' }
  }

  if (!type && value instanceof Date) {
    const ts = value.getTime()
    return Number.isFinite(ts)
      ? { valid: true, kind: 'number', num: ts }
      : { valid: false, kind: 'number' }
  }

  return { valid: true, kind: 'text', text: String(value).trim() }
}

/**
 * Compares two row values according to column type while always keeping empty or invalid values last.
 */
export function compareTableValues(
  rawA: unknown,
  rawB: unknown,
  direction: ActiveSortDirection,
  type?: TableSortType,
  statusOrder?: Record<string, number>,
): number {
  const normA = normalizeSortValue(rawA, type, statusOrder)
  const normB = normalizeSortValue(rawB, type, statusOrder)

  if (!normA.valid && !normB.valid) return 0
  if (!normA.valid) return 1
  if (!normB.valid) return -1

  const multiplier = direction === 'asc' ? 1 : -1

  if (normA.kind === 'number' && normB.kind === 'number') {
    const diff = (normA.num ?? 0) - (normB.num ?? 0)
    return diff === 0 ? 0 : diff * multiplier
  }

  // Mapped status ranks precede unmapped status labels in ascending order.
  if (type === 'status' && normA.kind !== normB.kind) {
    return (normA.kind === 'number' ? -1 : 1) * multiplier
  }

  const cmp = idCollator.compare(
    normA.text ?? String(normA.num ?? ''),
    normB.text ?? String(normB.num ?? ''),
  )
  return cmp === 0 ? 0 : cmp * multiplier
}

export function sortTableRows<T extends Record<string, any>>(
  rows: readonly T[],
  rules: readonly TableSortRule[],
  descriptors: Record<string, TableSortOption<T>>,
): T[] {
  if (!rules.length || rows.length <= 1) return [...rows]

  const activeRules = rules.filter((rule) => rule.key && (rule.direction === 'asc' || rule.direction === 'desc'))
  if (!activeRules.length) return [...rows]

  return rows
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      for (const rule of activeRules) {
        const option = descriptors[rule.key]
        if (option?.sortCompare) {
          const cmp = option.sortCompare(left.row, right.row)
          if (cmp !== 0) return rule.direction === 'asc' ? cmp : -cmp
          continue
        }

        const rawA = option?.sortValue ? option.sortValue(left.row) : left.row[rule.key]
        const rawB = option?.sortValue ? option.sortValue(right.row) : right.row[rule.key]
        const cmp = compareTableValues(
          rawA,
          rawB,
          rule.direction,
          option?.sortType,
          option?.statusOrder,
        )
        if (cmp !== 0) return cmp
      }
      return left.index - right.index
    })
    .map((entry) => entry.row)
}

export function getDirectionLabel(
  option: Pick<TableSortOption, 'sortType' | 'ascLabel' | 'descLabel'> | undefined,
  direction: ActiveSortDirection,
): string {
  if (direction === 'asc' && option?.ascLabel) return option.ascLabel
  if (direction === 'desc' && option?.descLabel) return option.descLabel

  switch (option?.sortType) {
    case 'date':
      return direction === 'desc' ? 'terbaru' : 'terlama'
    case 'number':
      return direction === 'desc' ? 'terbesar' : 'terkecil'
    case 'status':
      return direction === 'asc' ? 'prioritas awal' : 'prioritas akhir'
    default:
      return direction === 'asc' ? 'A-Z' : 'Z-A'
  }
}

export function formatSortSummary<T>(
  rules: readonly TableSortRule[],
  descriptors: Record<string, TableSortOption<T>>,
): string {
  return rules
    .map((rule) => {
      const option = descriptors[rule.key]
      const label = option?.label ?? rule.key
      const dirText = getDirectionLabel(option, rule.direction)
      if (dirText.toLowerCase().startsWith(label.toLowerCase())) return dirText
      return `${label} ${dirText}`
    })
    .join(' · ')
}

export function isRangeFilterValue(value: unknown): value is TableFilterRangeValue {
  return Boolean(value && typeof value === 'object')
}

export function filterTableRows<T extends Record<string, any>>(
  rows: readonly T[],
  filterValues: TableFilterState,
  configs: readonly TableFilterConfig<T>[],
): T[] {
  if (!configs.length) return [...rows]

  const activeConfigs = configs.filter((cfg) => {
    const val = filterValues[cfg.key]
    if (cfg.type === 'select') {
      return typeof val === 'string' && val.trim().length > 0 && val !== 'ALL'
    }
    if (isRangeFilterValue(val)) {
      return Boolean(val.min?.trim() || val.max?.trim())
    }
    return false
  })

  if (!activeConfigs.length) return [...rows]

  return rows.filter((row) =>
    activeConfigs.every((cfg) => {
      const raw = cfg.valueGetter ? cfg.valueGetter(row) : row[cfg.key]
      const filterVal = filterValues[cfg.key]

      if (cfg.type === 'select') {
        return String(raw ?? '') === String(filterVal)
      }

      if (cfg.type === 'number-range' && isRangeFilterValue(filterVal)) {
        const numeric = toNumberValue(raw)
        if (numeric === null) return false
        const min = filterVal.min?.trim() ? Number(filterVal.min) : null
        const max = filterVal.max?.trim() ? Number(filterVal.max) : null
        if (min !== null && Number.isFinite(min) && numeric < min) return false
        if (max !== null && Number.isFinite(max) && numeric > max) return false
        return true
      }

      if (cfg.type === 'date-range' && isRangeFilterValue(filterVal)) {
        const ts = toTimestampValue(raw)
        if (ts === null) return false
        const minTs = filterVal.min?.trim() ? toTimestampValue(filterVal.min) : null
        const maxTs = filterVal.max?.trim() ? toTimestampValue(filterVal.max) : null
        if (minTs !== null && ts < minTs) return false
        if (maxTs !== null && ts > maxTs) return false
        return true
      }

      return true
    }),
  )
}

export interface ActiveFilterChip {
  key: string
  label: string
  valueLabel: string
}

export function getActiveFilterChips<T>(
  filterValues: TableFilterState,
  configs: readonly TableFilterConfig<T>[],
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = []
  for (const cfg of configs) {
    const val = filterValues[cfg.key]
    if (cfg.type === 'select' && typeof val === 'string' && val.trim() && val !== 'ALL') {
      const matched = cfg.options?.find((opt) => opt.value === val)
      chips.push({
        key: cfg.key,
        label: cfg.label,
        valueLabel: matched?.label ?? val,
      })
    } else if (isRangeFilterValue(val)) {
      const min = val.min?.trim()
      const max = val.max?.trim()
      if (!min && !max) continue
      const rangeText =
        min && max ? `${min} s.d. ${max}` : min ? `>= ${min}` : `<= ${max}`
      chips.push({
        key: cfg.key,
        label: cfg.label,
        valueLabel: rangeText,
      })
    }
  }
  return chips
}

export function isColumnLocked<T>(col: TableColumn<T>): boolean {
  return col.key === 'actions' || col.pinned === 'right' || col.pinned === 'left'
}

export function reconcileColumnPreferences<T>(
  columns: readonly TableColumn<T>[],
  saved: Partial<TablePreferences> | null | undefined,
): { order: string[]; hidden: string[]; pageSize?: number } {
  const defaultOrder = columns.map((col) => col.key)
  const colByKey = new Map(columns.map((col) => [col.key, col]))

  const pinnedLeft = columns.filter((col) => col.pinned === 'left').map((col) => col.key)
  const pinnedRight = columns
    .filter((col) => col.key === 'actions' || col.pinned === 'right')
    .map((col) => col.key)
  const lockedSet = new Set([...pinnedLeft, ...pinnedRight])
  const movableDefault = defaultOrder.filter((key) => !lockedSet.has(key))

  let movableOrder = [...movableDefault]
  if (saved?.version === TABLE_PREFS_VERSION && Array.isArray(saved.columnOrder)) {
    const validSaved = saved.columnOrder.filter(
      (key) => typeof key === 'string' && colByKey.has(key) && !lockedSet.has(key),
    )
    const uniqueSaved = Array.from(new Set(validSaved))
    const missing = movableDefault.filter((key) => !uniqueSaved.includes(key))
    movableOrder = [...uniqueSaved, ...missing]
  }

  const order = [...pinnedLeft, ...movableOrder, ...pinnedRight]

  const defaultHidden = columns
    .filter((col) => col.defaultVisible === false && col.hideable !== false && !isColumnLocked(col))
    .map((col) => col.key)

  let hidden: string[] = defaultHidden
  if (saved?.version === TABLE_PREFS_VERSION && Array.isArray(saved.hiddenColumns)) {
    hidden = Array.from(
      new Set(
        saved.hiddenColumns.filter((key) => {
          const col = colByKey.get(key)
          return Boolean(col && col.hideable !== false && !isColumnLocked(col))
        }),
      ),
    )
  }

  // Ensure at least one non-action data column stays visible.
  const dataKeys = order.filter((key) => key !== 'actions')
  const visibleDataKeys = dataKeys.filter((key) => !hidden.includes(key))
  if (visibleDataKeys.length === 0 && dataKeys.length > 0) {
    hidden = hidden.filter((key) => key !== dataKeys[0])
  }

  const savedPageSize =
    saved?.version === TABLE_PREFS_VERSION &&
    typeof saved.pageSize === 'number' &&
    Number.isSafeInteger(saved.pageSize) &&
    saved.pageSize > 0
      ? saved.pageSize
      : undefined

  return { order, hidden, pageSize: savedPageSize }
}

export function loadTablePreferences<T>(
  storageKey: string | undefined,
  columns: readonly TableColumn<T>[],
): { order: string[]; hidden: string[]; pageSize?: number } {
  if (!storageKey || typeof window === 'undefined') {
    return reconcileColumnPreferences(columns, null)
  }
  try {
    const raw = window.localStorage.getItem(`${TABLE_PREFS_PREFIX}${storageKey}`)
    if (!raw) return reconcileColumnPreferences(columns, null)
    const parsed = JSON.parse(raw) as Partial<TablePreferences>
    return reconcileColumnPreferences(columns, parsed)
  } catch {
    return reconcileColumnPreferences(columns, null)
  }
}

export function saveTablePreferences(
  storageKey: string | undefined,
  prefs: Omit<TablePreferences, 'version'>,
): void {
  if (!storageKey || typeof window === 'undefined') return
  try {
    const payload: TablePreferences = {
      version: TABLE_PREFS_VERSION,
      columnOrder: [...prefs.columnOrder],
      hiddenColumns: [...prefs.hiddenColumns],
      pageSize: prefs.pageSize,
    }
    window.localStorage.setItem(`${TABLE_PREFS_PREFIX}${storageKey}`, JSON.stringify(payload))
  } catch {
    // Ignore storage quota or privacy-mode failures cleanly.
  }
}

export function clearTablePreferences(storageKey: string | undefined): void {
  if (!storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(`${TABLE_PREFS_PREFIX}${storageKey}`)
  } catch {
    // Ignore storage failures cleanly.
  }
}

export function reorderArray<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items]
  }
  const copy = [...items]
  const [moved] = copy.splice(fromIndex, 1)
  copy.splice(toIndex, 0, moved)
  return copy
}

/**
 * Applies a reordered subset of IDs back into the exact slots those items occupied in the full list,
 * so hidden/filtered rows keep their original positions without data loss.
 */
export function applySubsetRowOrder<T>(
  allRows: readonly T[],
  orderedSubsetIds: readonly PropertyKey[],
  getKey: (row: T) => PropertyKey,
): T[] {
  if (!orderedSubsetIds.length) return [...allRows]
  const subsetSet = new Set(orderedSubsetIds)
  const rowByKey = new Map<PropertyKey, T>()
  for (const row of allRows) {
    const key = getKey(row)
    if (subsetSet.has(key)) rowByKey.set(key, row)
  }

  const orderedSubsetRows = orderedSubsetIds
    .map((id) => rowByKey.get(id))
    .filter((row): row is T => row !== undefined)
  if (!orderedSubsetRows.length) return [...allRows]

  let cursor = 0
  return allRows.map((row) => {
    if (!subsetSet.has(getKey(row))) return row
    const replacement = orderedSubsetRows[cursor]
    cursor += 1
    return replacement ?? row
  })
}

export function createStaleGuard() {
  let latestId = 0
  return {
    next(): number {
      latestId += 1
      return latestId
    },
    isCurrent(requestId: number): boolean {
      return requestId === latestId
    },
    current(): number {
      return latestId
    },
  }
}
