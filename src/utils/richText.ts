import createDOMPurify from 'dompurify'

const purifier = createDOMPurify(window)
purifier.addHook('uponSanitizeAttribute', (_, attribute) => {
  if (attribute.attrName === 'style') {
    attribute.keepAttr = /^text-align:\s*(left|right|center|justify);?$/i.test(attribute.attrValue.trim())
  }
})

export function sanitizeRichText(html: string) {
  return purifier.sanitize(html, {
    ALLOWED_TAGS: [
      'p', 'br', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'del',
      'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'blockquote', 'pre', 'code', 'a', 'hr',
    ],
    ALLOWED_ATTR: ['href', 'title', 'style'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  })
}
