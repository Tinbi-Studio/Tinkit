import createDOMPurify from 'dompurify'

const SAFE_HREF_PATTERN = /^(https?:\/\/|mailto:|tel:|#)/i
const SAFE_ALIGN_PATTERN = /^text-align:\s*(left|right|center|justify);?$/i
const BLOCKED_SCHEME_PATTERN = /^(javascript|vbscript|data|file):/i

const purifier = createDOMPurify(window)

purifier.addHook('uponSanitizeAttribute', (_, attribute) => {
  if (attribute.attrName === 'style') {
    const trimmed = attribute.attrValue.trim()
    attribute.keepAttr = SAFE_ALIGN_PATTERN.test(trimmed)
    return
  }

  if (attribute.attrName === 'href') {
    const trimmed = attribute.attrValue.trim()
    if (!trimmed || BLOCKED_SCHEME_PATTERN.test(trimmed) || !SAFE_HREF_PATTERN.test(trimmed)) {
      attribute.keepAttr = false
    } else {
      attribute.attrValue = trimmed
    }
  }
})

export function sanitizeRichText(html: string): string {
  return purifier.sanitize(html ?? '', {
    ALLOWED_TAGS: [
      'p',
      'br',
      'div',
      'span',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'strike',
      'del',
      'ul',
      'ol',
      'li',
      'h1',
      'h2',
      'h3',
      'h4',
      'blockquote',
      'pre',
      'code',
      'a',
      'hr',
    ],
    ALLOWED_ATTR: ['href', 'title', 'style'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  })
}

export function normalizeSafeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed || /\s/.test(trimmed)) return null
  if (BLOCKED_SCHEME_PATTERN.test(trimmed)) return null

  if (trimmed.startsWith('#')) {
    return trimmed.length > 1 ? trimmed : null
  }

  if (/^mailto:/i.test(trimmed)) {
    const address = trimmed.slice(7)
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address) ? `mailto:${address}` : null
  }

  if (/^tel:/i.test(trimmed)) {
    const phone = trimmed.slice(4)
    return /^[+\d().-]{3,}$/.test(phone) ? `tel:${phone}` : null
  }

  let candidate = trimmed
  if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
    if (!candidate.includes('.')) return null
    candidate = `https://${candidate}`
  }

  if (!/^https?:\/\//i.test(candidate)) return null

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null
    return parsed.href
  } catch {
    return null
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function plainTextToRichHtml(text: string): string {
  const normalized = text.replace(/\r\n?/g, '\n')
  if (!normalized) return ''

  if (!normalized.includes('\n')) {
    return escapeHtml(normalized)
  }

  if (/\n{2,}/.test(normalized)) {
    const paragraphs = normalized
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    return sanitizeRichText(paragraphs.join(''))
  }

  return sanitizeRichText(escapeHtml(normalized).replace(/\n/g, '<br>'))
}
