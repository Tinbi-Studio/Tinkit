import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { MailAttachment, MailDraft, MailFolder, MailMessage, MailParticipant } from '@/types/mail'
import { MAIL_SEED } from '@/data/mail'
import { sanitizeRichText } from '@/utils/richText'
import { dedupeEmails, normalizeEmail, stripRichText } from '@/utils/mail'

export const CURRENT_MAIL_USER: MailParticipant = {
  name: 'Arif Nugraha',
  email: 'arif@tinkit.io',
}

let idSequence = 0

function createMailId(prefix: 'mail' | 'draft'): string {
  idSequence += 1
  return `${prefix}-${Date.now()}-${idSequence}`
}

function cloneMessage(message: MailMessage): MailMessage {
  return {
    ...message,
    from: { ...message.from },
    to: message.to.map((item) => ({ ...item })),
    cc: (message.cc ?? []).map((item) => ({ ...item })),
    labels: [...message.labels],
    attachments: message.attachments.map((item) => ({ ...item })),
  }
}

function cloneAttachments(attachments?: MailAttachment[]): MailAttachment[] {
  return (attachments ?? []).map((item) => ({ ...item }))
}

export const useMailStore = defineStore('mail', () => {
  const messages = ref<MailMessage[]>(MAIL_SEED.map(cloneMessage))
  const folder = ref<MailFolder>('inbox')
  const query = ref('')
  const selectedIds = ref<string[]>([])
  const activeId = ref<string | null>(null)

  const knownContacts = computed<MailParticipant[]>(() => {
    const byEmail = new Map<string, MailParticipant>()
    for (const message of messages.value) {
      for (const person of [message.from, ...message.to, ...message.cc]) {
        const email = normalizeEmail(person.email)
        if (!email || email === CURRENT_MAIL_USER.email) continue
        const existing = byEmail.get(email)
        if (!existing || (existing.name === email.split('@')[0] && person.name !== email.split('@')[0])) {
          byEmail.set(email, { name: person.name, email })
        }
      }
    }
    return Array.from(byEmail.values()).sort((a, b) => a.name.localeCompare(b.name))
  })

  function toParticipants(emails: string[]): MailParticipant[] {
    const directory = new Map(knownContacts.value.map((person) => [normalizeEmail(person.email), person]))
    directory.set(CURRENT_MAIL_USER.email, CURRENT_MAIL_USER)
    return emails.map((raw) => {
      const email = normalizeEmail(raw)
      const known = directory.get(email)
      return known ? { ...known } : { name: email.split('@')[0] || email, email }
    })
  }

  const folderMessages = computed(() => {
    if (folder.value === 'starred') {
      return messages.value.filter((message) => message.starred && message.folder !== 'trash')
    }
    return messages.value.filter((message) => message.folder === folder.value)
  })

  const filteredMessages = computed(() => {
    const keyword = query.value.trim().toLowerCase()
    if (!keyword) return folderMessages.value

    return folderMessages.value.filter((message) => {
      const searchable = [
        message.subject,
        message.preview,
        message.from.name,
        message.from.email,
        ...message.to.flatMap((item) => [item.name, item.email]),
        ...message.cc.flatMap((item) => [item.name, item.email]),
        ...message.labels,
        ...message.attachments.map((item) => item.name),
      ]
        .join(' ')
        .toLowerCase()
      return searchable.includes(keyword)
    })
  })

  // Bulk actions always resolve against the currently visible filtered list so hidden messages are never touched.
  const visibleSelectedIds = computed(() => {
    const visible = new Set(filteredMessages.value.map((message) => message.id))
    return selectedIds.value.filter((id) => visible.has(id))
  })

  watch(
    query,
    () => {
      const visible = new Set(filteredMessages.value.map((message) => message.id))
      if (selectedIds.value.some((id) => !visible.has(id))) {
        selectedIds.value = selectedIds.value.filter((id) => visible.has(id))
      }
    },
    { flush: 'sync' },
  )

  const allFilteredSelected = computed(
    () =>
      filteredMessages.value.length > 0 &&
      visibleSelectedIds.value.length === filteredMessages.value.length,
  )

  const someFilteredSelected = computed(
    () =>
      visibleSelectedIds.value.length > 0 &&
      visibleSelectedIds.value.length < filteredMessages.value.length,
  )

  const unreadCounts = computed<Record<MailFolder, number>>(() => ({
    inbox: messages.value.filter((message) => message.folder === 'inbox' && !message.read).length,
    starred: messages.value.filter(
      (message) => message.starred && message.folder !== 'trash' && !message.read,
    ).length,
    sent: 0,
    drafts: messages.value.filter((message) => message.folder === 'drafts').length,
    archive: 0,
    trash: 0,
  }))

  const activeMessage = computed(
    () => messages.value.find((message) => message.id === activeId.value) ?? null,
  )

  function getMessage(id: string): MailMessage | null {
    return messages.value.find((message) => message.id === id) ?? null
  }

  function setFolder(next: MailFolder, options?: { preserveQuery?: boolean }) {
    folder.value = next
    if (!options?.preserveQuery) query.value = ''
    selectedIds.value = []
    activeId.value = null
  }

  function openMessage(id: string) {
    activeId.value = id
    const message = messages.value.find((item) => item.id === id)
    if (!message) return
    message.read = true

    const visibleInCurrentFolder =
      folder.value === 'starred'
        ? message.starred && message.folder !== 'trash'
        : message.folder === folder.value
    if (!visibleInCurrentFolder) {
      folder.value = message.folder
      selectedIds.value = []
    }
  }

  function clearActive() {
    activeId.value = null
  }

  function toggleStar(id: string) {
    const message = messages.value.find((item) => item.id === id)
    if (!message) return
    message.starred = !message.starred
    if (folder.value === 'starred' && !message.starred) {
      selectedIds.value = selectedIds.value.filter((item) => item !== id)
      if (activeId.value === id) activeId.value = null
    }
  }

  function toggleRead(id: string, nextRead?: boolean) {
    const message = messages.value.find((item) => item.id === id)
    if (!message) return
    message.read = nextRead ?? !message.read
  }

  function toggleSelected(id: string) {
    const index = selectedIds.value.indexOf(id)
    if (index === -1) selectedIds.value.push(id)
    else selectedIds.value.splice(index, 1)
  }

  function toggleSelectAllFiltered() {
    const visibleIds = filteredMessages.value.map((message) => message.id)
    if (!visibleIds.length) {
      selectedIds.value = []
      return
    }
    if (allFilteredSelected.value) {
      const visibleSet = new Set(visibleIds)
      selectedIds.value = selectedIds.value.filter((id) => !visibleSet.has(id))
      return
    }
    selectedIds.value = [...visibleIds]
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function moveMessage(id: string, target: MailFolder) {
    const message = messages.value.find((item) => item.id === id)
    if (!message) return
    message.folder = target
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
    if (activeId.value === id && folder.value !== target) {
      activeId.value = null
    }
  }

  function moveSelected(target: MailFolder): number {
    const targets = visibleSelectedIds.value
    if (!targets.length) return 0
    const idSet = new Set(targets)
    for (const message of messages.value) {
      if (idSet.has(message.id)) message.folder = target
    }
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    if (activeId.value && idSet.has(activeId.value) && folder.value !== target) {
      activeId.value = null
    }
    return targets.length
  }

  function markSelectedRead(read: boolean): number {
    const targets = visibleSelectedIds.value
    if (!targets.length) return 0
    const idSet = new Set(targets)
    for (const message of messages.value) {
      if (idSet.has(message.id)) message.read = read
    }
    return targets.length
  }

  function deleteMessage(id: string): boolean {
    const index = messages.value.findIndex((item) => item.id === id)
    if (index === -1) return false
    messages.value.splice(index, 1)
    selectedIds.value = selectedIds.value.filter((item) => item !== id)
    if (activeId.value === id) activeId.value = null
    return true
  }

  function deleteSelectedPermanently(): number {
    const targets = visibleSelectedIds.value
    if (!targets.length) return 0
    const idSet = new Set(targets)
    messages.value = messages.value.filter((message) => !idSet.has(message.id))
    selectedIds.value = selectedIds.value.filter((id) => !idSet.has(id))
    if (activeId.value && idSet.has(activeId.value)) {
      activeId.value = null
    }
    return targets.length
  }

  function buildMessagePayload(draft: MailDraft, folderName: 'sent' | 'drafts', id: string): MailMessage {
    const toEmails = dedupeEmails(draft.to)
    const ccEmails = dedupeEmails(draft.cc, toEmails)
    const cleanBody = sanitizeRichText(draft.body.trim()) || '<p></p>'
    return {
      id,
      folder: folderName,
      from: { ...CURRENT_MAIL_USER },
      to: toParticipants(toEmails),
      cc: toParticipants(ccEmails),
      subject: draft.subject.trim() || '(Tanpa subjek)',
      preview: stripRichText(cleanBody).slice(0, 120),
      body: cleanBody,
      date: new Date().toISOString(),
      read: true,
      starred: false,
      labels: [],
      attachments: cloneAttachments(draft.attachments),
    }
  }

  function sendMail(draft: MailDraft): string {
    if (draft.id) {
      const existingDraftIndex = messages.value.findIndex(
        (item) => item.id === draft.id && item.folder === 'drafts',
      )
      if (existingDraftIndex !== -1) {
        messages.value.splice(existingDraftIndex, 1)
        selectedIds.value = selectedIds.value.filter((id) => id !== draft.id)
        if (activeId.value === draft.id) activeId.value = null
      }
    }

    const id = createMailId('mail')
    const sent = buildMessagePayload(draft, 'sent', id)
    messages.value.unshift(sent)
    return id
  }

  function saveDraft(draft: MailDraft): string {
    if (draft.id) {
      const existingIndex = messages.value.findIndex(
        (item) => item.id === draft.id && item.folder === 'drafts',
      )
      if (existingIndex !== -1) {
        const existing = messages.value[existingIndex]
        const updated = buildMessagePayload(draft, 'drafts', existing.id)
        updated.starred = existing.starred
        updated.labels = [...existing.labels]
        messages.value.splice(existingIndex, 1)
        messages.value.unshift(updated)
        return existing.id
      }
    }

    const id = createMailId('draft')
    const saved = buildMessagePayload(draft, 'drafts', id)
    messages.value.unshift(saved)
    return id
  }

  return {
    messages,
    folder,
    query,
    selectedIds,
    visibleSelectedIds,
    allFilteredSelected,
    someFilteredSelected,
    activeId,
    knownContacts,
    folderMessages,
    filteredMessages,
    unreadCounts,
    activeMessage,
    getMessage,
    setFolder,
    openMessage,
    clearActive,
    toggleStar,
    toggleRead,
    toggleSelected,
    toggleSelectAllFiltered,
    clearSelection,
    moveMessage,
    moveSelected,
    markSelectedRead,
    deleteMessage,
    deleteSelectedPermanently,
    sendMail,
    saveDraft,
  }
})
