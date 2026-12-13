import { useAttrs, useId } from 'vue'

export function useField() {
  const attrs = useAttrs()
  const fieldId = useId()
  const messageId = useId()

  // Read fallthrough attributes on every render. useAttrs() isn't reactive.
  function controlAttrs(error?: string, hint?: string) {
    const { class: _class, style: _style, ...control } = attrs
    if (error) control['aria-invalid'] = true
    if (error || hint) {
      control['aria-describedby'] = [control['aria-describedby'], messageId].filter(Boolean).join(' ')
    }
    return control
  }

  return { fieldId, messageId, controlAttrs }
}
