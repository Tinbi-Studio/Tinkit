import type { MailAttachment, MailParticipant } from '@/types/mail'
import type { UploadedFileItem } from '@/components/ui/UiFileUpload.vue'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(value))
}

export function dedupeEmails(emails: string[], exclude: string[] = []): string[] {
  const seen = new Set(exclude.map(normalizeEmail))
  const result: string[] = []
  for (const raw of emails) {
    const email = normalizeEmail(raw)
    if (!email || seen.has(email)) continue
    seen.add(email)
    result.push(email)
  }
  return result
}

export function parseRecipientTokens(raw: string): { valid: string[]; invalid: string[] } {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((part) => part.trim())
    .filter(Boolean)

  const valid: string[] = []
  const invalid: string[] = []
  const seen = new Set<string>()

  for (const token of tokens) {
    const email = normalizeEmail(token)
    if (seen.has(email)) continue
    seen.add(email)
    if (isValidEmail(email)) valid.push(email)
    else invalid.push(token)
  }

  return { valid, invalid }
}

export function stripRichText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

export function formatAttachmentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(2)} MB`
}

export function parseAttachmentSize(label: string): number {
  const match = label.trim().match(/^([\d.,]+)\s*(B|KB|MB|GB)$/i)
  if (!match) return 0
  const amount = Number.parseFloat(match[1].replace(',', '.'))
  if (Number.isNaN(amount)) return 0
  const unit = match[2].toUpperCase()
  if (unit === 'GB') return Math.round(amount * 1024 * 1024 * 1024)
  if (unit === 'MB') return Math.round(amount * 1024 * 1024)
  if (unit === 'KB') return Math.round(amount * 1024)
  return Math.round(amount)
}

export function detectAttachmentType(name: string, mimeType = ''): MailAttachment['type'] {
  const lowerMime = mimeType.toLowerCase()
  const lowerName = name.toLowerCase()
  if (lowerMime.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|avif)$/.test(lowerName)) {
    return 'image'
  }
  if (lowerMime === 'application/pdf' || /\.pdf$/.test(lowerName)) {
    return 'pdf'
  }
  if (
    lowerMime.includes('spreadsheet') ||
    lowerMime.includes('excel') ||
    /\.(xlsx?|csv|ods)$/.test(lowerName)
  ) {
    return 'sheet'
  }
  return 'doc'
}

export function uploadedItemToMailAttachment(item: UploadedFileItem): MailAttachment {
  return {
    id: item.id,
    name: item.name,
    size: formatAttachmentSize(item.size),
    type: detectAttachmentType(item.name, item.type),
    sizeBytes: item.size,
    mimeType: item.type,
    url: item.url,
  }
}

export function mailAttachmentToUploadedItem(attachment: MailAttachment): UploadedFileItem {
  const mimeByType: Record<MailAttachment['type'], string> = {
    pdf: 'application/pdf',
    image: 'image/png',
    sheet: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    doc: 'application/octet-stream',
  }
  return {
    id: attachment.id,
    name: attachment.name,
    size: attachment.sizeBytes ?? parseAttachmentSize(attachment.size),
    type: attachment.mimeType || mimeByType[attachment.type],
    url: attachment.url,
    progress: 100,
    status: 'done',
  }
}

export function formatParticipantLabel(participant: MailParticipant): string {
  return participant.name && participant.name.toLowerCase() !== participant.email.toLowerCase()
    ? `${participant.name} <${participant.email}>`
    : participant.email
}
