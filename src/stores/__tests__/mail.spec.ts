import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useMailStore } from '@/stores/mail'
import { isValidEmail, parseRecipientTokens } from '@/utils/mail'

describe('mail store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('marks a message as read when opened and updates unread counts', () => {
    const store = useMailStore()
    const initialInboxUnread = store.unreadCounts.inbox
    const message = store.messages.find((item) => item.id === 'mail-1')
    expect(message?.read).toBe(false)

    store.openMessage('mail-1')

    expect(store.messages.find((item) => item.id === 'mail-1')?.read).toBe(true)
    expect(store.activeId).toBe('mail-1')
    expect(store.unreadCounts.inbox).toBe(initialInboxUnread - 1)

    store.toggleRead('mail-1', false)
    expect(store.unreadCounts.inbox).toBe(initialInboxUnread)
  })

  it('filters the inbox by search query including sender, recipients, and attachments', () => {
    const store = useMailStore()
    store.query = 'checkout'

    expect(store.filteredMessages).toHaveLength(1)
    expect(store.filteredMessages[0].id).toBe('mail-1')

    store.query = 'penawaran-batch2.xlsx'
    expect(store.filteredMessages).toHaveLength(1)
    expect(store.filteredMessages[0].id).toBe('mail-3')
  })

  it('moves selected messages to trash and clears the selection', () => {
    const store = useMailStore()
    store.toggleSelected('mail-1')
    store.toggleSelected('mail-2')

    store.moveSelected('trash')

    expect(store.messages.find((item) => item.id === 'mail-1')?.folder).toBe('trash')
    expect(store.messages.find((item) => item.id === 'mail-2')?.folder).toBe('trash')
    expect(store.selectedIds).toEqual([])
    expect(store.messages.filter((m) => m.starred && m.folder !== 'trash').some((m) => m.id === 'mail-1')).toBe(false)
  })

  it('scopes bulk selection and actions strictly to filtered search results', () => {
    const store = useMailStore()
    store.toggleSelected('mail-1')
    store.toggleSelected('mail-2')
    expect(store.visibleSelectedIds).toEqual(['mail-1', 'mail-2'])

    store.query = 'checkout'
    expect(store.filteredMessages.map((m) => m.id)).toEqual(['mail-1'])
    expect(store.visibleSelectedIds).toEqual(['mail-1'])
    expect(store.allFilteredSelected).toBe(true)

    const moved = store.moveSelected('archive')
    expect(moved).toBe(1)
    expect(store.getMessage('mail-1')?.folder).toBe('archive')
    expect(store.getMessage('mail-2')?.folder).toBe('inbox')
    expect(store.selectedIds).toEqual([])

    store.query = 'sprint'
    store.toggleSelectAllFiltered()
    expect(store.visibleSelectedIds).toEqual(['mail-2'])
    store.moveSelected('trash')
    expect(store.getMessage('mail-2')?.folder).toBe('trash')
    expect(store.getMessage('mail-3')?.folder).toBe('inbox')
  })

  it('updates the same draft across repeated saves and moves it cleanly to sent without duplicates', () => {
    const store = useMailStore()
    const initialDraftCount = store.unreadCounts.drafts
    const attachment = {
      id: 'att-draft-1',
      name: 'ringkasan-q4.pdf',
      size: '1.20 MB',
      type: 'pdf' as const,
      sizeBytes: 1258291,
      mimeType: 'application/pdf',
    }

    const firstId = store.saveDraft({
      to: ['Rina.Kartika@studio.io', 'rina.kartika@studio.io'],
      cc: ['Bima@tinkit.io', 'rina.kartika@studio.io', 'bima@tinkit.io'],
      subject: 'Draft Q4',
      body: '<p>Cek <a href="https://tinkit.tinbistudio.com">panduan</a>.</p>',
      attachments: [attachment],
    })

    expect(store.unreadCounts.drafts).toBe(initialDraftCount + 1)
    const saved = store.getMessage(firstId)
    expect(saved?.to.map((p) => p.email)).toEqual(['rina.kartika@studio.io'])
    expect(saved?.cc.map((p) => p.email)).toEqual(['bima@tinkit.io'])
    expect(saved?.attachments).toHaveLength(1)
    expect(saved?.body).toContain('https://tinkit.tinbistudio.com')

    const secondId = store.saveDraft({
      id: firstId,
      to: ['rina.kartika@studio.io'],
      cc: ['bima@tinkit.io', 'dewi@tinkit.io'],
      subject: 'Draft Q4 Revisi 1',
      body: '<p>Revisi 1 dengan <a href="https://tinkit.tinbistudio.com/docs">tautan baru</a>.</p>',
      attachments: [attachment],
    })

    const thirdId = store.saveDraft({
      id: secondId,
      to: ['rina.kartika@studio.io'],
      cc: ['bima@tinkit.io', 'dewi@tinkit.io'],
      subject: 'Draft Q4 Revisi 2',
      body: '<p>Revisi 2 final <a href="https://tinkit.tinbistudio.com/docs">dokumen</a>.</p>',
      attachments: [attachment],
    })

    expect(secondId).toBe(firstId)
    expect(thirdId).toBe(firstId)
    expect(store.unreadCounts.drafts).toBe(initialDraftCount + 1)

    const sentId = store.sendMail({
      id: thirdId,
      to: ['rina.kartika@studio.io'],
      cc: ['bima@tinkit.io', 'dewi@tinkit.io'],
      subject: 'Draft Q4 Revisi 2',
      body: '<p>Revisi 2 final <a href="https://tinkit.tinbistudio.com/docs">dokumen</a>.</p>',
      attachments: [attachment],
    })

    expect(store.getMessage(firstId)).toBeNull()
    expect(store.unreadCounts.drafts).toBe(initialDraftCount)

    const sent = store.getMessage(sentId)
    expect(sent?.folder).toBe('sent')
    expect(sent?.to.map((p) => p.email)).toEqual(['rina.kartika@studio.io'])
    expect(sent?.cc.map((p) => p.email)).toEqual(['bima@tinkit.io', 'dewi@tinkit.io'])
    expect(sent?.subject).toBe('Draft Q4 Revisi 2')
    expect(sent?.body).toContain('https://tinkit.tinbistudio.com/docs')
    expect(sent?.attachments).toHaveLength(1)
    expect(sent?.attachments[0].name).toBe('ringkasan-q4.pdf')
  })

  it('adds a sent message to the sent folder and sanitizes active content', () => {
    const store = useMailStore()
    const id = store.sendMail({
      to: ['rina.kartika@studio.io'],
      cc: [],
      subject: 'Halo',
      body: '<p>Pesan uji</p><script>alert(1)</script>',
    })

    const sent = store.messages.find((item) => item.id === id)
    expect(sent?.folder).toBe('sent')
    expect(sent?.to[0].email).toBe('rina.kartika@studio.io')
    expect(sent?.preview).toContain('Pesan uji')
    expect(sent?.body).not.toContain('<script>')
  })

  it('keeps activeId intact when moving an unrelated message and clears it when moving the active one', () => {
    const store = useMailStore()
    store.openMessage('mail-1')
    store.moveMessage('mail-2', 'archive')
    expect(store.activeId).toBe('mail-1')

    store.moveMessage('mail-1', 'trash')
    expect(store.activeId).toBeNull()
  })

  it('validates and separates valid vs invalid recipient email tokens', () => {
    expect(isValidEmail('Arif@Tinkit.IO')).toBe(true)
    expect(isValidEmail('bukan-email')).toBe(false)
    expect(isValidEmail('nama@domain')).toBe(false)

    const parsed = parseRecipientTokens('Rina@studio.io, salah-format; bima@tinkit.io, rina@studio.io')
    expect(parsed.valid).toEqual(['rina@studio.io', 'bima@tinkit.io'])
    expect(parsed.invalid).toEqual(['salah-format'])
  })
})
