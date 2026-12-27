import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiRichEditor from '@/components/ui/UiRichEditor.vue'
import { normalizeSafeLinkUrl, plainTextToRichHtml, sanitizeRichText } from '@/utils/richText'

function selectNodeContents(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  document.dispatchEvent(new Event('selectionchange'))
}

describe('UiRichEditor and richText utilities', () => {
  afterEach(() => {
    window.getSelection()?.removeAllRanges()
    document.body.replaceChildren()
  })

  it('sanitizes scripts, event attributes, dangerous URLs, and unsafe styles while keeping safe markup', () => {
    expect(
      sanitizeRichText(
        '<p style="text-align: center;" onclick="alert(1)"><strong>Halo</strong><script>evil()</script><a href="javascript:alert(1)">klik</a><a href="data:text/html,hi">data</a><a href="https://tinkit.tinbistudio.com">aman</a></p>',
      ),
    ).toBe(
      '<p style="text-align: center;"><strong>Halo</strong><a>klik</a><a>data</a><a href="https://tinkit.tinbistudio.com">aman</a></p>',
    )

    expect(normalizeSafeLinkUrl('https://tinkit.tinbistudio.com')).toBe('https://tinkit.tinbistudio.com/')
    expect(normalizeSafeLinkUrl('tinkit.tinbistudio.com/docs')).toBe('https://tinkit.tinbistudio.com/docs')
    expect(normalizeSafeLinkUrl('mailto:tim@tinkit.io')).toBe('mailto:tim@tinkit.io')
    expect(normalizeSafeLinkUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeSafeLinkUrl('data:text/html,<script>1</script>')).toBeNull()
    expect(normalizeSafeLinkUrl('bukan url')).toBeNull()

    expect(plainTextToRichHtml('Halo <b>dunia</b>')).toBe('Halo &lt;b&gt;dunia&lt;/b&gt;')
    expect(plainTextToRichHtml('Paragraf 1\n\nParagraf 2')).toBe('<p>Paragraf 1</p><p>Paragraf 2</p>')
  })

  it('tracks active formatting states from the current cursor and selection', async () => {
    const view = mount(UiRichEditor, {
      attachTo: document.body,
      props: {
        label: 'Isi pesan',
        modelValue:
          '<p style="text-align: center;"><strong>Tebal</strong> dan <a href="https://tinkit.tinbistudio.com">tautan</a></p>',
      },
    })

    const strong = view.get('[role="textbox"] strong').element
    selectNodeContents(strong)
    await nextTick()

    expect(view.get('button[aria-label="Tebal"]').attributes('aria-pressed')).toBe('true')
    expect(view.get('button[aria-label="Kelola tautan"]').attributes('aria-pressed')).toBe('false')

    const anchor = view.get('[role="textbox"] a').element
    selectNodeContents(anchor)
    await nextTick()

    expect(view.get('button[aria-label="Kelola tautan"]').attributes('aria-pressed')).toBe('true')
    expect(view.get('button[aria-label="Tebal"]').attributes('aria-pressed')).toBe('false')
    view.unmount()
  })

  it('creates, edits, validates, and removes links via the inline panel while restoring focus', async () => {
    const view = mount(UiRichEditor, {
      attachTo: document.body,
      props: {
        label: 'Catatan',
        modelValue: '<p>Baca panduan di sini</p>',
      },
    })

    const textbox = view.get('[role="textbox"]').element as HTMLElement
    const textNode = textbox.querySelector('p')!.firstChild!
    const range = document.createRange()
    range.setStart(textNode, 5)
    range.setEnd(textNode, 12)
    const selection = window.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
    document.dispatchEvent(new Event('selectionchange'))
    await nextTick()

    await view.get('button[aria-label="Kelola tautan"]').trigger('click')
    await nextTick()

    const dialog = document.body.querySelector('[role="dialog"][aria-label="Kelola tautan"]')
    expect(dialog).not.toBeNull()

    const urlInput = dialog!.querySelector('input[inputmode="url"]') as HTMLInputElement
    const textInput = dialog!.querySelector('input[type="text"]:not([inputmode="url"])') as HTMLInputElement
    expect(textInput.value).toBe('panduan')

    urlInput.value = 'javascript:alert(1)'
    urlInput.dispatchEvent(new Event('input'))
    dialog!.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await nextTick()
    expect(dialog!.querySelector('[role="alert"]')?.textContent).toContain('Masukkan URL valid')

    urlInput.value = 'https://tinkit.tinbistudio.com/docs'
    urlInput.dispatchEvent(new Event('input'))
    dialog!.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await nextTick()

    const createdAnchor = textbox.querySelector('a')
    expect(createdAnchor?.getAttribute('href')).toBe('https://tinkit.tinbistudio.com/docs')
    expect(createdAnchor?.textContent).toBe('panduan')
    expect(document.activeElement).toBe(textbox)

    selectNodeContents(createdAnchor!)
    await nextTick()
    await view.get('button[aria-label="Kelola tautan"]').trigger('click')
    await nextTick()

    const editDialog = document.body.querySelector('[role="dialog"][aria-label="Kelola tautan"]')!
    expect(editDialog.textContent).toContain('Ubah Tautan')
    const editUrlInput = editDialog.querySelector('input[inputmode="url"]') as HTMLInputElement
    editUrlInput.value = 'https://tinkit.tinbistudio.com/guide'
    editUrlInput.dispatchEvent(new Event('input'))
    editDialog.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await nextTick()
    expect(textbox.querySelector('a')?.getAttribute('href')).toBe('https://tinkit.tinbistudio.com/guide')

    selectNodeContents(textbox.querySelector('a')!)
    await nextTick()
    await view.get('button[aria-label="Kelola tautan"]').trigger('click')
    await nextTick()
    const unlinkButton = Array.from(
      document.body.querySelectorAll('[role="dialog"][aria-label="Kelola tautan"] button'),
    ).find((b) => b.textContent?.includes('Lepas')) as HTMLButtonElement
    unlinkButton.click()
    await nextTick()

    expect(textbox.querySelector('a')).toBeNull()
    expect(textbox.textContent).toContain('panduan')
    view.unmount()
  })

  it('supports undo and redo across edits and visual-to-HTML roundtrips without duplicating markup', async () => {
    const view = mount(UiRichEditor, {
      attachTo: document.body,
      props: {
        modelValue: '<p>Versi awal</p>',
      },
    })

    const undoBtn = () => view.get('button[aria-label="Batalkan"]')
    const redoBtn = () => view.get('button[aria-label="Ulangi"]')
    expect(undoBtn().attributes('disabled')).toBeDefined()
    expect(redoBtn().attributes('disabled')).toBeDefined()

    const htmlBtn = view.get('button[title*="HTML"]')
    await htmlBtn.trigger('click')
    await view.get('textarea[aria-label="Sumber HTML"]').setValue('<p>Versi <strong>kedua</strong></p>')
    await htmlBtn.trigger('click')
    await nextTick()

    expect(view.get('[role="textbox"]').element.innerHTML).toBe('<p>Versi <strong>kedua</strong></p>')
    expect(undoBtn().attributes('disabled')).toBeUndefined()

    await htmlBtn.trigger('click')
    await htmlBtn.trigger('click')
    await nextTick()
    expect(view.get('[role="textbox"]').element.innerHTML).toBe('<p>Versi <strong>kedua</strong></p>')

    await undoBtn().trigger('click')
    await nextTick()
    expect(view.get('[role="textbox"]').element.innerHTML).toBe('<p>Versi awal</p>')
    expect(redoBtn().attributes('disabled')).toBeUndefined()

    await redoBtn().trigger('click')
    await nextTick()
    expect(view.get('[role="textbox"]').element.innerHTML).toBe('<p>Versi <strong>kedua</strong></p>')
    view.unmount()
  })

  it('pastes sanitized HTML in default mode and plain text when plain-text paste mode is enabled', async () => {
    const view = mount(UiRichEditor, {
      attachTo: document.body,
      props: {
        modelValue: '',
      },
    })

    const textbox = view.get('[role="textbox"]')
    const htmlPasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(htmlPasteEvent, 'clipboardData', {
      value: {
        getData: (type: string) =>
          type === 'text/html'
            ? '<p><strong>Penting</strong><script>alert(1)</script><a href="https://tinkit.tinbistudio.com">Link</a></p>'
            : 'Penting Link',
      },
    })
    textbox.element.dispatchEvent(htmlPasteEvent)
    await nextTick()

    expect(textbox.element.innerHTML).toContain('<strong>Penting</strong>')
    expect(textbox.element.innerHTML).toContain('https://tinkit.tinbistudio.com')
    expect(textbox.element.innerHTML).not.toContain('<script>')

    await view.get('button[aria-label="Format dan alat lainnya"]').trigger('click')
    await nextTick()
    const plainToggle = Array.from(document.body.querySelectorAll('[role="menu"] button')).find((b) =>
      b.textContent?.includes('Tempel teks biasa'),
    ) as HTMLButtonElement
    plainToggle.click()
    await nextTick()

    await view.setProps({ modelValue: '' })
    await nextTick()

    const plainPasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(plainPasteEvent, 'clipboardData', {
      value: {
        getData: (type: string) =>
          type === 'text/html' ? '<h2>Judul Besar</h2>' : 'Teks polos <script>x</script>',
      },
    })
    textbox.element.dispatchEvent(plainPasteEvent)
    await nextTick()

    expect(textbox.element.querySelector('h2')).toBeNull()
    expect(textbox.element.textContent).toContain('Teks polos <script>x</script>')
    expect(textbox.element.querySelector('script')).toBeNull()
    view.unmount()
  })
})
