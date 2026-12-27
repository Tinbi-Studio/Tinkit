import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { nextTick } from 'vue'
import MailLayout from '@/layouts/MailLayout.vue'
import MailListView from '@/views/mail/MailListView.vue'
import MailDetailView from '@/views/mail/MailDetailView.vue'
import MailComposeView from '@/views/mail/MailComposeView.vue'
import { useMailStore } from '@/stores/mail'

function createMailRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/mail',
        component: MailLayout,
        children: [
          { path: '', name: 'mail', component: MailListView },
          { path: 'compose', name: 'mail-compose', component: MailComposeView },
          { path: ':id', name: 'mail-detail', component: MailDetailView },
        ],
      },
    ],
  })
}

async function flushUi() {
  await flushPromises()
  await nextTick()
}

describe('mail workspace flows', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    document.body.replaceChildren()
  })

  it('preserves folder and search query when opening a message and returning to the list', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createMailRouter()
    await router.push('/mail')
    await router.isReady()

    const wrapper = mount(
      { template: '<RouterView />' },
      { global: { plugins: [pinia, router] } },
    )
    const store = useMailStore()

    const searchInput = wrapper.get('input[type="search"]')
    await searchInput.setValue('checkout')
    await flushUi()
    expect(store.filteredMessages).toHaveLength(1)

    const itemButton = wrapper
      .findAll('section[aria-label="Daftar email"] button')
      .find((btn) => btn.text().includes('Revisi desain halaman checkout'))
    expect(itemButton).toBeDefined()
    await itemButton!.trigger('click')
    await flushUi()
    expect(router.currentRoute.value.path).toBe('/mail/mail-1')

    const backButton = wrapper.findAll('article button').find((btn) => btn.text().includes('Kembali'))
    expect(backButton).toBeDefined()
    await backButton!.trigger('click')
    await flushUi()
    expect(router.currentRoute.value.path).toBe('/mail')
    expect(store.folder).toBe('inbox')
    expect(store.query).toBe('checkout')
    wrapper.unmount()
  })

  it('saves a draft with Cc, link, and attachment, edits and saves twice without duplicates, then sends to Terkirim', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createMailRouter()
    await router.push('/mail/compose')
    await router.isReady()

    const wrapper = mount(
      { template: '<RouterView />' },
      { global: { plugins: [pinia, router] } },
    )
    const store = useMailStore()
    const initialDrafts = store.unreadCounts.drafts

    const toInput = wrapper.get('input[placeholder*="Ketik alamat email"]')
    await toInput.setValue('rina.kartika@studio.io')
    await toInput.trigger('keydown', { key: 'Enter' })

    const ccInput = wrapper.get('input[placeholder*="Tambah penerima Cc"]')
    await ccInput.setValue('bima@tinkit.io')
    await ccInput.trigger('keydown', { key: 'Enter' })

    const subjectInput = wrapper.get('input[placeholder*="ringkasan topik"]')
    await subjectInput.setValue('Ringkasan Rilis')

    await wrapper.get('button[title*="HTML"]').trigger('click')
    await wrapper.get('textarea[aria-label="Sumber HTML"]').setValue(
      '<p>Lihat <a href="https://tinkit.tinbistudio.com">dokumentasi rilis</a>.</p>',
    )
    await wrapper.get('button[title*="HTML"]').trigger('click')

    const fileInput = wrapper.get('input[type="file"]').element as HTMLInputElement
    const sampleFile = new File(['laporan'], 'catatan-rilis.pdf', { type: 'application/pdf' })
    Object.defineProperty(fileInput, 'files', { value: [sampleFile], configurable: true })
    await wrapper.get('input[type="file"]').trigger('change')
    await flushUi()

    const saveButton = wrapper.findAll('button').find((btn) => btn.text().includes('Simpan Draf'))
    expect(saveButton).toBeDefined()
    await saveButton!.trigger('click')
    await flushUi()

    const draftId = String(router.currentRoute.value.query.draft)
    expect(draftId).toMatch(/^draft-/)
    expect(store.unreadCounts.drafts).toBe(initialDrafts + 1)

    await router.push('/mail')
    await flushUi()
    store.setFolder('drafts')
    await flushUi()

    const draftRow = wrapper.findAll('button').find((btn) => btn.text().includes('Ringkasan Rilis'))
    expect(draftRow).toBeDefined()
    await draftRow!.trigger('click')
    await flushUi()

    expect(router.currentRoute.value.name).toBe('mail-compose')
    expect(router.currentRoute.value.query.draft).toBe(draftId)
    expect(wrapper.text()).toContain('rina.kartika@studio.io')
    expect(wrapper.text()).toContain('bima@tinkit.io')
    expect(wrapper.text()).toContain('catatan-rilis.pdf')

    const reopenedSubject = wrapper.get('input[placeholder*="ringkasan topik"]')
    await reopenedSubject.setValue('Ringkasan Rilis Final')
    const saveAgain = wrapper.findAll('button').find((btn) => btn.text().includes('Simpan Draf'))!
    await saveAgain.trigger('click')
    await flushUi()
    await saveAgain.trigger('click')
    await flushUi()

    expect(store.unreadCounts.drafts).toBe(initialDrafts + 1)

    const sendButton = wrapper.findAll('button').find((btn) => btn.text().trim() === 'Kirim')!
    await sendButton.trigger('click')
    await flushUi()

    expect(router.currentRoute.value.name).toBe('mail')
    expect(store.folder).toBe('sent')
    expect(store.unreadCounts.drafts).toBe(initialDrafts)
    expect(store.getMessage(draftId)).toBeNull()

    const sentMessage = store.messages.find(
      (item) => item.folder === 'sent' && item.subject === 'Ringkasan Rilis Final',
    )
    expect(sentMessage).toBeDefined()
    expect(sentMessage?.to.map((p) => p.email)).toEqual(['rina.kartika@studio.io'])
    expect(sentMessage?.cc.map((p) => p.email)).toEqual(['bima@tinkit.io'])
    expect(sentMessage?.body).toContain('https://tinkit.tinbistudio.com')
    expect(sentMessage?.attachments.map((att) => att.name)).toEqual(['catatan-rilis.pdf'])

    wrapper.unmount()
  })

  it('guards unsaved compose changes when leaving and lets the user stay or save before leaving', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createMailRouter()
    await router.push('/mail/compose')
    await router.isReady()

    const wrapper = mount(
      { template: '<RouterView />' },
      { global: { plugins: [pinia, router] } },
    )
    const store = useMailStore()
    const initialDrafts = store.unreadCounts.drafts

    await wrapper.get('input[placeholder*="ringkasan topik"]').setValue('Draf Belum Disimpan')
    await flushUi()

    const leavePromise = router.push('/mail')
    await flushUi()

    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('Simpan perubahan draf?')

    const stayBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tetap di Editor'),
    )
    stayBtn?.click()
    await leavePromise
    await flushUi()
    expect(router.currentRoute.value.name).toBe('mail-compose')

    const leaveAgain = router.push('/mail')
    await flushUi()
    const saveAndLeaveBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Simpan Draf & Keluar'),
    )
    saveAndLeaveBtn?.click()
    await leaveAgain
    await flushUi()

    expect(router.currentRoute.value.name).toBe('mail')
    expect(store.unreadCounts.drafts).toBe(initialDrafts + 1)
    wrapper.unmount()
  })

  it('rejects invalid email addresses and blocks duplicate addresses across To and Cc', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createMailRouter()
    await router.push('/mail/compose')
    await router.isReady()

    const wrapper = mount(
      { template: '<RouterView />' },
      { global: { plugins: [pinia, router] } },
    )

    const toInput = wrapper.get('input[placeholder*="Ketik alamat email"]')
    await toInput.setValue('alamat-tidak-valid')
    await toInput.trigger('keydown', { key: 'Enter' })
    await flushUi()
    expect(wrapper.get('[role="alert"]').text()).toContain('Format alamat email tidak valid')

    await toInput.setValue('rina@studio.io')
    await toInput.trigger('keydown', { key: 'Enter' })
    await flushUi()

    const ccInput = wrapper.get('input[placeholder*="Tambah penerima Cc"]')
    await ccInput.setValue('RINA@studio.io')
    await ccInput.trigger('keydown', { key: 'Enter' })
    await flushUi()
    expect(wrapper.text()).toContain('sudah tercantum di kolom Kepada')

    wrapper.unmount()
  })
})
