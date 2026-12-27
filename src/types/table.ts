export type SortDirection = 'asc' | 'desc' | null
export type ActiveSortDirection = 'asc' | 'desc'
export type TableSortType = 'text' | 'number' | 'date' | 'status'
export type TableFilterType = 'select' | 'number-range' | 'date-range'

export interface TableSortRule {
  key: string
  direction: ActiveSortDirection
}

export interface TableSortOption<T = any> {
  key: string
  label: string
  sortType?: TableSortType
  sortValue?: (row: T) => unknown
  sortCompare?: (a: T, b: T) => number
  statusOrder?: Record<string, number>
  ascLabel?: string
  descLabel?: string
}

export interface TableFilterOption {
  label: string
  value: string
}

export interface TableFilterConfig<T = any> {
  key: string
  label: string
  type: TableFilterType
  options?: TableFilterOption[]
  valueGetter?: (row: T) => unknown
  minPlaceholder?: string
  maxPlaceholder?: string
}

export interface TableFilterRangeValue {
  min?: string
  max?: string
}

export type TableFilterState = Record<string, string | TableFilterRangeValue | undefined>

export interface TableColumn<T = any> {
  key: string
  label: string
  sortable?: boolean
  sortType?: TableSortType
  sortValue?: (row: T) => unknown
  sortCompare?: (a: T, b: T) => number
  statusOrder?: Record<string, number>
  ascLabel?: string
  descLabel?: string
  align?: 'left' | 'center' | 'right'
  width?: string
  render?: (row: T) => any
  hideable?: boolean
  pinned?: 'left' | 'right'
  defaultVisible?: boolean
  exportable?: boolean
  exportValue?: (row: T) => unknown
}

export interface TablePreferences {
  version: number
  columnOrder: string[]
  hiddenColumns: string[]
  pageSize?: number
}

export interface TableServerQuery {
  page: number
  pageSize: number
  search: string
  sort: TableSortRule[]
  filters: TableFilterState
  requestId: number
}
