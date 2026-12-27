<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { X } from 'lucide-vue-next'
import type { MailParticipant } from '@/types/mail'
import { isValidEmail, normalizeEmail, parseRecipientTokens } from '@/utils/mail'
import UiFloatingPanel from '@/components/ui/UiFloatingPanel.vue'

export interface MailRecipientFieldProps {
  modelValue: string[]
  label: string
  placeholder?: string
  hint?: string
  error?: string
  optional?: boolean
  suggestions?: MailParticipant[]
  conflictEmails?: string[]
  conflictLabel?: string
}

const props = withDefaults(defineProps<MailRecipientFieldProps>(), {
  placeholder: 'Ketik alamat email lalu tekan Enter',
  hint: undefined,
  error: undefined,
  optional: false,
  suggestions: () => [],
  conflictEmails: () => [],
  conflictLabel: 'kolom penerima lain',
})

const emit = defineEmits<{
  'update:modelValue': [emails: string[]]
  'pending-change': [value: string]
}>()

const inputId = useId()
const errorId = `${inputId}-error`
const hintId = `${inputId}-hint`

const containerRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const draftText = ref('')
const localError = ref('')
const isFocused = ref(false)
const activeIndex = ref(-1)

const normalizedSelected = computed(() => new Set(props.modelValue.map(normalizeEmail)))
const normalizedConflicts = computed(() => new Set(props.conflictEmails.map(normalizeEmail)))

const filteredSuggestions = computed(() => {
  const keyword = draftText.value.trim().toLowerCase()
  if (!keyword) return []
  return props.suggestions
    .filter((person) => {
      const email = normalizeEmail(person.email)
      if (normalizedSelected.value.has(email) || normalizedConflicts.value.has(email)) return false
      return (
        person.email.toLowerCase().includes(keyword) || person.name.toLowerCase().includes(keyword)
      )
    })
    .slice(0, 6)
})

const showSuggestions = computed(() => isFocused.value && filteredSuggestions.value.length > 0)
const displayedError = computed(() => localError.value || props.error || '')

const describedBy = computed(() => {
  const ids: string[] = []
  if (displayedError.value) ids.push(errorId)
  if (props.hint) ids.push(hintId)
  return ids.length ? ids.join(' ') : undefined
})

function updateDraftText(value: string) {
  draftText.value = value
  activeIndex.value = -1
  if (localError.value) localError.value = ''
  emit('pending-change', value)
}

function addEmailsFromText(raw: string): { ok: boolean; error?: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    localError.value = ''
    return { ok: true }
  }

  const { valid, invalid } = parseRecipientTokens(trimmed)
  const next = [...props.modelValue]
  const seen = new Set(next.map(normalizeEmail))
  const duplicateInSame: string[] = []
  const duplicateInConflict: string[] = []
  let added = 0

  for (const email of valid) {
    if (seen.has(email)) {
      duplicateInSame.push(email)
      continue
    }
    if (normalizedConflicts.value.has(email)) {
      duplicateInConflict.push(email)
      continue
    }
    seen.add(email)
    next.push(email)
    added += 1
  }

  if (added > 0) {
    emit('update:modelValue', next)
  }

  if (invalid.length > 0) {
    const message = `Format alamat email tidak valid: ${invalid.join(', ')}`
    localError.value = message
    updateDraftText(invalid.join(', '))
    localError.value = message
    return { ok: false, error: message }
  }

  updateDraftText('')

  if (duplicateInConflict.length > 0) {
    const message = `${duplicateInConflict.join(', ')} sudah tercantum di ${props.conflictLabel}.`
    localError.value = message
    return { ok: true, error: message }
  }

  if (duplicateInSame.length > 0) {
    const message = `${duplicateInSame.join(', ')} sudah ada di daftar penerima.`
    localError.value = message
    return { ok: true, error: message }
  }

  localError.value = ''
  return { ok: true }
}

function selectSuggestion(person: MailParticipant) {
  addEmailsFromText(person.email)
  inputRef.value?.focus()
}

function removeEmail(email: string) {
  const target = normalizeEmail(email)
  emit(
    'update:modelValue',
    props.modelValue.filter((item) => normalizeEmail(item) !== target),
  )
  localError.value = ''
  inputRef.value?.focus()
}

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  if (/[;,]/.test(value)) {
    addEmailsFromText(value)
    return
  }
  updateDraftText(value)
}

function onPaste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text/plain')
  if (!text) return
  if (/[\s,;\n]/.test(text.trim()) || isValidEmail(text)) {
    event.preventDefault()
    addEmailsFromText(draftText.value ? `${draftText.value} ${text}` : text)
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' && showSuggestions.value) {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % filteredSuggestions.value.length
    return
  }
  if (event.key === 'ArrowUp' && showSuggestions.value) {
    event.preventDefault()
    activeIndex.value =
      (activeIndex.value - 1 + filteredSuggestions.value.length) % filteredSuggestions.value.length
    return
  }
  if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
    if (!draftText.value.trim()) {
      if (event.key === 'Enter') event.preventDefault()
      return
    }
    event.preventDefault()
    if (
      event.key === 'Enter' &&
      activeIndex.value >= 0 &&
      activeIndex.value < filteredSuggestions.value.length
    ) {
      selectSuggestion(filteredSuggestions.value[activeIndex.value])
      return
    }
    addEmailsFromText(draftText.value)
    return
  }
  if (event.key === 'Backspace' && !draftText.value && props.modelValue.length > 0) {
    removeEmail(props.modelValue[props.modelValue.length - 1])
    return
  }
  if (event.key === 'Escape') {
    isFocused.value = false
    activeIndex.value = -1
  }
}

function onFocus() {
  isFocused.value = true
}

function onBlur(event: FocusEvent) {
  const nextTarget = event.relatedTarget as HTMLElement | null
  if (nextTarget?.closest('[data-mail-recipient-suggestions="true"]')) return
  isFocused.value = false
  activeIndex.value = -1
  if (draftText.value.trim()) {
    addEmailsFromText(draftText.value)
  }
}

function commitPending(): { ok: boolean; error?: string } {
  return addEmailsFromText(draftText.value)
}

function clearPending() {
  updateDraftText('')
  localError.value = ''
}

defineExpose({
  commitPending,
  clearPending,
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <div class="flex w-full flex-col gap-1.5">
    <label :for="inputId" class="label-text flex items-center gap-1.5">
      <span>{{ label }}</span>
      <span v-if="optional" class="font-normal text-[var(--text-faint)]">(opsional)</span>
    </label>

    <div
      ref="containerRef"
      class="flex min-h-[42px] w-full flex-wrap items-center gap-1.5 rounded-field border bg-[var(--surface-input)] px-2 py-1.5 transition-colors cursor-text"
      :class="[
        displayedError
          ? 'border-error focus-within:border-error focus-within:shadow-[0_0_0_3px_rgb(var(--er)/20%)]'
          : 'border-[var(--border-strong)] hover:border-[var(--text-faint)] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_3px_var(--ring)]',
      ]"
      @click="inputRef?.focus()"
    >
      <span
        v-for="email in modelValue"
        :key="email"
        class="inline-flex max-w-full items-center gap-1 rounded-badge bg-[var(--accent-soft)] py-0.5 pl-2.5 pr-1 text-xs font-medium text-[var(--accent)]"
      >
        <span class="truncate">{{ email }}</span>
        <button
          type="button"
          class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--accent)]/80 transition-colors hover:bg-[var(--accent)]/15 hover:text-[var(--accent)]"
          :aria-label="`Hapus penerima ${email}`"
          @click.stop="removeEmail(email)"
        >
          <X class="h-3 w-3" aria-hidden="true" />
        </button>
      </span>

      <input
        :id="inputId"
        ref="inputRef"
        :value="draftText"
        type="text"
        inputmode="email"
        autocomplete="off"
        spellcheck="false"
        :placeholder="modelValue.length === 0 ? placeholder : 'Tambah alamat lagi...'"
        :aria-invalid="displayedError ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="min-w-[140px] flex-1 bg-transparent px-1.5 py-1 text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none"
        @input="onInput"
        @keydown="onKeyDown"
        @paste="onPaste"
        @focus="onFocus"
        @blur="onBlur"
      />
    </div>

    <UiFloatingPanel
      :open="showSuggestions"
      :anchor="containerRef"
      :offset="6"
      match-width
      panel-role="listbox"
      :aria-label="`Saran kontak untuk ${label}`"
      data-mail-recipient-suggestions="true"
      panel-class="max-h-56 overflow-y-auto rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-1 shadow-lg"
      @close="isFocused = false"
    >
      <button
        v-for="(person, index) in filteredSuggestions"
        :key="person.email"
        type="button"
        role="option"
        :aria-selected="activeIndex === index"
        class="flex w-full items-center justify-between gap-2 rounded-btn px-3 py-2 text-left text-xs transition-colors"
        :class="
          activeIndex === index
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'text-[var(--text)] hover:bg-[var(--surface-raised)]'
        "
        @mousedown.prevent
        @click="selectSuggestion(person)"
      >
        <span class="truncate font-semibold">{{ person.name }}</span>
        <span class="truncate text-[11px] text-[var(--text-muted)]">{{ person.email }}</span>
      </button>
    </UiFloatingPanel>

    <p v-if="displayedError" :id="errorId" role="alert" class="text-[11px] font-medium text-error">
      {{ displayedError }}
    </p>
    <p v-else-if="hint" :id="hintId" class="text-[11px] text-[var(--text-muted)]">
      {{ hint }}
    </p>
  </div>
</template>
