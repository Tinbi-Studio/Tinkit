export type FloatingAlign = 'start' | 'end'
export type FloatingSide = 'bottom' | 'top' | 'left' | 'right' | 'auto'
export type FloatingPlacement = 'bottom' | 'top' | 'left' | 'right'

export interface FloatingAnchorRect {
  top: number
  left: number
  width: number
  height: number
}

export interface FloatingPanelSize {
  width: number
  height: number
}

export interface FloatingViewport {
  width: number
  height: number
}

export interface FloatingOptions {
  align?: FloatingAlign
  side?: FloatingSide
  offset?: number
  padding?: number
  matchWidth?: boolean
  constrainToSide?: boolean
}

export interface FloatingResult {
  top: number
  left: number
  width: number | null
  maxHeight: number | null
  placement: FloatingPlacement
}

const MIN_PANEL_HEIGHT = 120
const MIN_CONSTRAINED_SIDE_HEIGHT = 180

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function computeFloatingPosition(
  anchor: FloatingAnchorRect,
  panel: FloatingPanelSize,
  viewport: FloatingViewport,
  options: FloatingOptions = {},
): FloatingResult {
  const align = options.align ?? 'start'
  const side = options.side ?? 'auto'
  const offset = options.offset ?? 6
  const padding = options.padding ?? 8

  const spaceBelow = viewport.height - (anchor.top + anchor.height) - offset - padding
  const spaceAbove = anchor.top - offset - padding

  let placement: FloatingPlacement
  if (side === 'top' || side === 'bottom' || side === 'left' || side === 'right') {
    placement = side
  } else {
    const shouldFlip = panel.height > spaceBelow && spaceAbove > spaceBelow
    placement = shouldFlip ? 'top' : 'bottom'
  }

  const isVertical = placement === 'top' || placement === 'bottom'
  const viewportLimit = Math.max(viewport.height - padding * 2, MIN_PANEL_HEIGHT)
  const availableSideSpace = isVertical
    ? Math.max(placement === 'bottom' ? spaceBelow : spaceAbove, 0)
    : viewportLimit
  // Scrollable panels (e.g. UiSelect) can opt in to capping to the chosen side
  // so they stay cleanly above/below the trigger without covering it, while
  // fixed-layout panels (e.g. calendars) still cap to the full viewport.
  const heightLimit =
    options.constrainToSide && isVertical && availableSideSpace >= MIN_CONSTRAINED_SIDE_HEIGHT
      ? Math.min(viewportLimit, availableSideSpace)
      : viewportLimit
  const maxHeight = panel.height > heightLimit ? heightLimit : null
  const effectiveHeight = Math.min(panel.height, maxHeight ?? panel.height)
  const width = options.matchWidth && isVertical ? anchor.width : null
  const effectiveWidth = width ?? panel.width

  let top: number
  let left: number

  if (placement === 'bottom') {
    top = anchor.top + anchor.height + offset
    left = align === 'start' ? anchor.left : anchor.left + anchor.width - effectiveWidth
  } else if (placement === 'top') {
    top = anchor.top - offset - effectiveHeight
    left = align === 'start' ? anchor.left : anchor.left + anchor.width - effectiveWidth
  } else if (placement === 'right') {
    top = anchor.top + anchor.height / 2 - effectiveHeight / 2
    left = anchor.left + anchor.width + offset
  } else {
    top = anchor.top + anchor.height / 2 - effectiveHeight / 2
    left = anchor.left - effectiveWidth - offset
  }

  top = clamp(top, padding, Math.max(viewport.height - effectiveHeight - padding, padding))
  left = clamp(left, padding, Math.max(viewport.width - effectiveWidth - padding, padding))

  return {
    top: Math.round(top),
    left: Math.round(left),
    width: width === null ? null : Math.round(width),
    maxHeight: maxHeight === null ? null : Math.round(maxHeight),
    placement,
  }
}

export interface FloatingStackEntry {
  id: number
  getPanel: () => HTMLElement | null
  getAnchor: () => HTMLElement | null
}

const openFloatingStack: FloatingStackEntry[] = []
let nextFloatingId = 0

export function createFloatingStackEntry(
  getPanel: () => HTMLElement | null,
  getAnchor: () => HTMLElement | null,
): FloatingStackEntry {
  nextFloatingId += 1
  return { id: nextFloatingId, getPanel, getAnchor }
}

export function getFloatingStackIndex(entryId: number): number {
  return openFloatingStack.findIndex((item) => item.id === entryId)
}

export function pushFloatingStackEntry(entry: FloatingStackEntry): void {
  if (getFloatingStackIndex(entry.id) === -1) openFloatingStack.push(entry)
}

export function removeFloatingStackEntry(entryId: number): void {
  const idx = getFloatingStackIndex(entryId)
  if (idx !== -1) openFloatingStack.splice(idx, 1)
}

export function isTopFloatingPanel(entryId: number): boolean {
  return openFloatingStack.length === 0 || openFloatingStack[openFloatingStack.length - 1].id === entryId
}

export function isTargetInsideUpperFloatingPanel(entryId: number, target: Node): boolean {
  const myIdx = getFloatingStackIndex(entryId)
  if (myIdx === -1) return false
  for (let i = myIdx + 1; i < openFloatingStack.length; i++) {
    const upper = openFloatingStack[i]
    if (upper.getPanel()?.contains(target) || upper.getAnchor()?.contains(target)) {
      return true
    }
  }
  return false
}
