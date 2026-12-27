<script setup lang="ts" generic="T extends Record<string, any>">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Filter,
  GripVertical,
  ListOrdered,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-vue-next'
import type {
  ActiveSortDirection,
  TableColumn,
  TableFilterConfig,
  TableFilterRangeValue,
  TableFilterState,
  TableServerQuery,
  TableSortOption,
  TableSortRule,
} from '@/types/table'
import UiButton from '@/components/ui/UiButton.vue'
import UiDatePicker from '@/components/ui/UiDatePicker.vue'
import UiFloatingPanel from '@/components/ui/UiFloatingPanel.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import UiTooltip from '@/components/ui/UiTooltip.vue'
import { exportToCSV, exportToPDF, exportToXLSX, type ExportColumn } from '@/utils/exportData'
import {
  clearTablePreferences,
  filterTableRows,
  formatSortSummary,
  getActiveFilterChips,
  getDirectionLabel,
  isColumnLocked,
  isRangeFilterValue,
  loadTablePreferences,
  reconcileColumnPreferences,
  reorderArray,
  saveTablePreferences,
  sortTableRows,
} from '@/utils/table'

export interface UiDataTableProps<T = Record<string, any>> {
  columns: TableColumn<T>[]
  items: T[]
  selectable?: boolean
  searchable?: boolean
  pageSizeOptions?: number[]
  initialPageSize?: number
  rowKey?: string
  exportTitle?: string
  exportFilename?: string
  loading?: boolean
  error?: string
  exportable?: boolean
  onBulkDelete?: (rows: T[]) => void
  /** Controlled multi-column sort rules (v-model:sort). */
  sort?: TableSortRule[]
  /** Default sort rules restored on Reset. Empty means source order. */
  defaultSort?: TableSortRule[]
  /** Extra sortable fields not represented by a dedicated column header (e.g. Tanggal). */
  extraSortOptions?: TableSortOption<T>[]
  /** Table-level filter definitions rendered inside the Filter panel. */
  filters?: TableFilterConfig<T>[]
  /** Controlled filter values (v-model:filterValues). */
  filterValues?: TableFilterState
  /** Unique storage key to persist column order, visibility, and page size per table. */
  preferencesKey?: string
  /** Show Kolom configuration button even on compact tables. */
  columnConfigurable?: boolean
  /** Enable direct row drag-and-drop ordering right in the table body. */
  draggableRows?: boolean
  /** Enable manual row ordering mode for explicitly ranked lists (P2). */
  manualReorder?: boolean
  /** Async or sync callback persisting manual row order (P2). */
  onSaveOrder?: (orderedIds: PropertyKey[], orderedRows: T[]) => void | Promise<void>
  /** Delegate search, filter, sort, and pagination to server responses (P2). */
  serverMode?: boolean
  /** Total record count reported by server when serverMode is enabled. */
  totalItems?: number
}

const props = withDefaults(defineProps<UiDataTableProps<T>>(), {
  selectable: true,
  searchable: true,
  pageSizeOptions: () => [5, 10, 25, 50],
  initialPageSize: 5,
  rowKey: 'id',
  exportable: true,
  exportTitle: 'Tinkit Enterprise Data Report',
  exportFilename: 'tinkit-datatable',
  sort: undefined,
  defaultSort: () => [],
  extraSortOptions: () => [],
  filters: () => [],
  filterValues: undefined,
  preferencesKey: undefined,
  columnConfigurable: true,
  draggableRows: false,
  manualReorder: false,
  onSaveOrder: undefined,
  serverMode: false,
  totalItems: undefined,
})

const emit = defineEmits<{
  'selection-change': [selectedRows: T[]]
  'bulk-delete': [selectedRows: T[]]
  'update:sort': [rules: TableSortRule[]]
  'update:filterValues': [values: TableFilterState]
  reorder: [orderedIds: PropertyKey[], orderedRows: T[]]
  'save-order': [orderedIds: PropertyKey[], orderedRows: T[]]
  'query-change': [query: TableServerQuery]
}>()

const validSize = (n: number) => Number.isSafeInteger(n) && n > 0
const defaultPageSize = computed(() => (validSize(props.initialPageSize) ? props.initialPageSize : 5))

// Load persisted column and page-size preferences safely (never stores row data or selection).
const initialPrefs = loadTablePreferences(props.preferencesKey, props.columns)
const columnOrder = ref<string[]>(initialPrefs.order)
const hiddenColumns = ref<string[]>(initialPrefs.hidden)
const pageSize = ref<number>(
  initialPrefs.pageSize && props.pageSizeOptions.includes(initialPrefs.pageSize)
    ? initialPrefs.pageSize
    : defaultPageSize.value,
)

const searchQuery = ref('')
const currentPage = ref(1)
const selectedKeys = ref(new Set<PropertyKey>())

// Sort state (supports both uncontrolled and v-model:sort).
const internalSort = ref<TableSortRule[]>(
  props.sort ? props.sort.map((r) => ({ ...r })) : props.defaultSort.map((r) => ({ ...r })),
)
const activeSort = computed<TableSortRule[]>(() =>
  props.sort !== undefined ? props.sort : internalSort.value,
)

function setActiveSort(next: TableSortRule[]) {
  const cleaned = next.map((rule) => ({ ...rule }))
  internalSort.value = cleaned
  emit('update:sort', cleaned)
  currentPage.value = 1
}

// Filter state (supports both uncontrolled and v-model:filterValues).
const internalFilters = ref<TableFilterState>(
  props.filterValues ? cloneFilterState(props.filterValues) : {},
)
const activeFilters = computed<TableFilterState>(() =>
  props.filterValues !== undefined ? props.filterValues : internalFilters.value,
)

function cloneFilterState(state: TableFilterState): TableFilterState {
  const copy: TableFilterState = {}
  for (const [key, val] of Object.entries(state)) {
    if (isRangeFilterValue(val)) {
      copy[key] = { min: val.min ?? '', max: val.max ?? '' }
    } else if (typeof val === 'string') {
      copy[key] = val
    }
  }
  return copy
}

function setActiveFilters(next: TableFilterState) {
  const cloned = cloneFilterState(next)
  internalFilters.value = cloned
  emit('update:filterValues', cloned)
  currentPage.value = 1
}

// Keep column preferences reconciled whenever the caller updates columns schema.
watch(
  () => props.columns,
  (cols) => {
    const reconciled = reconcileColumnPreferences(cols, {
      version: 1,
      columnOrder: columnOrder.value,
      hiddenColumns: hiddenColumns.value,
      pageSize: pageSize.value,
    })
    columnOrder.value = reconciled.order
    hiddenColumns.value = reconciled.hidden
  },
  { deep: false },
)

function persistPrefs() {
  if (!props.preferencesKey) return
  saveTablePreferences(props.preferencesKey, {
    columnOrder: columnOrder.value,
    hiddenColumns: hiddenColumns.value,
    pageSize: pageSize.value,
  })
}

watch(pageSize, () => {
  currentPage.value = 1
  persistPrefs()
})

// Stable identity fallback for rows without a unique rowKey property.
const fallbackKeys = new WeakMap<T, symbol>()
function getKey(row: T): PropertyKey {
  const id = row[props.rowKey]
  if (id != null) return id
  if (!fallbackKeys.has(row)) fallbackKeys.set(row, Symbol())
  return fallbackKeys.get(row)!
}

// Build complete sortable descriptors (columns + extraSortOptions).
const sortOptionsList = computed<TableSortOption<T>[]>(() => {
  const list: TableSortOption<T>[] = []
  const seen = new Set<string>()

  for (const col of props.columns) {
    if (!col.sortable || col.key === 'actions') continue
    seen.add(col.key)
    list.push({
      key: col.key,
      label: col.label,
      sortType: col.sortType,
      sortValue: col.sortValue,
      sortCompare: col.sortCompare,
      statusOrder: col.statusOrder,
      ascLabel: col.ascLabel,
      descLabel: col.descLabel,
    })
  }

  for (const extra of props.extraSortOptions) {
    if (seen.has(extra.key)) continue
    seen.add(extra.key)
    list.push(extra)
  }

  return list
})

const sortDescriptors = computed<Record<string, TableSortOption<T>>>(() => {
  const map: Record<string, TableSortOption<T>> = {}
  for (const opt of sortOptionsList.value) {
    map[opt.key] = opt
  }
  return map
})

const canSort = computed(() => sortOptionsList.value.length > 0)

// Column ordering and visibility.
const orderedColumns = computed<TableColumn<T>[]>(() => {
  const byKey = new Map(props.columns.map((col) => [col.key, col]))
  return columnOrder.value
    .map((key) => byKey.get(key))
    .filter((col): col is TableColumn<T> => Boolean(col))
})

const configurableColumns = computed<TableColumn<T>[]>(() =>
  orderedColumns.value.filter((col) => !isColumnLocked(col)),
)

const visibleColumns = computed<TableColumn<T>[]>(() => {
  const hiddenSet = new Set(hiddenColumns.value)
  return orderedColumns.value.filter((col) => isColumnLocked(col) || !hiddenSet.has(col.key))
})

const visibleDataColumnCount = computed(
  () => visibleColumns.value.filter((col) => col.key !== 'actions').length,
)

const showColumnButton = computed(
  () => props.columnConfigurable && configurableColumns.value.length > 1,
)

const hasCustomColumns = computed(() => {
  const defaults = reconcileColumnPreferences(props.columns, null)
  return (
    defaults.order.join('|') !== columnOrder.value.join('|') ||
    defaults.hidden.join('|') !== hiddenColumns.value.join('|')
  )
})

function isColumnVisible(key: string): boolean {
  return !hiddenColumns.value.includes(key)
}

function canHideColumn(col: TableColumn<T>): boolean {
  if (col.hideable === false || isColumnLocked(col)) return false
  if (isColumnVisible(col.key) && visibleDataColumnCount.value <= 1) return false
  return true
}

function toggleColumnVisibility(col: TableColumn<T>) {
  if (!canHideColumn(col) && isColumnVisible(col.key)) return
  if (isColumnVisible(col.key)) {
    hiddenColumns.value = [...hiddenColumns.value, col.key]
  } else {
    hiddenColumns.value = hiddenColumns.value.filter((k) => k !== col.key)
  }
  persistPrefs()
}

function moveConfigurableColumn(fromIdx: number, toIdx: number) {
  const movableKeys = configurableColumns.value.map((col) => col.key)
  if (toIdx < 0 || toIdx >= movableKeys.length) return
  const nextMovable = reorderArray(movableKeys, fromIdx, toIdx)
  const pinnedLeft = orderedColumns.value.filter((col) => col.pinned === 'left').map((c) => c.key)
  const pinnedRight = orderedColumns.value
    .filter((col) => col.key === 'actions' || col.pinned === 'right')
    .map((c) => c.key)
  columnOrder.value = [...pinnedLeft, ...nextMovable, ...pinnedRight]
  persistPrefs()
}

function resetColumns() {
  const defaults = reconcileColumnPreferences(props.columns, null)
  columnOrder.value = defaults.order
  hiddenColumns.value = defaults.hidden
  if (props.preferencesKey) {
    saveTablePreferences(props.preferencesKey, {
      columnOrder: defaults.order,
      hiddenColumns: defaults.hidden,
      pageSize: pageSize.value,
    })
  }
}

// Column drag-and-drop state (shared across Kolom panel and direct table header drag).
const draggedColumnIdx = ref<number | null>(null)
const headerDragKey = ref<string | null>(null)
const headerDropKey = ref<string | null>(null)
const headerDropSide = ref<'left' | 'right' | null>(null)
const dragAnnouncement = ref('')

const canDragColumns = computed(
  () => props.columnConfigurable && configurableColumns.value.length > 1 && !manualMode.value,
)

function onColumnDragStart(index: number) {
  draggedColumnIdx.value = index
}
function onColumnDrop(targetIndex: number) {
  if (draggedColumnIdx.value !== null && draggedColumnIdx.value !== targetIndex) {
    moveConfigurableColumn(draggedColumnIdx.value, targetIndex)
  }
  draggedColumnIdx.value = null
}

function onHeaderDragStart(col: TableColumn<T>, event: DragEvent) {
  if (!canDragColumns.value || isColumnLocked(col)) return
  headerDragKey.value = col.key
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', col.key)
  }
}

function onHeaderDragOver(col: TableColumn<T>, event: DragEvent) {
  if (!headerDragKey.value || headerDragKey.value === col.key || isColumnLocked(col)) return
  event.preventDefault()
  const rect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect()
  headerDropKey.value = col.key
  if (rect && rect.width > 0) {
    headerDropSide.value = event.clientX < rect.left + rect.width / 2 ? 'left' : 'right'
  } else {
    headerDropSide.value = 'left'
  }
}

function onHeaderDrop(col: TableColumn<T>) {
  const sourceKey = headerDragKey.value
  const side = headerDropSide.value
  clearHeaderDragState()
  if (!sourceKey || sourceKey === col.key || isColumnLocked(col)) return

  const movableKeys = configurableColumns.value.map((item) => item.key)
  const fromIdx = movableKeys.indexOf(sourceKey)
  const targetIdx = movableKeys.indexOf(col.key)
  if (fromIdx === -1 || targetIdx === -1) return

  let toIdx = targetIdx
  if (side === 'left') {
    toIdx = targetIdx > fromIdx ? targetIdx - 1 : targetIdx
  } else if (side === 'right') {
    toIdx = targetIdx > fromIdx ? targetIdx : targetIdx + 1
  }
  toIdx = Math.max(0, Math.min(movableKeys.length - 1, toIdx))
  if (toIdx === fromIdx) return

  moveConfigurableColumn(fromIdx, toIdx)
  dragAnnouncement.value = `Kolom dipindahkan ke posisi ${toIdx + 1}.`
}

function clearHeaderDragState() {
  headerDragKey.value = null
  headerDropKey.value = null
  headerDropSide.value = null
}

// Data pipeline: search -> table filters -> multi-column sort -> pagination.
const searchedItems = computed(() => {
  if (props.serverMode) return props.items
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return props.items

  return props.items.filter((item) =>
    Object.values(item).some((val) => {
      if (val === null || val === undefined) return false
      return String(val).toLowerCase().includes(query)
    }),
  )
})

const filteredItems = computed(() => {
  if (props.serverMode) return props.items
  return filterTableRows(searchedItems.value, activeFilters.value, props.filters)
})

const sortedItems = computed(() => {
  if (props.serverMode) return props.items
  return sortTableRows(filteredItems.value, activeSort.value, sortDescriptors.value)
})

const effectiveTotalCount = computed(() =>
  props.serverMode ? (props.totalItems ?? props.items.length) : sortedItems.value.length,
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(effectiveTotalCount.value / pageSize.value)),
)

const paginatedItems = computed(() => {
  if (manualMode.value) return manualDraftRows.value
  if (props.serverMode) return props.items
  const start = (currentPage.value - 1) * pageSize.value
  return sortedItems.value.slice(start, start + pageSize.value)
})

watch(searchQuery, () => {
  currentPage.value = 1
})

watch(totalPages, (count) => {
  currentPage.value = Math.min(currentPage.value, count)
})

// Server mode query emitter with monotonic requestId.
let serverRequestSeq = 0
watch(
  [currentPage, pageSize, searchQuery, activeSort, activeFilters],
  () => {
    if (!props.serverMode) return
    serverRequestSeq += 1
    emit('query-change', {
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchQuery.value.trim(),
      sort: activeSort.value.map((r) => ({ ...r })),
      filters: cloneFilterState(activeFilters.value),
      requestId: serverRequestSeq,
    })
  },
  { deep: true },
)

const pageNumbers = computed(() => {
  const length = Math.min(totalPages.value, 5)
  const start = Math.max(1, Math.min(currentPage.value - 2, totalPages.value - length + 1))
  return Array.from({ length }, (_, i) => start + i)
})

// Selection state (key-bound, cross-page, with hidden-selection awareness).
const pageKeys = computed(() => paginatedItems.value.map(getKey))
const selectedRows = computed(() => props.items.filter((row) => selectedKeys.value.has(getKey(row))))
const visibleSelectedRows = computed(() =>
  sortedItems.value.filter((row) => selectedKeys.value.has(getKey(row))),
)
const hiddenSelectedCount = computed(() =>
  Math.max(0, selectedRows.value.length - visibleSelectedRows.value.length),
)
const isAllSelected = computed(
  () => pageKeys.value.length > 0 && pageKeys.value.every((key) => selectedKeys.value.has(key)),
)
const partial = computed(
  () => !isAllSelected.value && pageKeys.value.some((key) => selectedKeys.value.has(key)),
)

watch(
  () => props.items.map(getKey),
  (keys) => {
    if (!selectedKeys.value.size) return
    const available = new Set(keys)
    const before = selectedKeys.value.size
    for (const key of selectedKeys.value) {
      if (!available.has(key)) selectedKeys.value.delete(key)
    }
    if (before !== selectedKeys.value.size) emit('selection-change', selectedRows.value)
  },
)

function toggleKeys(keys: PropertyKey[], remove: boolean) {
  for (const key of keys) {
    if (remove) selectedKeys.value.delete(key)
    else selectedKeys.value.add(key)
  }
  emit('selection-change', selectedRows.value)
}

function clearSelection() {
  selectedKeys.value.clear()
  emit('selection-change', [])
}

// Bulk delete with explicit confirmation when filters hide part of the selection.
const hiddenDeleteModalOpen = ref(false)
function requestBulkDelete() {
  if (!selectedRows.value.length) return
  if (hiddenSelectedCount.value > 0) {
    hiddenDeleteModalOpen.value = true
    return
  }
  emit('bulk-delete', selectedRows.value)
}

function confirmBulkDelete(scope: 'visible' | 'all') {
  hiddenDeleteModalOpen.value = false
  const target = scope === 'visible' ? visibleSelectedRows.value : selectedRows.value
  if (!target.length) return
  emit('bulk-delete', target)
}

// Header quick sort (normal click replaces, Shift+click adds/cycles multi-sort).
function getSortRuleIndex(key: string): number {
  return activeSort.value.findIndex((rule) => rule.key === key)
}

function getSortDirection(key: string): ActiveSortDirection | null {
  return activeSort.value.find((rule) => rule.key === key)?.direction ?? null
}

function isPrimarySortKey(key: string): boolean {
  return activeSort.value.length > 0 && activeSort.value[0].key === key
}

function handleHeaderSort(col: TableColumn<T>, event?: MouseEvent) {
  if (!col.sortable || col.key === 'actions' || manualMode.value) return

  const shift = Boolean(event?.shiftKey)
  const existingIdx = getSortRuleIndex(col.key)

  if (shift) {
    const next = activeSort.value.map((r) => ({ ...r }))
    if (existingIdx === -1) {
      next.push({ key: col.key, direction: 'asc' })
    } else if (next[existingIdx].direction === 'asc') {
      next[existingIdx].direction = 'desc'
    } else {
      next.splice(existingIdx, 1)
    }
    setActiveSort(next)
    return
  }

  if (activeSort.value.length === 1 && existingIdx === 0) {
    if (activeSort.value[0].direction === 'asc') {
      setActiveSort([{ key: col.key, direction: 'desc' }])
    } else {
      setActiveSort([])
    }
    return
  }

  setActiveSort([{ key: col.key, direction: 'asc' }])
}

// Multi-sort panel state.
const sortButtonRef = ref<HTMLButtonElement | null>(null)
const sortPanelOpen = ref(false)
const draftSort = ref<TableSortRule[]>([])

function closeAllPanels() {
  sortPanelOpen.value = false
  filterPanelOpen.value = false
  columnPanelOpen.value = false
  exportPanelOpen.value = false
  manualBlockedNotice.value = false
}

function openSortPanel() {
  if (sortPanelOpen.value) {
    closeSortPanel(true)
    return
  }
  closeAllPanels()
  draftSort.value = activeSort.value.map((r) => ({ ...r }))
  if (draftSort.value.length === 0 && sortOptionsList.value.length > 0) {
    draftSort.value = [{ key: sortOptionsList.value[0].key, direction: 'asc' }]
  }
  sortPanelOpen.value = true
}

function closeSortPanel(restoreFocus = false) {
  sortPanelOpen.value = false
  if (restoreFocus) {
    nextTick(() => sortButtonRef.value?.focus())
  }
}

function availableSortOptionsFor(rowIndex: number): TableSortOption<T>[] {
  const usedByOthers = new Set(
    draftSort.value.filter((_, idx) => idx !== rowIndex).map((rule) => rule.key),
  )
  return sortOptionsList.value.filter((opt) => !usedByOthers.has(opt.key))
}

const canAddDraftSortRule = computed(() => draftSort.value.length < sortOptionsList.value.length)

function addDraftSortRule() {
  const used = new Set(draftSort.value.map((rule) => rule.key))
  const nextOption = sortOptionsList.value.find((opt) => !used.has(opt.key))
  if (!nextOption) return
  draftSort.value.push({
    key: nextOption.key,
    direction: nextOption.sortType === 'date' || nextOption.sortType === 'number' ? 'desc' : 'asc',
  })
}

function moveDraftSortRule(fromIdx: number, toIdx: number) {
  draftSort.value = reorderArray(draftSort.value, fromIdx, toIdx)
}

function removeDraftSortRule(index: number) {
  draftSort.value.splice(index, 1)
}

function applyDraftSort() {
  const seen = new Set<string>()
  const uniqueRules = draftSort.value.filter((rule) => {
    if (!rule.key || seen.has(rule.key)) return false
    seen.add(rule.key)
    return true
  })
  setActiveSort(uniqueRules)
  closeSortPanel(true)
}

function resetSortToDefault() {
  const defaults = props.defaultSort.map((r) => ({ ...r }))
  setActiveSort(defaults)
  draftSort.value = defaults.map((r) => ({ ...r }))
  closeSortPanel(true)
}

const isDefaultSort = computed(() => {
  if (activeSort.value.length !== props.defaultSort.length) return false
  return activeSort.value.every(
    (rule, idx) =>
      rule.key === props.defaultSort[idx]?.key &&
      rule.direction === props.defaultSort[idx]?.direction,
  )
})

const sortSummaryText = computed(() => formatSortSummary(activeSort.value, sortDescriptors.value))

// Filter panel state.
const filterButtonRef = ref<HTMLButtonElement | null>(null)
const filterPanelOpen = ref(false)
const draftFilters = ref<TableFilterState>({})

const activeFilterChips = computed(() => getActiveFilterChips(activeFilters.value, props.filters))

function openFilterPanel() {
  if (filterPanelOpen.value) {
    closeFilterPanel(true)
    return
  }
  closeAllPanels()
  const copy = cloneFilterState(activeFilters.value)
  for (const cfg of props.filters) {
    if (cfg.type === 'select' && typeof copy[cfg.key] !== 'string') {
      copy[cfg.key] = 'ALL'
    } else if ((cfg.type === 'number-range' || cfg.type === 'date-range') && !isRangeFilterValue(copy[cfg.key])) {
      copy[cfg.key] = { min: '', max: '' }
    }
  }
  draftFilters.value = copy
  filterPanelOpen.value = true
}

function closeFilterPanel(restoreFocus = false) {
  filterPanelOpen.value = false
  if (restoreFocus) {
    nextTick(() => filterButtonRef.value?.focus())
  }
}

function setDraftRangeField(key: string, bound: 'min' | 'max', value: string) {
  const current = draftFilters.value[key]
  const nextRange: TableFilterRangeValue = isRangeFilterValue(current)
    ? { ...current }
    : { min: '', max: '' }
  nextRange[bound] = value
  draftFilters.value[key] = nextRange
}

function getDraftRangeField(key: string, bound: 'min' | 'max'): string {
  const current = draftFilters.value[key]
  return isRangeFilterValue(current) ? (current[bound] ?? '') : ''
}

function applyDraftFilters() {
  setActiveFilters(draftFilters.value)
  closeFilterPanel(true)
}

function clearSingleFilter(key: string) {
  const next = cloneFilterState(activeFilters.value)
  delete next[key]
  setActiveFilters(next)
}

function clearAllTableFilters() {
  setActiveFilters({})
  draftFilters.value = {}
  if (filterPanelOpen.value) closeFilterPanel(true)
}

// Column panel state.
const columnButtonRef = ref<HTMLButtonElement | null>(null)
const columnPanelOpen = ref(false)
function toggleColumnPanel() {
  if (columnPanelOpen.value) {
    columnPanelOpen.value = false
    nextTick(() => columnButtonRef.value?.focus())
    return
  }
  closeAllPanels()
  columnPanelOpen.value = true
}

// Export panel state (supports scope: all filtered+sorted results vs selected rows).
const exportButtonRef = ref<HTMLButtonElement | null>(null)
const exportPanelOpen = ref(false)
const exportScope = ref<'all' | 'selected'>('all')
const exporting = ref(false)
const exportError = ref('')

const sortedSelectedRows = computed(() =>
  sortTableRows(selectedRows.value, activeSort.value, sortDescriptors.value),
)

const exportRows = computed(() => {
  if (exportScope.value === 'selected' && selectedRows.value.length > 0) {
    return sortedSelectedRows.value
  }
  return sortedItems.value
})

const exportColumns = computed<ExportColumn<T>[]>(() =>
  visibleColumns.value
    .filter((c) => c.key !== 'actions' && c.exportable !== false)
    .map((c) => ({ key: c.key, label: c.label, value: c.exportValue })),
)

watch(
  () => selectedRows.value.length,
  (len) => {
    if (len === 0) exportScope.value = 'all'
  },
)

function toggleExportPanel() {
  if (exportPanelOpen.value) {
    exportPanelOpen.value = false
    nextTick(() => exportButtonRef.value?.focus())
    return
  }
  closeAllPanels()
  exportPanelOpen.value = true
}

async function handleExportXLSX() {
  if (!exportRows.value.length) return
  exporting.value = true
  exportError.value = ''
  try {
    await exportToXLSX(exportColumns.value, exportRows.value, {
      filename: props.exportFilename,
      sheetName: 'Data Export',
      title: props.exportTitle,
    })
    exportPanelOpen.value = false
  } catch {
    exportError.value = 'Ekspor XLSX gagal. Coba lagi atau pilih CSV.'
  } finally {
    exporting.value = false
  }
}

function handleExportPDF() {
  if (!exportRows.value.length) return
  const opened = exportToPDF(exportColumns.value, exportRows.value, {
    title: props.exportTitle,
  })
  exportError.value = opened ? '' : 'Izinkan pop-up untuk mencetak PDF.'
  if (opened) exportPanelOpen.value = false
}

function handleExportCSV() {
  if (!exportRows.value.length) return
  exportError.value = ''
  exportToCSV(exportColumns.value, exportRows.value, props.exportFilename)
  exportPanelOpen.value = false
}

// Manual row ordering mode (P2 - strictly opt-in for ranked lists).
const manualMode = ref(false)
const manualDraftRows = shallowRef<T[]>([])
const manualSaving = ref(false)
const manualError = ref('')
const manualBlockedNotice = ref(false)
const failedManualRows = shallowRef<T[] | null>(null)
const draggedRowIdx = ref<number | null>(null)
const dropRowIdx = ref<number | null>(null)
const dropRowEdge = ref<'top' | 'bottom' | null>(null)

const isDirectRowDragActive = computed(
  () => props.draggableRows && !manualMode.value && !props.serverMode,
)

const manualBlockReason = computed(() => {
  const reasons: string[] = []
  if (searchQuery.value.trim()) reasons.push('pencarian')
  if (activeFilterChips.value.length > 0) reasons.push('filter')
  if (activeSort.value.length > 0) reasons.push('pengurutan kolom')
  return reasons
})

function startManualReorder() {
  if (props.serverMode) return
  closeAllPanels()
  manualError.value = ''
  failedManualRows.value = null

  if (manualBlockReason.value.length > 0) {
    manualBlockedNotice.value = true
    return
  }

  manualDraftRows.value = [...props.items]
  manualMode.value = true
}

function clearAndStartManualReorder() {
  searchQuery.value = ''
  if (activeFilterChips.value.length) setActiveFilters({})
  if (activeSort.value.length) setActiveSort([])
  manualBlockedNotice.value = false
  manualDraftRows.value = [...props.items]
  manualMode.value = true
}

function cancelManualReorder() {
  manualMode.value = false
  manualDraftRows.value = []
  manualError.value = ''
  failedManualRows.value = null
}

function moveManualRow(fromIdx: number, toIdx: number) {
  const clamped = Math.max(0, Math.min(manualDraftRows.value.length - 1, toIdx))
  manualDraftRows.value = reorderArray(manualDraftRows.value, fromIdx, clamped)
}

function handleManualPositionChange(fromIdx: number, event: Event) {
  const target = event.target as HTMLInputElement
  const parsed = Number.parseInt(target.value, 10)
  if (!Number.isFinite(parsed)) {
    target.value = String(fromIdx + 1)
    return
  }
  moveManualRow(fromIdx, parsed - 1)
}

function clearRowDragState() {
  draggedRowIdx.value = null
  dropRowIdx.value = null
  dropRowEdge.value = null
}

function resolveDropTargetIndex(fromIdx: number, targetIdx: number, edge: 'top' | 'bottom' | null): number {
  if (edge === 'top') return targetIdx > fromIdx ? targetIdx - 1 : targetIdx
  if (edge === 'bottom') return targetIdx > fromIdx ? targetIdx : targetIdx + 1
  return targetIdx
}

function applyDirectRowMove(fromPageIdx: number, toPageIdx: number) {
  const base = sortedItems.value
  const pageOffset = (currentPage.value - 1) * pageSize.value
  const fromGlobal = pageOffset + fromPageIdx
  const toGlobal = Math.max(0, Math.min(base.length - 1, pageOffset + toPageIdx))
  if (fromGlobal < 0 || fromGlobal >= base.length || fromGlobal === toGlobal) return

  const nextRows = reorderArray(base, fromGlobal, toGlobal)
  // Detach active column sort when the user manually drags rows so their chosen order takes effect immediately.
  if (activeSort.value.length > 0) {
    internalSort.value = []
    emit('update:sort', [])
  }
  emit(
    'reorder',
    nextRows.map(getKey),
    nextRows,
  )
  dragAnnouncement.value = `Baris dipindahkan ke posisi ${toGlobal + 1} dari ${base.length}.`
}

function moveDirectRowByOffset(pageIdx: number, delta: number) {
  if (!isDirectRowDragActive.value) return
  const base = sortedItems.value
  const pageOffset = (currentPage.value - 1) * pageSize.value
  const fromGlobal = pageOffset + pageIdx
  const toGlobal = Math.max(0, Math.min(base.length - 1, fromGlobal + delta))
  if (fromGlobal === toGlobal) return

  const nextRows = reorderArray(base, fromGlobal, toGlobal)
  if (activeSort.value.length > 0) {
    internalSort.value = []
    emit('update:sort', [])
  }
  emit(
    'reorder',
    nextRows.map(getKey),
    nextRows,
  )
  dragAnnouncement.value = `Baris dipindahkan ke posisi ${toGlobal + 1} dari ${base.length}.`
}

function onRowDragStart(index: number, event?: DragEvent) {
  if (!manualMode.value && !isDirectRowDragActive.value) return
  draggedRowIdx.value = index
  dropRowIdx.value = null
  dropRowEdge.value = null
  if (event?.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    const row = paginatedItems.value[index]
    if (row) event.dataTransfer.setData('text/plain', String(getKey(row)))
  }
}

function onRowDragOver(index: number, event: DragEvent) {
  if (draggedRowIdx.value === null || (!manualMode.value && !isDirectRowDragActive.value)) return
  event.preventDefault()
  if (draggedRowIdx.value === index) {
    dropRowIdx.value = null
    dropRowEdge.value = null
    return
  }
  const rect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect()
  dropRowIdx.value = index
  if (rect && rect.height > 0) {
    dropRowEdge.value = event.clientY < rect.top + rect.height / 2 ? 'top' : 'bottom'
  } else {
    dropRowEdge.value = null
  }
}

function onRowDrop(targetIndex: number) {
  const fromIdx = draggedRowIdx.value
  const edge = dropRowEdge.value
  clearRowDragState()
  if (fromIdx === null || fromIdx === targetIndex) return

  const resolvedTarget = resolveDropTargetIndex(fromIdx, targetIndex, edge)
  if (manualMode.value) {
    moveManualRow(fromIdx, resolvedTarget)
    dragAnnouncement.value = `Baris dipindahkan ke posisi ${resolvedTarget + 1}.`
    return
  }
  if (isDirectRowDragActive.value) {
    applyDirectRowMove(fromIdx, resolvedTarget)
  }
}

async function commitManualRows(rowsToSave: T[]) {
  const orderedIds = rowsToSave.map(getKey)
  manualSaving.value = true
  manualError.value = ''
  try {
    if (props.onSaveOrder) {
      await props.onSaveOrder(orderedIds, rowsToSave)
    } else {
      emit('save-order', orderedIds, rowsToSave)
    }
    manualMode.value = false
    manualDraftRows.value = []
    failedManualRows.value = null
  } catch (err) {
    failedManualRows.value = [...rowsToSave]
    // Restore original order visually while offering a retry action.
    manualDraftRows.value = [...props.items]
    manualError.value =
      err instanceof Error && err.message
        ? err.message
        : 'Gagal menyimpan urutan baru. Urutan sebelumnya dipulihkan.'
  } finally {
    manualSaving.value = false
  }
}

function saveManualReorder() {
  commitManualRows([...manualDraftRows.value])
}

function retryManualReorder() {
  if (!failedManualRows.value) return
  commitManualRows([...failedManualRows.value])
}

const totalColSpan = computed(
  () =>
    visibleColumns.value.length +
    (props.selectable && !manualMode.value ? 1 : 0) +
    (isDirectRowDragActive.value ? 1 : 0) +
    (manualMode.value ? 1 : 0),
)

// Track horizontal scroll bounds to show subtle edge cues when the table overflows.
const tableScrollRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
let tableScrollObserver: ResizeObserver | null = null
let tableScrollRafId: number | null = null

function updateScrollHints() {
  const el = tableScrollRef.value
  if (!el) {
    canScrollLeft.value = false
    canScrollRight.value = false
    return
  }
  const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
  canScrollLeft.value = el.scrollLeft > 4
  canScrollRight.value = maxScroll > 4 && el.scrollLeft < maxScroll - 4
}

function scheduleScrollHints() {
  if (tableScrollRafId !== null) return
  tableScrollRafId = window.requestAnimationFrame(() => {
    tableScrollRafId = null
    updateScrollHints()
  })
}

onMounted(() => {
  updateScrollHints()
  if (typeof ResizeObserver !== 'undefined' && tableScrollRef.value) {
    tableScrollObserver = new ResizeObserver(scheduleScrollHints)
    tableScrollObserver.observe(tableScrollRef.value)
    const tableEl = tableScrollRef.value.querySelector('table')
    if (tableEl) tableScrollObserver.observe(tableEl)
  }
})

onBeforeUnmount(() => {
  tableScrollObserver?.disconnect()
  tableScrollObserver = null
  if (tableScrollRafId !== null) {
    window.cancelAnimationFrame(tableScrollRafId)
    tableScrollRafId = null
  }
})

watch([visibleColumns, paginatedItems, manualMode], () => {
  nextTick(scheduleScrollHints)
})

defineExpose({
  clearSelection,
  resetColumns,
  resetSort: resetSortToDefault,
  clearPreferences: () => clearTablePreferences(props.preferencesKey),
})
</script>

<template>
  <div class="card card-bordered bg-base-100 overflow-visible">
    <!-- Top Toolbar -->
    <div class="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] p-3.5 sm:px-5 sm:py-4">
      <div v-if="searchable" class="min-w-[175px] flex-1 sm:max-w-xs">
        <UiInput
          v-model="searchQuery"
          aria-label="Cari data"
          type="search"
          placeholder="Cari data..."
          size="sm"
          :disabled="manualMode"
        >
          <template #icon-left>
            <Search class="h-4 w-4" aria-hidden="true" />
          </template>
        </UiInput>
      </div>
      <div v-else />

      <div class="ml-auto flex max-w-full shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
        <slot name="toolbar-right" />

        <button
          v-if="manualReorder && !serverMode"
          type="button"
          class="btn btn-sm min-h-[36px] gap-1.5"
          :class="manualMode ? 'btn-active' : 'btn-ghost'"
          :aria-pressed="manualMode"
          :disabled="loading || !!error || items.length < 2"
          @click="manualMode ? cancelManualReorder() : startManualReorder()"
        >
          <ListOrdered class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ manualMode ? 'Selesai susun' : 'Susun baris' }}</span>
        </button>

        <div
          v-if="canSort || filters.length || showColumnButton || exportable"
          class="flex items-center gap-1"
        >
          <UiTooltip
            v-if="canSort"
            :text="sortPanelOpen ? '' : activeSort.length ? `Urutkan (${activeSort.length} aturan)` : 'Urutkan'"
            position="top"
            teleport
          >
            <button
              ref="sortButtonRef"
              type="button"
              class="btn btn-sm btn-square relative h-9 w-9"
              :class="activeSort.length || sortPanelOpen ? 'btn-soft btn-primary' : 'btn-ghost'"
              :aria-expanded="sortPanelOpen"
              aria-haspopup="dialog"
              :aria-label="activeSort.length ? `Urutkan (${activeSort.length} aturan aktif)` : 'Urutkan'"
              :disabled="manualMode"
              @click="openSortPanel"
            >
              <ArrowUpDown class="h-4 w-4" aria-hidden="true" />
              <span
                v-if="activeSort.length"
                aria-hidden="true"
                class="pointer-events-none absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold leading-none text-[rgb(var(--pc))]"
              >
                {{ activeSort.length }}
              </span>
            </button>
          </UiTooltip>

          <UiTooltip
            v-if="filters.length"
            :text="filterPanelOpen ? '' : activeFilterChips.length ? `Filter (${activeFilterChips.length} aktif)` : 'Filter'"
            position="top"
            teleport
          >
            <button
              ref="filterButtonRef"
              type="button"
              class="btn btn-sm btn-square relative h-9 w-9"
              :class="activeFilterChips.length || filterPanelOpen ? 'btn-soft btn-primary' : 'btn-ghost'"
              :aria-expanded="filterPanelOpen"
              aria-haspopup="dialog"
              :aria-label="activeFilterChips.length ? `Filter (${activeFilterChips.length} aktif)` : 'Filter'"
              :disabled="manualMode"
              @click="openFilterPanel"
            >
              <Filter class="h-4 w-4" aria-hidden="true" />
              <span
                v-if="activeFilterChips.length"
                aria-hidden="true"
                class="pointer-events-none absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold leading-none text-[rgb(var(--pc))]"
              >
                {{ activeFilterChips.length }}
              </span>
            </button>
          </UiTooltip>

          <UiTooltip
            v-if="showColumnButton"
            :text="columnPanelOpen ? '' : 'Kolom'"
            position="top"
            teleport
          >
            <button
              ref="columnButtonRef"
              type="button"
              class="btn btn-sm btn-square relative h-9 w-9"
              :class="hasCustomColumns || columnPanelOpen ? 'btn-soft btn-primary' : 'btn-ghost'"
              :aria-expanded="columnPanelOpen"
              aria-haspopup="dialog"
              aria-label="Kolom"
              @click="toggleColumnPanel"
            >
              <Columns3 class="h-4 w-4" aria-hidden="true" />
            </button>
          </UiTooltip>

          <UiTooltip
            v-if="exportable"
            :text="exportPanelOpen ? '' : 'Ekspor'"
            position="top"
            teleport
          >
            <button
              ref="exportButtonRef"
              type="button"
              class="btn btn-sm btn-square relative h-9 w-9"
              :class="exportPanelOpen ? 'btn-soft btn-primary' : 'btn-ghost'"
              :aria-expanded="exportPanelOpen"
              aria-haspopup="dialog"
              aria-label="Ekspor"
              :disabled="loading || !!error || !sortedItems.length || exporting || manualMode"
              @click="toggleExportPanel"
            >
              <Download class="h-4 w-4" aria-hidden="true" />
            </button>
          </UiTooltip>
        </div>
      </div>
    </div>

    <!-- Floating Panel: Multi-Column Sort -->
    <UiFloatingPanel
      :open="sortPanelOpen"
      :anchor="sortButtonRef"
      align="end"
      :offset="6"
      panel-role="dialog"
      aria-label="Atur urutan data"
      panel-class="w-[25rem] max-w-[calc(100vw-1rem)] rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-3.5 shadow-lg"
      @close="closeSortPanel(true)"
    >
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-bold text-[var(--text)]">Urutkan data</h3>
            <p class="text-[11px] text-[var(--text-muted)]">
              Tambahkan beberapa kolom untuk urutan bertingkat.
            </p>
          </div>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle h-7 w-7 shrink-0"
            aria-label="Tutup panel urutkan"
            @click="closeSortPanel(true)"
          >
            <X class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div v-if="draftSort.length" class="space-y-2">
          <div
            v-for="(rule, idx) in draftSort"
            :key="idx"
            class="space-y-1.5 rounded-btn bg-[var(--surface-1)] p-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
                  {{ idx + 1 }}
                </span>
                <span>{{ idx === 0 ? 'Urutan utama' : `Kriteria ke-${idx + 1}` }}</span>
              </span>

              <div class="flex items-center gap-0.5">
                <button
                  type="button"
                  class="btn btn-ghost btn-xs btn-square h-7 w-7"
                  :disabled="idx === 0"
                  :aria-label="`Naikkan prioritas ${sortDescriptors[rule.key]?.label ?? rule.key}`"
                  title="Naikkan prioritas"
                  @click="moveDraftSortRule(idx, idx - 1)"
                >
                  <ArrowUp class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-xs btn-square h-7 w-7"
                  :disabled="idx === draftSort.length - 1"
                  :aria-label="`Turunkan prioritas ${sortDescriptors[rule.key]?.label ?? rule.key}`"
                  title="Turunkan prioritas"
                  @click="moveDraftSortRule(idx, idx + 1)"
                >
                  <ArrowDown class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-xs btn-square h-7 w-7 text-error hover:bg-error/10"
                  :aria-label="`Hapus aturan ${sortDescriptors[rule.key]?.label ?? rule.key}`"
                  title="Hapus aturan"
                  @click="removeDraftSortRule(idx)"
                >
                  <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              <UiSelect
                v-model="rule.key"
                :options="availableSortOptionsFor(idx).map((opt) => ({ label: opt.label, value: opt.key }))"
                :aria-label="`Kolom urutan ke-${idx + 1}`"
                placeholder="Pilih kolom"
                size="sm"
                :searchable="false"
                :clearable="false"
                :page-size="0"
                :show-footer="false"
              />

              <UiSelect
                v-model="rule.direction"
                :options="[
                  { label: getDirectionLabel(sortDescriptors[rule.key], 'asc'), value: 'asc' },
                  { label: getDirectionLabel(sortDescriptors[rule.key], 'desc'), value: 'desc' },
                ]"
                :aria-label="`Arah urutan ke-${idx + 1}`"
                placeholder="Pilih arah"
                size="sm"
                :searchable="false"
                :clearable="false"
                :page-size="0"
                :show-footer="false"
              />
            </div>
          </div>
        </div>

        <p v-else class="rounded-btn bg-[var(--surface-1)] px-3 py-2.5 text-xs text-[var(--text-muted)]">
          Belum ada aturan aktif. Tabel akan kembali ke urutan bawaan.
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <button
            type="button"
            class="btn btn-ghost btn-xs gap-1 text-[var(--accent)]"
            :disabled="!canAddDraftSortRule"
            @click="addDraftSortRule"
          >
            <Plus class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah aturan</span>
          </button>

          <div class="flex items-center gap-1.5">
            <button type="button" class="btn btn-ghost btn-xs" @click="resetSortToDefault">
              Reset
            </button>
            <button type="button" class="btn btn-ghost btn-xs" @click="closeSortPanel(true)">
              Batal
            </button>
            <button type="button" class="btn btn-primary btn-xs" @click="applyDraftSort">
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </UiFloatingPanel>

    <!-- Floating Panel: Table Filters -->
    <UiFloatingPanel
      :open="filterPanelOpen"
      :anchor="filterButtonRef"
      align="end"
      :offset="6"
      panel-role="dialog"
      aria-label="Filter tabel"
      panel-class="w-80 max-w-[calc(100vw-1rem)] rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-3.5 shadow-lg"
      @close="closeFilterPanel(true)"
    >
      <form class="space-y-3" @submit.prevent="applyDraftFilters">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xs font-bold text-[var(--text)]">Filter tabel</h3>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle h-7 w-7"
            aria-label="Tutup panel filter"
            @click="closeFilterPanel(true)"
          >
            <X class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div class="space-y-3">
          <div v-for="cfg in filters" :key="cfg.key" class="space-y-1">
            <label
              v-if="cfg.type === 'number-range'"
              :for="`tbl-filter-${cfg.key}`"
              class="block text-[11px] font-semibold text-[var(--text-muted)]"
            >
              {{ cfg.label }}
            </label>
            <span v-else class="block text-[11px] font-semibold text-[var(--text-muted)]">
              {{ cfg.label }}
            </span>

            <UiSelect
              v-if="cfg.type === 'select'"
              :model-value="typeof draftFilters[cfg.key] === 'string' ? draftFilters[cfg.key] : 'ALL'"
              :options="[{ label: 'Semua', value: 'ALL' }, ...(cfg.options ?? [])]"
              :aria-label="cfg.label"
              placeholder="Semua"
              size="sm"
              :searchable="(cfg.options?.length ?? 0) > 6"
              :clearable="false"
              :page-size="0"
              :show-footer="false"
              @update:model-value="(val) => (draftFilters[cfg.key] = String(val ?? 'ALL'))"
            />

            <div v-else-if="cfg.type === 'number-range'" class="grid grid-cols-2 gap-2">
              <input
                :id="`tbl-filter-${cfg.key}`"
                type="number"
                class="input input-sm w-full text-xs"
                :placeholder="cfg.minPlaceholder ?? 'Minimum'"
                :aria-label="`${cfg.label} minimum`"
                :value="getDraftRangeField(cfg.key, 'min')"
                @input="setDraftRangeField(cfg.key, 'min', ($event.target as HTMLInputElement).value)"
              />
              <input
                type="number"
                class="input input-sm w-full text-xs"
                :placeholder="cfg.maxPlaceholder ?? 'Maksimum'"
                :aria-label="`${cfg.label} maksimum`"
                :value="getDraftRangeField(cfg.key, 'max')"
                @input="setDraftRangeField(cfg.key, 'max', ($event.target as HTMLInputElement).value)"
              />
            </div>

            <div v-else-if="cfg.type === 'date-range'" class="grid grid-cols-1 gap-2">
              <UiDatePicker
                :model-value="getDraftRangeField(cfg.key, 'min')"
                placeholder="Dari tanggal..."
                @update:model-value="(val) => setDraftRangeField(cfg.key, 'min', val)"
              />
              <UiDatePicker
                :model-value="getDraftRangeField(cfg.key, 'max')"
                placeholder="Sampai tanggal..."
                @update:model-value="(val) => setDraftRangeField(cfg.key, 'max', val)"
              />
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <button type="button" class="btn btn-ghost btn-xs" @click="clearAllTableFilters">
            Hapus filter
          </button>
          <div class="flex items-center gap-1.5">
            <button type="button" class="btn btn-ghost btn-xs" @click="closeFilterPanel(true)">
              Batal
            </button>
            <button type="submit" class="btn btn-primary btn-xs">
              Terapkan
            </button>
          </div>
        </div>
      </form>
    </UiFloatingPanel>

    <!-- Floating Panel: Column Visibility & Reordering -->
    <UiFloatingPanel
      :open="columnPanelOpen"
      :anchor="columnButtonRef"
      align="end"
      :offset="6"
      panel-role="dialog"
      aria-label="Atur kolom tabel"
      panel-class="w-80 max-w-[calc(100vw-1rem)] rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-3.5 shadow-lg"
      @close="columnPanelOpen = false"
    >
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-bold text-[var(--text)]">Atur kolom</h3>
            <p class="text-[11px] text-[var(--text-muted)]">
              Seret atau pakai panah untuk memindahkan kolom.
            </p>
          </div>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle h-7 w-7"
            aria-label="Tutup panel kolom"
            @click="toggleColumnPanel"
          >
            <X class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul class="max-h-64 space-y-1 overflow-y-auto">
          <li
            v-for="(col, idx) in configurableColumns"
            :key="col.key"
            draggable="true"
            class="flex items-center justify-between gap-2 rounded-btn bg-[var(--surface-1)] px-2 py-1.5 text-xs"
            @dragstart="onColumnDragStart(idx)"
            @dragover.prevent
            @drop.prevent="onColumnDrop(idx)"
          >
            <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
              <GripVertical class="h-3.5 w-3.5 shrink-0 cursor-grab text-[var(--text-faint)]" aria-hidden="true" />
              <input
                type="checkbox"
                class="checkbox checkbox-xs checkbox-primary"
                :checked="isColumnVisible(col.key)"
                :disabled="isColumnVisible(col.key) && !canHideColumn(col)"
                :aria-label="`Tampilkan kolom ${col.label}`"
                @change="toggleColumnVisibility(col)"
              />
              <span class="truncate font-medium text-[var(--text)]">{{ col.label }}</span>
            </label>

            <div class="flex items-center gap-0.5">
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square h-6 w-6"
                :disabled="idx === 0"
                :aria-label="`Pindahkan kolom ${col.label} ke kiri`"
                title="Geser ke kiri"
                @click="moveConfigurableColumn(idx, idx - 1)"
              >
                <ArrowUp class="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square h-6 w-6"
                :disabled="idx === configurableColumns.length - 1"
                :aria-label="`Pindahkan kolom ${col.label} ke kanan`"
                title="Geser ke kanan"
                @click="moveConfigurableColumn(idx, idx + 1)"
              >
                <ArrowDown class="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </li>
        </ul>

        <div class="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
          <span class="text-[10px] text-[var(--text-faint)]">Checkbox &amp; Aksi terkunci.</span>
          <button type="button" class="btn btn-ghost btn-xs shrink-0 gap-1 whitespace-nowrap" @click="resetColumns">
            <RotateCcw class="h-3 w-3" aria-hidden="true" />
            <span>Reset kolom</span>
          </button>
        </div>
      </div>
    </UiFloatingPanel>

    <!-- Floating Panel: Scoped Export -->
    <UiFloatingPanel
      :open="exportPanelOpen"
      :anchor="exportButtonRef"
      align="end"
      :offset="6"
      panel-role="dialog"
      aria-label="Ekspor data"
      panel-class="w-64 max-w-[calc(100vw-1rem)] rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-3 shadow-lg"
      @close="exportPanelOpen = false"
    >
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[var(--text)]">Ekspor data</h3>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle h-6 w-6"
            aria-label="Tutup panel ekspor"
            @click="toggleExportPanel"
          >
            <X class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <fieldset v-if="selectable && selectedRows.length > 0" class="space-y-1.5 text-xs">
          <legend class="mb-1 text-[11px] font-semibold text-[var(--text-muted)]">Cakupan ekspor</legend>
          <label class="flex cursor-pointer items-center justify-between rounded-btn bg-[var(--surface-1)] px-2.5 py-1.5">
            <span class="flex items-center gap-2">
              <input v-model="exportScope" type="radio" value="all" class="accent-[var(--accent)]" />
              <span>Seluruh hasil</span>
            </span>
            <span class="font-mono text-[11px] text-[var(--text-muted)]">{{ sortedItems.length }}</span>
          </label>
          <label class="flex cursor-pointer items-center justify-between rounded-btn bg-[var(--surface-1)] px-2.5 py-1.5">
            <span class="flex items-center gap-2">
              <input v-model="exportScope" type="radio" value="selected" class="accent-[var(--accent)]" />
              <span>Baris terpilih</span>
            </span>
            <span class="font-mono text-[11px] text-[var(--text-muted)]">{{ selectedRows.length }}</span>
          </label>
        </fieldset>

        <p class="text-[11px] text-[var(--text-muted)]">
          {{ exportRows.length }} baris · {{ exportColumns.length }} kolom terlihat mengikuti urutan aktif.
        </p>

        <p v-if="serverMode" class="text-[11px] text-warning">
          Mode server aktif: ekspor hanya mencakup halaman yang sedang dimuat.
        </p>

        <div class="grid grid-cols-3 gap-1.5">
          <UiButton variant="ghost" size="xs" :loading="exporting" @click="handleExportXLSX">XLSX</UiButton>
          <UiButton variant="ghost" size="xs" @click="handleExportPDF">PDF</UiButton>
          <UiButton variant="ghost" size="xs" @click="handleExportCSV">CSV</UiButton>
        </div>
      </div>
    </UiFloatingPanel>

    <!-- Active Sort & Filter Summary Strip -->
    <div
      v-if="!loading && !error && !manualMode && (activeSort.length || activeFilterChips.length)"
      class="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-1)] px-4 py-2 text-xs sm:px-5"
    >
      <div v-if="activeSort.length" class="flex flex-wrap items-center gap-1.5" aria-live="polite">
        <span class="font-semibold text-[var(--text-muted)]">Urutan:</span>
        <span class="font-medium text-[var(--text)]">{{ sortSummaryText }}</span>
        <button
          v-if="!isDefaultSort"
          type="button"
          class="ml-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
          @click="resetSortToDefault"
        >
          Reset urutan
        </button>
      </div>

      <span v-if="activeSort.length && activeFilterChips.length" class="text-[var(--border-strong)]" aria-hidden="true">|</span>

      <div v-if="activeFilterChips.length" class="flex flex-wrap items-center gap-1.5">
        <span
          v-for="chip in activeFilterChips"
          :key="chip.key"
          class="inline-flex items-center gap-1 rounded-badge bg-[var(--accent-soft)] py-0.5 pl-2 pr-1 text-[11px] font-medium text-[var(--accent)]"
        >
          <span>{{ chip.label }}: {{ chip.valueLabel }}</span>
          <button
            type="button"
            class="inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-[var(--accent)]/15"
            :aria-label="`Hapus filter ${chip.label}`"
            @click="clearSingleFilter(chip.key)"
          >
            <X class="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
        <button
          type="button"
          class="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)] hover:underline"
          @click="clearAllTableFilters"
        >
          Hapus filter
        </button>
      </div>
    </div>

    <!-- Manual Reorder Blocked Explanation -->
    <div
      v-if="manualBlockedNotice"
      role="status"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-warning/10 px-4 py-2.5 text-xs sm:px-5"
    >
      <p class="text-[var(--text)]">
        Susun baris manual membutuhkan daftar lengkap tanpa {{ manualBlockReason.join(', ') }} yang aktif.
      </p>
      <div class="flex items-center gap-2">
        <button type="button" class="btn btn-ghost btn-xs" @click="manualBlockedNotice = false">
          Tutup
        </button>
        <button type="button" class="btn btn-primary btn-xs" @click="clearAndStartManualReorder">
          Siapkan daftar lengkap
        </button>
      </div>
    </div>

    <!-- Manual Reorder Active Banner -->
    <div
      v-if="manualMode"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs sm:px-5"
    >
      <div>
        <p class="font-semibold text-[var(--text)]">
          Mode susun urutan manual (pratinjau {{ manualDraftRows.length }} baris)
        </p>
        <p class="text-[11px] text-[var(--text-muted)]">
          Seret baris, gunakan tombol Naik/Turun, atau isi nomor posisi lalu simpan.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-ghost btn-xs"
          :disabled="manualSaving"
          @click="cancelManualReorder"
        >
          Batal
        </button>
        <UiButton
          variant="primary"
          size="xs"
          :loading="manualSaving"
          @click="saveManualReorder"
        >
          Simpan urutan
        </UiButton>
      </div>
    </div>

    <!-- Manual Reorder Error with Retry -->
    <div
      v-if="manualError"
      role="alert"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-error/20 bg-error/10 px-4 py-2.5 text-xs text-error sm:px-5"
    >
      <span>{{ manualError }}</span>
      <button
        v-if="failedManualRows"
        type="button"
        class="btn btn-error btn-xs"
        @click="retryManualReorder"
      >
        Coba lagi
      </button>
    </div>

    <p v-if="exportError" role="alert" class="border-b border-error/20 bg-error/10 px-4 py-2.5 text-xs text-error sm:px-5">
      {{ exportError }}
    </p>

    <div v-if="loading" role="status" class="p-4 text-sm text-[var(--text-muted)]">
      <slot name="loading">
        <span class="sr-only">Memuat data...</span>
        <div v-for="row in 5" :key="row" class="flex items-center gap-3 py-4 sm:gap-6">
          <UiSkeleton v-for="col in visibleColumns.slice(0, 6)" :key="col.key" class="min-w-0 flex-1" />
        </div>
      </slot>
    </div>
    <div v-else-if="error" role="alert" class="p-8 text-center text-sm text-error">
      <slot name="error">{{ error }}</slot>
    </div>

    <template v-else>
      <!-- Screen-reader summary of complete active sort and drag updates -->
      <p v-if="activeSort.length" class="sr-only" aria-live="polite">
        Tabel diurutkan menurut {{ sortSummaryText }}.
      </p>
      <p v-if="dragAnnouncement" class="sr-only" aria-live="polite">
        {{ dragAnnouncement }}
      </p>

      <!-- Bulk Action Toolbar -->
      <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="-translate-y-1 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-1 opacity-0"
      >
        <div
          v-if="selectable && !manualMode && selectedKeys.size > 0"
          class="flex flex-wrap items-center justify-between gap-3 border-b border-primary/20 bg-primary/10 px-4 py-2.5 text-xs sm:px-5"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="badge badge-primary badge-sm font-bold">
              {{ selectedKeys.size }} terpilih
            </span>
            <span class="font-medium text-base-content/75">
              dari total {{ items.length }} data
            </span>
            <span v-if="hiddenSelectedCount > 0" class="text-[11px] font-semibold text-warning">
              ({{ visibleSelectedRows.length }} tampil, {{ hiddenSelectedCount }} tersembunyi oleh filter)
            </span>
          </div>
          <div class="flex items-center gap-2">
            <button
              v-if="onBulkDelete"
              type="button"
              class="btn btn-ghost btn-xs text-error hover:bg-error/15"
              @click="requestBulkDelete"
            >
              Hapus Pilihan
            </button>
            <button
              type="button"
              class="btn btn-ghost btn-xs text-base-content/60"
              @click="clearSelection"
            >
              Batal
            </button>
          </div>
        </div>
      </Transition>

      <!-- Bounded Horizontal Scroll Container with Subtle Overflow Edge Cues -->
      <div class="relative">
        <div
          v-if="canScrollLeft"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-r from-[var(--surface-card)] to-transparent"
        />
        <div
          v-if="canScrollRight"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-[var(--surface-card)] to-transparent"
        />
        <div ref="tableScrollRef" class="overflow-x-auto" @scroll.passive="updateScrollHints">
        <table class="table table-hover" :aria-label="exportTitle">
          <thead>
            <tr>
              <th v-if="isDirectRowDragActive" class="w-9 px-2 py-3.5 first:pl-3 sm:first:pl-4">
                <span class="sr-only">Urutan baris</span>
              </th>

              <th v-if="selectable && !manualMode" class="w-10 px-4 py-3.5 first:pl-4 sm:first:pl-5">
                <input
                  type="checkbox"
                  class="checkbox checkbox-sm checkbox-primary"
                  :checked="isAllSelected"
                  aria-label="Pilih semua di halaman ini"
                  :disabled="!pageKeys.length"
                  :indeterminate="partial"
                  @change="toggleKeys(pageKeys, isAllSelected)"
                />
              </th>

              <th v-if="manualMode" class="w-36 whitespace-nowrap px-3 py-3.5 text-left first:pl-4 sm:first:pl-5">
                Posisi
              </th>

              <th
                v-for="col in visibleColumns"
                :key="col.key"
                :style="{ width: col.width }"
                :draggable="canDragColumns && !isColumnLocked(col)"
                class="select-none whitespace-nowrap transition-colors first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5"
                :class="[
                  col.sortable && !manualMode && col.key !== 'actions' ? 'hover:bg-base-300/60' : '',
                  canDragColumns && !isColumnLocked(col) ? 'cursor-grab active:cursor-grabbing' : '',
                  headerDragKey === col.key ? 'opacity-45' : '',
                  headerDropKey === col.key && headerDropSide === 'left'
                    ? 'shadow-[inset_2px_0_0_0_var(--accent)]'
                    : '',
                  headerDropKey === col.key && headerDropSide === 'right'
                    ? 'shadow-[inset_-2px_0_0_0_var(--accent)]'
                    : '',
                  col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left',
                ]"
                :aria-sort="
                  isPrimarySortKey(col.key)
                    ? activeSort[0].direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                "
                @dragstart="onHeaderDragStart(col, $event)"
                @dragover="onHeaderDragOver(col, $event)"
                @drop.prevent="onHeaderDrop(col)"
                @dragend="clearHeaderDragState"
              >
                <button
                  v-if="col.sortable && col.key !== 'actions' && !manualMode"
                  type="button"
                  class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  :title="`${col.label}: klik untuk urutkan, Shift+klik untuk urutan bertingkat`"
                  @click="handleHeaderSort(col, $event)"
                >
                  <span>{{ col.label }}</span>
                  <span aria-hidden="true" class="inline-flex items-center gap-0.5 text-base-content/40">
                    <ArrowUp v-if="getSortDirection(col.key) === 'asc'" class="h-3.5 w-3.5 text-primary" />
                    <ArrowDown v-else-if="getSortDirection(col.key) === 'desc'" class="h-3.5 w-3.5 text-primary" />
                    <ArrowUpDown v-else class="h-3.5 w-3.5" />
                    <span
                      v-if="activeSort.length > 1 && getSortRuleIndex(col.key) !== -1"
                      class="rounded bg-[var(--accent-soft)] px-1 text-[10px] font-bold leading-tight text-[var(--accent)]"
                    >
                      {{ getSortRuleIndex(col.key) + 1 }}
                    </span>
                  </span>
                </button>
                <span v-else>{{ col.label }}</span>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(row, idx) in paginatedItems"
              :key="getKey(row)"
              :draggable="manualMode || isDirectRowDragActive"
              :class="[
                !manualMode && selectedKeys.has(getKey(row)) ? 'bg-primary/10' : '',
                manualMode ? 'cursor-move' : '',
                draggedRowIdx === idx ? 'opacity-45 bg-[var(--accent-soft)]' : '',
                dropRowIdx === idx && dropRowEdge === 'top'
                  ? 'shadow-[inset_0_2px_0_0_var(--accent)]'
                  : '',
                dropRowIdx === idx && dropRowEdge === 'bottom'
                  ? 'shadow-[inset_0_-2px_0_0_var(--accent)]'
                  : '',
              ]"
              @dragstart="onRowDragStart(idx, $event)"
              @dragover="onRowDragOver(idx, $event)"
              @drop.prevent="onRowDrop(idx)"
              @dragend="clearRowDragState"
            >
              <td v-if="isDirectRowDragActive" class="w-9 px-2 py-3 first:pl-3 sm:first:pl-4">
                <button
                  type="button"
                  class="inline-flex h-7 w-7 cursor-grab items-center justify-center rounded-btn text-[var(--text-faint)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text)] active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  :aria-label="`Seret atau gunakan Panah Atas/Bawah untuk memindahkan baris ${(currentPage - 1) * pageSize + idx + 1}`"
                  title="Seret untuk mengubah urutan (atau Panah Atas/Bawah)"
                  @keydown.up.prevent="moveDirectRowByOffset(idx, -1)"
                  @keydown.down.prevent="moveDirectRowByOffset(idx, 1)"
                >
                  <GripVertical class="h-4 w-4" aria-hidden="true" />
                </button>
              </td>

              <td v-if="selectable && !manualMode" class="w-10 px-4 py-3.5 first:pl-4 sm:first:pl-5">
                <input
                  type="checkbox"
                  class="checkbox checkbox-sm checkbox-primary"
                  :checked="selectedKeys.has(getKey(row))"
                  :aria-label="'Pilih baris ' + ((currentPage - 1) * pageSize + idx + 1)"
                  @change="toggleKeys([getKey(row)], selectedKeys.has(getKey(row)))"
                />
              </td>

              <td v-if="manualMode" class="w-36 whitespace-nowrap px-3 py-2.5 first:pl-4 sm:first:pl-5">
                <div class="flex items-center gap-1">
                  <GripVertical class="h-4 w-4 shrink-0 text-[var(--text-faint)]" aria-hidden="true" />
                  <input
                    type="number"
                    min="1"
                    :max="manualDraftRows.length"
                    :value="idx + 1"
                    :aria-label="`Posisi baris ${idx + 1}`"
                    class="input input-xs w-14 text-center font-mono"
                    @change="handleManualPositionChange(idx, $event)"
                  />
                  <button
                    type="button"
                    class="btn btn-ghost btn-xs btn-square h-7 w-7"
                    :disabled="idx === 0"
                    :aria-label="`Naikkan baris ${idx + 1}`"
                    title="Naik"
                    @click="moveManualRow(idx, idx - 1)"
                  >
                    <ArrowUp class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    class="btn btn-ghost btn-xs btn-square h-7 w-7"
                    :disabled="idx === manualDraftRows.length - 1"
                    :aria-label="`Turunkan baris ${idx + 1}`"
                    title="Turun"
                    @click="moveManualRow(idx, idx + 1)"
                  >
                    <ArrowDown class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </td>

              <td
                v-for="col in visibleColumns"
                :key="col.key"
                class="first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5"
                :class="[
                  col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left',
                ]"
              >
                <slot :name="`cell-${col.key}`" :item="row" :value="row[col.key]">
                  {{ col.render ? col.render(row) : row[col.key] }}
                </slot>
              </td>
            </tr>

            <tr v-if="paginatedItems.length === 0">
              <td :colspan="totalColSpan" class="py-12 text-center">
                <div class="flex flex-col items-center gap-2 text-sm text-[var(--text-muted)]">
                  <template v-if="searchQuery.trim()">
                    <p role="status">Tidak ada hasil untuk "{{ searchQuery }}".</p>
                    <div class="flex flex-wrap items-center justify-center gap-2">
                      <button type="button" class="btn btn-sm" @click="searchQuery = ''">
                        Hapus pencarian
                      </button>
                      <button
                        v-if="activeFilterChips.length"
                        type="button"
                        class="btn btn-ghost btn-sm"
                        @click="clearAllTableFilters"
                      >
                        Hapus filter
                      </button>
                    </div>
                  </template>
                  <template v-else-if="activeFilterChips.length">
                    <p role="status">Tidak ada data yang cocok dengan filter tabel aktif.</p>
                    <button type="button" class="btn btn-sm" @click="clearAllTableFilters">
                      Hapus filter
                    </button>
                  </template>
                  <slot v-else name="empty">Belum ada data untuk ditampilkan.</slot>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>

      <!-- Pagination Footer -->
      <div
        v-if="!manualMode"
        class="flex flex-col gap-3 border-t border-[var(--border)] p-4 text-xs text-base-content/70 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div class="flex flex-wrap items-center gap-3">
          <span>
            Menampilkan
            <strong class="font-bold text-base-content">
              {{ effectiveTotalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1 }}
            </strong>
            -
            <strong class="font-bold text-base-content">
              {{ Math.min(currentPage * pageSize, effectiveTotalCount) }}
            </strong>
            dari
            <strong class="font-bold text-base-content">{{ effectiveTotalCount }}</strong>
            data
          </span>

          <div class="hidden items-center rounded-btn border border-base-300/80 bg-base-200/50 p-0.5 sm:inline-flex">
            <button
              v-for="size in pageSizeOptions.filter(validSize)"
              :key="size"
              type="button"
              :aria-label="size + ' baris per halaman'"
              class="rounded-btn px-2 py-0.5 text-[11px] font-semibold transition-colors"
              :class="
                pageSize === size
                  ? 'bg-primary text-primary-content shadow-none'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              "
              :aria-pressed="pageSize === size"
              @click="pageSize = size"
            >
              {{ size }}
            </button>
          </div>
        </div>

        <div class="flex items-center gap-1 self-end sm:self-auto">
          <button
            type="button"
            class="btn btn-xs btn-square border-transparent bg-base-200/70 text-[var(--text-muted)] shadow-none hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
            aria-label="Previous page"
            :disabled="currentPage <= 1"
            @click="currentPage--"
          >
            <ChevronLeft class="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            v-for="p in pageNumbers"
            :key="p"
            type="button"
            class="btn btn-xs h-7 min-w-7 rounded-btn font-medium"
            :class="
              p === currentPage
                ? 'btn-active'
                : 'border-transparent bg-base-200/70 text-[var(--text-muted)] shadow-none hover:bg-[var(--surface-raised)] hover:text-[var(--text)]'
            "
            :aria-current="p === currentPage ? 'page' : undefined"
            @click="currentPage = p"
          >
            {{ p }}
          </button>

          <button
            type="button"
            class="btn btn-xs btn-square border-transparent bg-base-200/70 text-[var(--text-muted)] shadow-none hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
            aria-label="Next page"
            :disabled="currentPage >= totalPages"
            @click="currentPage++"
          >
            <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </template>

    <!-- Confirmation Modal when Bulk Delete Involves Hidden Selected Rows -->
    <UiModal
      v-model="hiddenDeleteModalOpen"
      title="Konfirmasi cakupan penghapusan"
      subtitle="Sebagian baris yang dipilih sedang tersembunyi oleh pencarian atau filter."
      max-width="sm"
    >
      <div class="space-y-2 text-sm text-[var(--text-muted)]">
        <p>
          Total terpilih: <strong class="text-[var(--text)]">{{ selectedRows.length }} baris</strong>
          ({{ visibleSelectedRows.length }} cocok dengan tampilan saat ini, {{ hiddenSelectedCount }} tersembunyi).
        </p>
        <p>Pilih baris mana yang ingin Anda hapus agar baris tersembunyi tidak terhapus tanpa sengaja.</p>
      </div>

      <template #footer>
        <div class="flex flex-wrap justify-end gap-2">
          <UiButton variant="ghost" size="sm" @click="hiddenDeleteModalOpen = false">Batal</UiButton>
          <UiButton
            v-if="visibleSelectedRows.length > 0"
            outline
            size="sm"
            @click="confirmBulkDelete('visible')"
          >
            Hapus yang tampil ({{ visibleSelectedRows.length }})
          </UiButton>
          <UiButton variant="error" size="sm" @click="confirmBulkDelete('all')">
            Hapus semua terpilih ({{ selectedRows.length }})
          </UiButton>
        </div>
      </template>
    </UiModal>
  </div>
</template>
