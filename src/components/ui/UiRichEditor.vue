<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ClipboardType,
  Code,
  Eraser,
  ExternalLink,
  FileCode,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  MoreHorizontal,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-vue-next'
import { normalizeSafeLinkUrl, plainTextToRichHtml, sanitizeRichText } from '@/utils/richText'
import { stripRichText } from '@/utils/mail'
import UiFloatingPanel from '@/components/ui/UiFloatingPanel.vue'

export interface UiRichEditorProps {
  modelValue?: string
  label?: string
  placeholder?: string
  hint?: string
  minHeight?: string
}

const props = withDefaults(defineProps<UiRichEditorProps>(), {
  modelValue: '',
  label: undefined,
  placeholder: 'Mulai menulis konten di sini...',
  hint: undefined,
  minHeight: '180px',
})

const emit = defineEmits<{
  'update:modelValue': [html: string]
}>()

const MAX_HISTORY = 100
const TYPING_COALESCE_MS = 500

const labelId = useId()
const linkUrlInputId = useId()
const linkTextInputId = useId()
const linkErrorId = useId()

const rootRef = ref<HTMLElement | null>(null)
const toolbarRef = ref<HTMLElement | null>(null)
const editorRef = ref<HTMLElement | null>(null)
const sourceRef = ref<HTMLTextAreaElement | null>(null)
const linkButtonRef = ref<HTMLButtonElement | null>(null)
const moreButtonRef = ref<HTMLButtonElement | null>(null)
const linkUrlInputRef = ref<HTMLInputElement | null>(null)

const showSourceCode = ref(false)
const isCompact = ref(false)
const pastePlainTextMode = ref(false)
const moreMenuOpen = ref(false)
const linkPanelOpen = ref(false)

const initialClean = sanitizeRichText(props.modelValue)
const rawHtml = ref(initialClean)
const lastEmittedHtml = ref(initialClean)

const history = ref<string[]>([initialClean])
const historyIndex = ref(0)
let lastPushAt = 0
let lastPushWasTyping = false
let nextPastePlain = false
let resizeObserver: ResizeObserver | null = null
let resizeRafId: number | null = null

let savedRange: Range | null = null
const editingLinkEl = ref<HTMLAnchorElement | null>(null)

const linkForm = reactive({
  url: '',
  text: '',
  error: '',
})

const activeFormats = reactive({
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  h2: false,
  h3: false,
  blockquote: false,
  pre: false,
  ul: false,
  ol: false,
  alignLeft: false,
  alignCenter: false,
  alignRight: false,
  link: false,
})

const canUndo = computed(() => !showSourceCode.value && historyIndex.value > 0)
const canRedo = computed(
  () => !showSourceCode.value && historyIndex.value < history.value.length - 1,
)
const hasSecondaryActive = computed(
  () =>
    activeFormats.h2 ||
    activeFormats.h3 ||
    activeFormats.blockquote ||
    activeFormats.pre ||
    activeFormats.alignCenter ||
    activeFormats.alignRight ||
    pastePlainTextMode.value ||
    (isCompact.value && (activeFormats.strikeThrough || activeFormats.ul || activeFormats.ol)),
)
const safePreviewLinkUrl = computed(() => normalizeSafeLinkUrl(linkForm.url))

function resetHistory(html: string) {
  history.value = [html]
  historyIndex.value = 0
  lastPushAt = 0
  lastPushWasTyping = false
}

function recordHistory(html: string, immediate: boolean) {
  const current = history.value[historyIndex.value]
  if (html === current) return

  const now = Date.now()
  if (
    !immediate &&
    lastPushWasTyping &&
    historyIndex.value > 0 &&
    historyIndex.value === history.value.length - 1 &&
    now - lastPushAt < TYPING_COALESCE_MS
  ) {
    history.value[historyIndex.value] = html
    lastPushAt = now
    return
  }

  const nextStack = history.value.slice(0, historyIndex.value + 1)
  nextStack.push(html)
  if (nextStack.length > MAX_HISTORY) {
    nextStack.shift()
  }
  history.value = nextStack
  historyIndex.value = nextStack.length - 1
  lastPushAt = now
  lastPushWasTyping = !immediate
}

function queryState(command: string): boolean {
  try {
    return typeof document.queryCommandState === 'function'
      ? Boolean(document.queryCommandState(command))
      : false
  } catch {
    return false
  }
}

function findAncestorTag(node: Node | null, tagNames: string[]): HTMLElement | null {
  const root = editorRef.value
  if (!root || !node) return null
  let current: Node | null = node.nodeType === Node.TEXT_NODE ? node.parentElement : node
  while (current && current !== root) {
    if (current instanceof HTMLElement && tagNames.includes(current.tagName)) {
      return current
    }
    current = current.parentNode
  }
  return null
}

function findNearestBlock(node: Node | null): HTMLElement | null {
  return findAncestorTag(node, ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'PRE', 'LI'])
}

function selectionIsInsideEditor(): Selection | null {
  const root = editorRef.value
  if (!root || typeof window.getSelection !== 'function') return null
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return null
  const range = selection.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  return selection
}

function clearActiveFormats() {
  activeFormats.bold = false
  activeFormats.italic = false
  activeFormats.underline = false
  activeFormats.strikeThrough = false
  activeFormats.h2 = false
  activeFormats.h3 = false
  activeFormats.blockquote = false
  activeFormats.pre = false
  activeFormats.ul = false
  activeFormats.ol = false
  activeFormats.alignLeft = false
  activeFormats.alignCenter = false
  activeFormats.alignRight = false
  activeFormats.link = false
}

function refreshActiveFormats() {
  if (showSourceCode.value) {
    clearActiveFormats()
    return
  }
  const selection = selectionIsInsideEditor()
  if (!selection) return

  const anchor = selection.anchorNode
  activeFormats.bold = queryState('bold') || Boolean(findAncestorTag(anchor, ['STRONG', 'B']))
  activeFormats.italic = queryState('italic') || Boolean(findAncestorTag(anchor, ['EM', 'I']))
  activeFormats.underline = queryState('underline') || Boolean(findAncestorTag(anchor, ['U']))
  activeFormats.strikeThrough =
    queryState('strikeThrough') || Boolean(findAncestorTag(anchor, ['S', 'STRIKE', 'DEL']))

  activeFormats.h2 = Boolean(findAncestorTag(anchor, ['H2']))
  activeFormats.h3 = Boolean(findAncestorTag(anchor, ['H3']))
  activeFormats.blockquote = Boolean(findAncestorTag(anchor, ['BLOCKQUOTE']))
  activeFormats.pre = Boolean(findAncestorTag(anchor, ['PRE']))
  activeFormats.ul = queryState('insertUnorderedList') || Boolean(findAncestorTag(anchor, ['UL']))
  activeFormats.ol = queryState('insertOrderedList') || Boolean(findAncestorTag(anchor, ['OL']))

  const block = findNearestBlock(anchor)
  const align = block?.style.textAlign.toLowerCase() ?? ''
  activeFormats.alignCenter = align === 'center' || queryState('justifyCenter')
  activeFormats.alignRight = align === 'right' || queryState('justifyRight')
  activeFormats.alignLeft =
    align === 'left' || (!activeFormats.alignCenter && !activeFormats.alignRight && queryState('justifyLeft'))

  activeFormats.link = Boolean(findAncestorTag(anchor, ['A']))
}

function captureSelection() {
  const selection = selectionIsInsideEditor()
  if (!selection) {
    savedRange = null
    return
  }
  savedRange = selection.getRangeAt(0).cloneRange()
}

function restoreSelection() {
  const root = editorRef.value
  if (!root) return
  root.focus()
  if (!savedRange || typeof window.getSelection !== 'function') return
  if (!root.contains(savedRange.commonAncestorContainer)) return
  const selection = window.getSelection()
  if (!selection) return
  selection.removeAllRanges()
  selection.addRange(savedRange)
}

function placeCaretAfter(node: Node) {
  if (typeof window.getSelection !== 'function') return
  const selection = window.getSelection()
  if (!selection) return
  const range = document.createRange()
  range.setStartAfter(node)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
  savedRange = range.cloneRange()
}

function placeCaretAtEnd() {
  const root = editorRef.value
  if (!root || typeof window.getSelection !== 'function') return
  const selection = window.getSelection()
  if (!selection) return
  const range = document.createRange()
  range.selectNodeContents(root)
  range.collapse(false)
  selection.removeAllRanges()
  selection.addRange(range)
}

function emitHtml(clean: string) {
  rawHtml.value = clean
  lastEmittedHtml.value = clean
  emit('update:modelValue', clean)
}

function syncFromEditor(immediateHistory = false) {
  if (!editorRef.value) return
  const clean = sanitizeRichText(editorRef.value.innerHTML)
  emitHtml(clean)
  recordHistory(clean, immediateHistory)
  refreshActiveFormats()
}

function syncFromTextarea() {
  const clean = sanitizeRichText(rawHtml.value)
  lastEmittedHtml.value = clean
  emit('update:modelValue', clean)
}

function applyHtmlToEditor(html: string, moveCaret = false) {
  const clean = sanitizeRichText(html)
  if (editorRef.value && editorRef.value.innerHTML !== clean) {
    editorRef.value.innerHTML = clean
  }
  emitHtml(clean)
  if (moveCaret && editorRef.value && !showSourceCode.value) {
    editorRef.value.focus()
    placeCaretAtEnd()
  }
  refreshActiveFormats()
}

function insertHtmlAtSelection(html: string) {
  const root = editorRef.value
  if (!root) return
  const clean = sanitizeRichText(html)
  if (!clean) return

  root.focus()
  const selection = selectionIsInsideEditor()
  if (selection) {
    const range = selection.getRangeAt(0)
    range.deleteContents()
    const template = document.createElement('template')
    template.innerHTML = clean
    const fragment = template.content
    const lastNode = fragment.lastChild
    range.insertNode(fragment)
    if (lastNode) placeCaretAfter(lastNode)
    return
  }

  root.innerHTML += clean
  placeCaretAtEnd()
}

function execCommandSafe(command: string, value?: string): boolean {
  try {
    if (typeof document.execCommand === 'function') {
      return document.execCommand(command, false, value)
    }
  } catch {
    return false
  }
  return false
}

function exec(command: string, value?: string) {
  if (showSourceCode.value) return
  moreMenuOpen.value = false
  restoreSelection()
  editorRef.value?.focus()

  if (command === 'formatBlock' && value) {
    const targetTag = value.toUpperCase()
    const selection = selectionIsInsideEditor()
    const existingBlock = selection ? findAncestorTag(selection.anchorNode, [targetTag]) : null
    const nextTag = existingBlock && targetTag !== 'P' ? 'P' : targetTag
    execCommandSafe('formatBlock', nextTag)
  } else if (command === 'removeFormat') {
    execCommandSafe('removeFormat')
    const selection = selectionIsInsideEditor()
    const block = selection ? findNearestBlock(selection.anchorNode) : null
    if (block) {
      block.style.textAlign = ''
      if (['H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'PRE'].includes(block.tagName)) {
        execCommandSafe('formatBlock', 'P')
      }
    }
  } else {
    execCommandSafe(command, value)
  }

  syncFromEditor(true)
  captureSelection()
}

function undo() {
  if (!canUndo.value) return
  moreMenuOpen.value = false
  linkPanelOpen.value = false
  historyIndex.value -= 1
  lastPushWasTyping = false
  applyHtmlToEditor(history.value[historyIndex.value], true)
}

function redo() {
  if (!canRedo.value) return
  moreMenuOpen.value = false
  linkPanelOpen.value = false
  historyIndex.value += 1
  lastPushWasTyping = false
  applyHtmlToEditor(history.value[historyIndex.value], true)
}

function openLinkPanel() {
  if (showSourceCode.value) return
  moreMenuOpen.value = false
  captureSelection()

  const selection = selectionIsInsideEditor()
  const anchorNode = selection?.anchorNode ?? savedRange?.commonAncestorContainer ?? null
  const existing = findAncestorTag(anchorNode, ['A']) as HTMLAnchorElement | null
  editingLinkEl.value = existing

  if (existing) {
    linkForm.url = existing.getAttribute('href') ?? ''
    linkForm.text = existing.textContent ?? ''
  } else {
    linkForm.url = ''
    linkForm.text = savedRange ? savedRange.toString() : ''
  }
  linkForm.error = ''
  linkPanelOpen.value = true

  nextTick(() => {
    linkUrlInputRef.value?.focus()
    linkUrlInputRef.value?.select()
  })
}

function closeLinkPanel(restoreFocus = true) {
  if (!linkPanelOpen.value) return
  linkPanelOpen.value = false
  linkForm.error = ''
  editingLinkEl.value = null
  if (restoreFocus) {
    nextTick(() => {
      restoreSelection()
      refreshActiveFormats()
    })
  }
}

function applyLink() {
  const safeUrl = normalizeSafeLinkUrl(linkForm.url)
  if (!safeUrl) {
    linkForm.error = 'Masukkan URL valid dengan https://, http://, mailto:, atau tel:.'
    linkUrlInputRef.value?.focus()
    return
  }

  const label = linkForm.text.trim() || safeUrl
  const root = editorRef.value
  if (!root) return

  const targetAnchor = editingLinkEl.value
  linkPanelOpen.value = false
  linkForm.error = ''
  editingLinkEl.value = null

  if (targetAnchor && root.contains(targetAnchor)) {
    targetAnchor.setAttribute('href', safeUrl)
    targetAnchor.textContent = label
    root.focus()
    placeCaretAfter(targetAnchor)
  } else {
    restoreSelection()
    const anchor = document.createElement('a')
    anchor.setAttribute('href', safeUrl)
    anchor.textContent = label

    const selection = selectionIsInsideEditor()
    if (selection) {
      const range = selection.getRangeAt(0)
      range.deleteContents()
      range.insertNode(anchor)
      placeCaretAfter(anchor)
    } else {
      root.appendChild(anchor)
      root.focus()
      placeCaretAfter(anchor)
    }
  }

  syncFromEditor(true)
}

function removeLink() {
  const root = editorRef.value
  const targetAnchor = editingLinkEl.value
  linkPanelOpen.value = false
  linkForm.error = ''
  editingLinkEl.value = null

  if (root && targetAnchor && root.contains(targetAnchor)) {
    const parent = targetAnchor.parentNode
    if (parent) {
      let lastMoved: Node | null = null
      while (targetAnchor.firstChild) {
        lastMoved = targetAnchor.firstChild
        parent.insertBefore(lastMoved, targetAnchor)
      }
      parent.removeChild(targetAnchor)
      root.focus()
      if (lastMoved) placeCaretAfter(lastMoved)
    }
    syncFromEditor(true)
    return
  }

  restoreSelection()
  execCommandSafe('unlink')
  syncFromEditor(true)
}

function openPreviewLink() {
  if (!safePreviewLinkUrl.value) return
  window.open(safePreviewLinkUrl.value, '_blank', 'noopener,noreferrer')
}

function toggleMoreMenu() {
  if (showSourceCode.value) return
  if (!moreMenuOpen.value) {
    captureSelection()
    linkPanelOpen.value = false
  }
  moreMenuOpen.value = !moreMenuOpen.value
}

function togglePastePlainText() {
  pastePlainTextMode.value = !pastePlainTextMode.value
  moreMenuOpen.value = false
  nextTick(() => {
    restoreSelection()
    refreshActiveFormats()
  })
}

function handlePaste(event: ClipboardEvent) {
  if (showSourceCode.value) return
  const data = event.clipboardData
  if (!data) return

  const forcePlain = pastePlainTextMode.value || nextPastePlain
  nextPastePlain = false

  const html = forcePlain ? '' : data.getData('text/html')
  if (html) {
    insertHtmlAtSelection(sanitizeRichText(html))
    syncFromEditor(true)
    return
  }

  const text = data.getData('text/plain')
  if (text) {
    insertHtmlAtSelection(plainTextToRichHtml(text))
    syncFromEditor(true)
  }
}

function handleEditorKeyDown(event: KeyboardEvent) {
  if (showSourceCode.value) return
  const mod = event.ctrlKey || event.metaKey
  if (!mod) return

  const key = event.key.toLowerCase()
  if (key === 'b' && !event.shiftKey) {
    event.preventDefault()
    exec('bold')
  } else if (key === 'i' && !event.shiftKey) {
    event.preventDefault()
    exec('italic')
  } else if (key === 'u' && !event.shiftKey) {
    event.preventDefault()
    exec('underline')
  } else if (key === 'k' && !event.shiftKey) {
    // Stop propagation so AppNavbar's global Ctrl+K page search stays out of the editor's way.
    event.preventDefault()
    event.stopPropagation()
    openLinkPanel()
  } else if (key === 'z' && !event.shiftKey) {
    event.preventDefault()
    undo()
  } else if ((key === 'z' && event.shiftKey) || (key === 'y' && !event.shiftKey)) {
    event.preventDefault()
    redo()
  } else if (key === 'x' && event.shiftKey) {
    event.preventDefault()
    exec('strikeThrough')
  } else if (key === '7' && event.shiftKey) {
    event.preventDefault()
    exec('insertOrderedList')
  } else if (key === '8' && event.shiftKey) {
    event.preventDefault()
    exec('insertUnorderedList')
  } else if (key === 'v' && event.shiftKey) {
    nextPastePlain = true
  }
}

function handleToolbarKeyDown(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || !toolbarRef.value) return
  const buttons = Array.from(
    toolbarRef.value.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
  )
  const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (currentIndex === -1 || buttons.length === 0) return

  event.preventDefault()
  let nextIndex = currentIndex
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = buttons.length - 1
  buttons[nextIndex].focus()
}

function toggleSource() {
  moreMenuOpen.value = false
  linkPanelOpen.value = false

  if (!showSourceCode.value) {
    if (editorRef.value) {
      const clean = sanitizeRichText(editorRef.value.innerHTML)
      rawHtml.value = clean
      if (clean !== lastEmittedHtml.value) {
        lastEmittedHtml.value = clean
        emit('update:modelValue', clean)
      }
    }
    showSourceCode.value = true
    clearActiveFormats()
    nextTick(() => sourceRef.value?.focus())
    return
  }

  const clean = sanitizeRichText(rawHtml.value)
  rawHtml.value = clean
  showSourceCode.value = false
  if (editorRef.value && editorRef.value.innerHTML !== clean) {
    editorRef.value.innerHTML = clean
  }
  if (clean !== lastEmittedHtml.value) {
    lastEmittedHtml.value = clean
    emit('update:modelValue', clean)
  }
  recordHistory(clean, true)
  nextTick(() => {
    editorRef.value?.focus()
    refreshActiveFormats()
  })
}

function handleSelectionChange() {
  if (!showSourceCode.value && !linkPanelOpen.value) {
    if (selectionIsInsideEditor()) {
      captureSelection()
      refreshActiveFormats()
    }
  }
}

function updateCompactLayout() {
  if (!rootRef.value) return
  const width = rootRef.value.clientWidth
  if (width > 0) {
    isCompact.value = width < 540
  }
}

function scheduleCompactLayout() {
  if (resizeRafId !== null) return
  resizeRafId = window.requestAnimationFrame(() => {
    resizeRafId = null
    updateCompactLayout()
  })
}

onMounted(() => {
  if (editorRef.value) {
    editorRef.value.innerHTML = rawHtml.value
  }
  document.addEventListener('selectionchange', handleSelectionChange)
  updateCompactLayout()
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    resizeObserver = new ResizeObserver(scheduleCompactLayout)
    resizeObserver.observe(rootRef.value)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', handleSelectionChange)
  resizeObserver?.disconnect()
  resizeObserver = null
  if (resizeRafId !== null) {
    window.cancelAnimationFrame(resizeRafId)
    resizeRafId = null
  }
})

watch(
  () => props.modelValue,
  (newVal) => {
    const clean = sanitizeRichText(newVal ?? '')
    if (clean === lastEmittedHtml.value) return
    lastEmittedHtml.value = clean
    rawHtml.value = clean
    if (editorRef.value && editorRef.value.innerHTML !== clean) {
      editorRef.value.innerHTML = clean
    }
    resetHistory(clean)
    refreshActiveFormats()
  },
)

const plainText = computed(() => stripRichText(rawHtml.value))
const wordCount = computed(() => (plainText.value ? plainText.value.split(' ').filter(Boolean).length : 0))
const charCount = computed(() => plainText.value.length)
</script>

<template>
  <div ref="rootRef" class="w-full space-y-1.5">
    <div v-if="label" class="flex items-center justify-between gap-2">
      <span :id="labelId" class="text-xs font-semibold text-[var(--text)]">{{ label }}</span>
      <button
        v-if="pastePlainTextMode"
        type="button"
        class="inline-flex items-center gap-1 rounded-badge bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:opacity-90"
        title="Klik untuk menonaktifkan mode tempel teks biasa"
        @click="togglePastePlainText"
      >
        <ClipboardType class="h-3 w-3" aria-hidden="true" />
        <span>Tempel teks biasa aktif</span>
      </button>
    </div>

    <div
      class="overflow-hidden rounded-box border border-[var(--border)] bg-[var(--surface-input)] transition-[border-color,box-shadow] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_3px_var(--ring)]"
    >
      <div
        ref="toolbarRef"
        role="toolbar"
        aria-label="Alat pemformatan teks"
        class="flex flex-wrap items-center gap-1 border-b border-[var(--border)] bg-[var(--surface-1)] px-2 py-1.5 select-none"
        @keydown="handleToolbarKeyDown"
      >
        <button
          type="button"
          class="btn btn-xs btn-square h-8 w-8"
          :class="activeFormats.bold ? 'btn-active' : 'btn-ghost'"
          :aria-pressed="activeFormats.bold"
          :disabled="showSourceCode"
          aria-label="Tebal"
          title="Tebal (Ctrl+B)"
          @mousedown.prevent
          @click="exec('bold')"
        >
          <Bold class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn-xs btn-square h-8 w-8"
          :class="activeFormats.italic ? 'btn-active' : 'btn-ghost'"
          :aria-pressed="activeFormats.italic"
          :disabled="showSourceCode"
          aria-label="Miring"
          title="Miring (Ctrl+I)"
          @mousedown.prevent
          @click="exec('italic')"
        >
          <Italic class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn-xs btn-square h-8 w-8"
          :class="activeFormats.underline ? 'btn-active' : 'btn-ghost'"
          :aria-pressed="activeFormats.underline"
          :disabled="showSourceCode"
          aria-label="Garis bawah"
          title="Garis bawah (Ctrl+U)"
          @mousedown.prevent
          @click="exec('underline')"
        >
          <Underline class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <template v-if="!isCompact">
          <button
            type="button"
            class="btn btn-xs btn-square h-8 w-8"
            :class="activeFormats.strikeThrough ? 'btn-active' : 'btn-ghost'"
            :aria-pressed="activeFormats.strikeThrough"
            :disabled="showSourceCode"
            aria-label="Coret"
            title="Coret (Ctrl+Shift+X)"
            @mousedown.prevent
            @click="exec('strikeThrough')"
          >
            <Strikethrough class="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div class="mx-0.5 h-4 w-px bg-[var(--border)]" aria-hidden="true" />

          <button
            type="button"
            class="btn btn-xs btn-square h-8 w-8"
            :class="activeFormats.ul ? 'btn-active' : 'btn-ghost'"
            :aria-pressed="activeFormats.ul"
            :disabled="showSourceCode"
            aria-label="Daftar poin"
            title="Daftar poin (Ctrl+Shift+8)"
            @mousedown.prevent
            @click="exec('insertUnorderedList')"
          >
            <List class="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            class="btn btn-xs btn-square h-8 w-8"
            :class="activeFormats.ol ? 'btn-active' : 'btn-ghost'"
            :aria-pressed="activeFormats.ol"
            :disabled="showSourceCode"
            aria-label="Daftar angka"
            title="Daftar angka (Ctrl+Shift+7)"
            @mousedown.prevent
            @click="exec('insertOrderedList')"
          >
            <ListOrdered class="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </template>

        <div class="mx-0.5 h-4 w-px bg-[var(--border)]" aria-hidden="true" />

        <button
          ref="linkButtonRef"
          type="button"
          class="btn btn-xs btn-square h-8 w-8"
          :class="activeFormats.link || linkPanelOpen ? 'btn-active' : 'btn-ghost'"
          :aria-pressed="activeFormats.link"
          :aria-expanded="linkPanelOpen"
          aria-haspopup="dialog"
          :disabled="showSourceCode"
          aria-label="Kelola tautan"
          title="Sisipkan atau ubah tautan (Ctrl+K)"
          @mousedown.prevent
          @click="openLinkPanel"
        >
          <LinkIcon class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn-ghost btn-xs btn-square h-8 w-8"
          :disabled="!canUndo"
          aria-label="Batalkan"
          title="Batalkan (Ctrl+Z)"
          @mousedown.prevent
          @click="undo"
        >
          <Undo2 class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn-ghost btn-xs btn-square h-8 w-8"
          :disabled="!canRedo"
          aria-label="Ulangi"
          title="Ulangi (Ctrl+Y atau Ctrl+Shift+Z)"
          @mousedown.prevent
          @click="redo"
        >
          <Redo2 class="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          ref="moreButtonRef"
          type="button"
          class="btn btn-xs h-8 gap-1 px-2"
          :class="moreMenuOpen || hasSecondaryActive ? 'btn-soft btn-primary' : 'btn-ghost'"
          :aria-expanded="moreMenuOpen"
          aria-haspopup="menu"
          :disabled="showSourceCode"
          aria-label="Format dan alat lainnya"
          title="Format blok, perataan, dan opsi tempel"
          @mousedown.prevent
          @click="toggleMoreMenu"
        >
          <MoreHorizontal class="h-3.5 w-3.5" aria-hidden="true" />
          <span v-if="!isCompact" class="text-[11px] font-semibold">Format</span>
        </button>

        <div class="ml-auto">
          <button
            type="button"
            class="btn btn-xs h-8 gap-1 px-2"
            :class="showSourceCode ? 'btn-active' : 'btn-ghost'"
            :aria-pressed="showSourceCode"
            aria-label="Mode sumber HTML"
            title="Lihat atau edit kode HTML"
            @click="toggleSource"
          >
            <FileCode class="h-3.5 w-3.5" aria-hidden="true" />
            <span class="text-[11px] font-semibold">HTML</span>
          </button>
        </div>
      </div>

      <UiFloatingPanel
        :open="moreMenuOpen"
        :anchor="moreButtonRef"
        align="start"
        :offset="6"
        panel-role="menu"
        aria-label="Format dan alat lainnya"
        panel-class="w-60 max-h-80 overflow-y-auto rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-1.5 shadow-lg"
        @close="moreMenuOpen = false"
      >
        <template v-if="isCompact">
          <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">
            Teks dan Daftar
          </p>
          <button
            type="button"
            role="menuitemcheckbox"
            :aria-checked="activeFormats.strikeThrough"
            class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
            @mousedown.prevent
            @click="exec('strikeThrough')"
          >
            <span class="flex items-center gap-2">
              <Strikethrough class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span>Coret</span>
            </span>
            <Check v-if="activeFormats.strikeThrough" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            :aria-checked="activeFormats.ul"
            class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
            @mousedown.prevent
            @click="exec('insertUnorderedList')"
          >
            <span class="flex items-center gap-2">
              <List class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span>Daftar poin</span>
            </span>
            <Check v-if="activeFormats.ul" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            :aria-checked="activeFormats.ol"
            class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
            @mousedown.prevent
            @click="exec('insertOrderedList')"
          >
            <span class="flex items-center gap-2">
              <ListOrdered class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span>Daftar angka</span>
            </span>
            <Check v-if="activeFormats.ol" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          </button>
          <div class="my-1 h-px bg-[var(--border)]" aria-hidden="true" />
        </template>

        <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">
          Blok Teks
        </p>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="!activeFormats.h2 && !activeFormats.h3 && !activeFormats.blockquote && !activeFormats.pre"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('formatBlock', 'P')"
        >
          <span class="flex items-center gap-2">
            <Pilcrow class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Paragraf biasa</span>
          </span>
          <Check
            v-if="!activeFormats.h2 && !activeFormats.h3 && !activeFormats.blockquote && !activeFormats.pre"
            class="h-3.5 w-3.5 text-[var(--accent)]"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.h2"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('formatBlock', 'H2')"
        >
          <span class="flex items-center gap-2">
            <Heading2 class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Judul H2</span>
          </span>
          <Check v-if="activeFormats.h2" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.h3"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('formatBlock', 'H3')"
        >
          <span class="flex items-center gap-2">
            <Heading3 class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Subjudul H3</span>
          </span>
          <Check v-if="activeFormats.h3" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.blockquote"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('formatBlock', 'BLOCKQUOTE')"
        >
          <span class="flex items-center gap-2">
            <Quote class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Kutipan</span>
          </span>
          <Check v-if="activeFormats.blockquote" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.pre"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('formatBlock', 'PRE')"
        >
          <span class="flex items-center gap-2">
            <Code class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Blok kode</span>
          </span>
          <Check v-if="activeFormats.pre" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>

        <div class="my-1 h-px bg-[var(--border)]" aria-hidden="true" />
        <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">
          Perataan
        </p>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.alignLeft"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('justifyLeft')"
        >
          <span class="flex items-center gap-2">
            <AlignLeft class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Rata kiri</span>
          </span>
          <Check v-if="activeFormats.alignLeft" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.alignCenter"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('justifyCenter')"
        >
          <span class="flex items-center gap-2">
            <AlignCenter class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Rata tengah</span>
          </span>
          <Check v-if="activeFormats.alignCenter" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="activeFormats.alignRight"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('justifyRight')"
        >
          <span class="flex items-center gap-2">
            <AlignRight class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Rata kanan</span>
          </span>
          <Check v-if="activeFormats.alignRight" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>

        <div class="my-1 h-px bg-[var(--border)]" aria-hidden="true" />
        <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-faint)]">
          Lainnya
        </p>
        <button
          type="button"
          role="menuitemcheckbox"
          :aria-checked="pastePlainTextMode"
          class="flex w-full items-center justify-between rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="togglePastePlainText"
        >
          <span class="flex items-center gap-2">
            <ClipboardType class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Tempel teks biasa</span>
          </span>
          <Check v-if="pastePlainTextMode" class="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2 rounded-btn px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-[var(--surface-raised)]"
          @mousedown.prevent
          @click="exec('removeFormat')"
        >
          <Eraser class="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span>Bersihkan format</span>
        </button>
      </UiFloatingPanel>

      <UiFloatingPanel
        :open="linkPanelOpen"
        :anchor="linkButtonRef"
        align="start"
        :offset="6"
        panel-role="dialog"
        aria-label="Kelola tautan"
        panel-class="w-72 max-w-[calc(100vw-1rem)] rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-3 shadow-lg"
        @close="closeLinkPanel(true)"
      >
        <form class="space-y-3" @submit.prevent="applyLink">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-xs font-bold text-[var(--text)]">
              {{ editingLinkEl ? 'Ubah Tautan' : 'Sisipkan Tautan' }}
            </h3>
            <button
              v-if="safePreviewLinkUrl"
              type="button"
              class="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
              @click="openPreviewLink"
            >
              <ExternalLink class="h-3 w-3" aria-hidden="true" />
              <span>Buka</span>
            </button>
          </div>

          <div class="space-y-1">
            <label :for="linkUrlInputId" class="block text-[11px] font-semibold text-[var(--text-muted)]">
              URL tujuan
            </label>
            <input
              :id="linkUrlInputId"
              ref="linkUrlInputRef"
              v-model="linkForm.url"
              type="text"
              inputmode="url"
              placeholder="https://tinkit.tinbistudio.com"
              class="input input-sm w-full"
              :aria-invalid="linkForm.error ? 'true' : undefined"
              :aria-describedby="linkForm.error ? linkErrorId : undefined"
              @input="linkForm.error = ''"
            />
            <p v-if="linkForm.error" :id="linkErrorId" role="alert" class="text-[11px] font-medium text-error">
              {{ linkForm.error }}
            </p>
          </div>

          <div class="space-y-1">
            <label :for="linkTextInputId" class="block text-[11px] font-semibold text-[var(--text-muted)]">
              Teks tampilan
            </label>
            <input
              :id="linkTextInputId"
              v-model="linkForm.text"
              type="text"
              placeholder="Opsional, memakai URL bila kosong"
              class="input input-sm w-full"
            />
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              v-if="editingLinkEl"
              type="button"
              class="btn btn-ghost btn-xs text-error hover:bg-error/10"
              @click="removeLink"
            >
              <Unlink class="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lepas</span>
            </button>
            <div class="ml-auto flex items-center gap-1.5">
              <button type="button" class="btn btn-ghost btn-xs" @click="closeLinkPanel(true)">
                Batal
              </button>
              <button type="submit" class="btn btn-primary btn-xs">
                Simpan
              </button>
            </div>
          </div>
        </form>
      </UiFloatingPanel>

      <div
        v-show="!showSourceCode"
        ref="editorRef"
        contenteditable="true"
        class="rich-editor-content overflow-y-auto p-4 text-sm leading-relaxed text-[var(--text)] focus:outline-none"
        :style="{ minHeight }"
        :data-placeholder="placeholder"
        role="textbox"
        aria-multiline="true"
        :aria-labelledby="label ? labelId : undefined"
        :aria-label="label ? undefined : placeholder"
        @paste.prevent="handlePaste"
        @drop.prevent
        @keydown="handleEditorKeyDown"
        @keyup="refreshActiveFormats"
        @mouseup="refreshActiveFormats"
        @focus="refreshActiveFormats"
        @input="syncFromEditor(false)"
      />

      <textarea
        v-if="showSourceCode"
        ref="sourceRef"
        v-model="rawHtml"
        class="w-full resize-y border-t border-[var(--border)] bg-[var(--surface-input)] p-4 font-mono text-xs leading-relaxed text-[var(--text)] focus:outline-none"
        :style="{ minHeight }"
        aria-label="Sumber HTML"
        @input="syncFromTextarea"
      />

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-1)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
        <div class="flex flex-wrap items-center gap-2">
          <span>
            Mode:
            <strong class="text-[var(--text)]">
              {{ showSourceCode ? 'Sumber HTML' : 'Visual WYSIWYG' }}
            </strong>
          </span>
          <button
            v-if="!label && pastePlainTextMode"
            type="button"
            class="rounded-badge bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]"
            @click="togglePastePlainText"
          >
            Tempel teks biasa
          </button>
        </div>
        <div class="flex items-center gap-2.5 font-mono">
          <span>{{ wordCount }} kata</span>
          <span aria-hidden="true">·</span>
          <span>{{ charCount }} karakter</span>
        </div>
      </div>
    </div>

    <span v-if="hint" class="block text-[11px] text-[var(--text-muted)]">
      {{ hint }}
    </span>
  </div>
</template>

<style scoped>
.rich-editor-content:empty:before {
  content: attr(data-placeholder);
  color: var(--text-faint);
  pointer-events: none;
}
.rich-editor-content :deep(h2) {
  font-size: 1.25rem;
  font-weight: 800;
  margin-top: 0.5rem;
  margin-bottom: 0.35rem;
}
.rich-editor-content :deep(h3) {
  font-size: 1.05rem;
  font-weight: 700;
  margin-top: 0.4rem;
  margin-bottom: 0.25rem;
}
.rich-editor-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.5rem;
  margin: 0.35rem 0;
}
.rich-editor-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.5rem;
  margin: 0.35rem 0;
}
.rich-editor-content :deep(blockquote) {
  border-left: 3px solid var(--accent);
  padding-left: 0.85rem;
  margin: 0.5rem 0;
  font-style: italic;
  color: var(--text-muted);
}
.rich-editor-content :deep(pre) {
  background: var(--surface-1);
  border: 1px solid var(--border);
  padding: 0.65rem;
  border-radius: var(--rounded-btn);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  margin: 0.5rem 0;
  color: var(--text);
}
.rich-editor-content :deep(a) {
  color: var(--accent);
  text-decoration: underline;
  word-break: break-word;
}
</style>
