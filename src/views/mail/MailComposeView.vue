<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Info, Save, Send, Trash2 } from 'lucide-vue-next'
import { useMailStore } from '@/stores/mail'
import { useToast } from '@/stores/toast'
import {
  dedupeEmails,
  mailAttachmentToUploadedItem,
  stripRichText,
  uploadedItemToMailAttachment,
} from '@/utils/mail'
import { sanitizeRichText } from '@/utils/richText'
import MailRecipientField from '@/components/mail/MailRecipientField.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiRichEditor from '@/components/ui/UiRichEditor.vue'
import UiFileUpload, { type UploadedFileItem } from '@/components/ui/UiFileUpload.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiModal from '@/components/ui/UiModal.vue'

const route = useRoute()
const router = useRouter()
const store = useMailStore()
const toast = useToast()

const toFieldRef = ref<InstanceType<typeof MailRecipientField> | null>(null)
const ccFieldRef = ref<InstanceType<typeof MailRecipientField> | null>(null)

const currentDraftId = ref<string | null>(null)
const attachments = ref<UploadedFileItem[]>([])
const pendingToText = ref('')
const pendingCcText = ref('')
const toError = ref('')
const subjectError = ref('')
const lastSavedLabel = ref('')

const form = reactive({
  to: [] as string[],
  cc: [] as string[],
  subject: '',
  body: '',
})

const leaveModalOpen = ref(false)
let resolveLeaveDecision: ((allow: boolean) => void) | null = null
let skipNextRouteSync = false

function buildSnapshot(): string {
  return JSON.stringify({
    to: dedupeEmails(form.to),
    cc: dedupeEmails(form.cc),
    subject: form.subject.trim(),
    body: sanitizeRichText(form.body).trim(),
    attachments: attachments.value.map((file) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      type: file.type,
    })),
    pendingTo: pendingToText.value.trim(),
    pendingCc: pendingCcText.value.trim(),
  })
}

const savedSnapshot = ref(buildSnapshot())

const isDirty = computed(() => buildSnapshot() !== savedSnapshot.value)

const hasAnyContent = computed(
  () =>
    form.to.length > 0 ||
    form.cc.length > 0 ||
    form.subject.trim().length > 0 ||
    stripRichText(form.body).length > 0 ||
    attachments.value.length > 0 ||
    pendingToText.value.trim().length > 0 ||
    pendingCcText.value.trim().length > 0,
)

function loadDraftFromRoute(draftParam: unknown) {
  const draftId = typeof draftParam === 'string' && draftParam.trim() ? draftParam.trim() : null
  toError.value = ''
  subjectError.value = ''
  pendingToText.value = ''
  pendingCcText.value = ''
  toFieldRef.value?.clearPending()
  ccFieldRef.value?.clearPending()

  if (draftId) {
    const existing = store.getMessage(draftId)
    if (existing && existing.folder === 'drafts') {
      currentDraftId.value = existing.id
      form.to = existing.to.map((item) => item.email)
      form.cc = existing.cc.map((item) => item.email)
      form.subject = existing.subject === '(Tanpa subjek)' ? '' : existing.subject
      form.body = existing.body === '<p></p>' ? '' : existing.body
      attachments.value = existing.attachments.map(mailAttachmentToUploadedItem)
      lastSavedLabel.value = 'Draf dimuat'
      savedSnapshot.value = buildSnapshot()
      return
    }
  }

  currentDraftId.value = null
  form.to = []
  form.cc = []
  form.subject = ''
  form.body = ''
  attachments.value = []
  lastSavedLabel.value = ''
  savedSnapshot.value = buildSnapshot()
}

watch(
  () => route.query.draft,
  (draftParam) => {
    if (skipNextRouteSync) {
      skipNextRouteSync = false
      return
    }
    loadDraftFromRoute(draftParam)
  },
  { immediate: true },
)

watch(
  () => form.to.length,
  (len) => {
    if (len > 0 && toError.value) toError.value = ''
  },
)

watch(
  () => form.subject,
  (val) => {
    if (val.trim() && subjectError.value) subjectError.value = ''
  },
)

function formatClock(date: Date): string {
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

function commitRecipients(): boolean {
  const toResult = toFieldRef.value?.commitPending() ?? { ok: true }
  const ccResult = ccFieldRef.value?.commitPending() ?? { ok: true }

  if (!toResult.ok) {
    toFieldRef.value?.focus()
    toast.warning('Alamat Kepada tidak valid', toResult.error || 'Periksa kembali alamat tujuan.')
    return false
  }
  if (!ccResult.ok) {
    ccFieldRef.value?.focus()
    toast.warning('Alamat Cc tidak valid', ccResult.error || 'Periksa kembali alamat Cc.')
    return false
  }

  // Deduplicate across To and Cc so the same address never appears in both fields.
  const dedupedTo = dedupeEmails(form.to)
  const dedupedCc = dedupeEmails(form.cc, dedupedTo)
  if (dedupedTo.length !== form.to.length) form.to = dedupedTo
  if (dedupedCc.length !== form.cc.length) form.cc = dedupedCc
  return true
}

function performSaveDraft(options?: { syncRoute?: boolean }): boolean {
  if (!commitRecipients()) return false
  if (!hasAnyContent.value) {
    toast.warning(
      'Draf masih kosong',
      'Isi minimal penerima, subjek, isi pesan, atau lampiran sebelum menyimpan draf.',
    )
    return false
  }

  const savedId = store.saveDraft({
    id: currentDraftId.value ?? undefined,
    to: [...form.to],
    cc: [...form.cc],
    subject: form.subject,
    body: form.body,
    attachments: attachments.value.map(uploadedItemToMailAttachment),
  })

  currentDraftId.value = savedId
  lastSavedLabel.value = `Tersimpan ${formatClock(new Date())}`
  savedSnapshot.value = buildSnapshot()

  if (options?.syncRoute !== false && route.query.draft !== savedId) {
    skipNextRouteSync = true
    router.replace({ name: 'mail-compose', query: { draft: savedId } })
  }

  toast.info('Draf disimpan', 'Perubahan draf tersimpan lokal di folder Draf.')
  return true
}

function send() {
  toError.value = ''
  subjectError.value = ''
  if (!commitRecipients()) return

  if (form.to.length === 0) {
    toError.value = 'Isi minimal satu alamat penerima yang valid.'
    toFieldRef.value?.focus()
  }
  if (!form.subject.trim()) {
    subjectError.value = 'Subjek email wajib diisi sebelum mengirim.'
  }
  if (toError.value || subjectError.value) {
    toast.warning('Lengkapi formulir email', 'Periksa kolom penerima dan subjek sebelum mengirim.')
    return
  }

  const recipientTotal = form.to.length + form.cc.length
  store.sendMail({
    id: currentDraftId.value ?? undefined,
    to: [...form.to],
    cc: [...form.cc],
    subject: form.subject,
    body: form.body,
    attachments: attachments.value.map(uploadedItemToMailAttachment),
  })

  currentDraftId.value = null
  savedSnapshot.value = buildSnapshot()
  toast.success(
    'Email terkirim (simulasi)',
    `Pesan disimpan secara lokal di folder Terkirim untuk ${recipientTotal} penerima.`,
  )
  store.setFolder('sent')
  router.push({ name: 'mail' })
}

function discardDraft() {
  if (!currentDraftId.value) return
  store.deleteMessage(currentDraftId.value)
  currentDraftId.value = null
  savedSnapshot.value = buildSnapshot()
  toast.info('Draf dihapus', 'Draf telah dihapus dari folder Draf.')
  router.push({ name: 'mail' })
}

function requestLeaveConfirmation(): Promise<boolean> {
  if (!isDirty.value) return Promise.resolve(true)
  leaveModalOpen.value = true
  return new Promise<boolean>((resolve) => {
    resolveLeaveDecision = resolve
  })
}

function stayInEditor() {
  leaveModalOpen.value = false
  resolveLeaveDecision?.(false)
  resolveLeaveDecision = null
}

function leaveWithoutSaving() {
  leaveModalOpen.value = false
  savedSnapshot.value = buildSnapshot()
  resolveLeaveDecision?.(true)
  resolveLeaveDecision = null
}

function saveAndLeave() {
  if (!performSaveDraft({ syncRoute: false })) return
  leaveModalOpen.value = false
  resolveLeaveDecision?.(true)
  resolveLeaveDecision = null
}

onBeforeRouteLeave(() => requestLeaveConfirmation())

onBeforeRouteUpdate((to, from) => {
  if (to.query.draft === from.query.draft) return true
  if (skipNextRouteSync) return true
  return requestLeaveConfirmation()
})

function handleBeforeUnload(event: BeforeUnloadEvent) {
  if (!isDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
  resolveLeaveDecision?.(false)
  resolveLeaveDecision = null
})
</script>

<template>
  <section aria-label="Formulir tulis email" class="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--surface-card)]">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-1)] px-3 py-2.5 sm:px-4">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-ghost btn-sm min-h-[36px] gap-1.5 px-2.5"
          @click="router.push({ name: 'mail' })"
        >
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          <span>Kembali</span>
        </button>

        <span
          v-if="lastSavedLabel || isDirty"
          class="hidden text-xs text-[var(--text-muted)] sm:inline"
        >
          {{ isDirty ? 'Perubahan belum disimpan' : lastSavedLabel }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <UiButton
          v-if="currentDraftId"
          variant="ghost"
          size="sm"
          :icon="Trash2"
          aria-label="Hapus draf ini"
          title="Hapus draf"
          class="min-h-[36px]"
          @click="discardDraft"
        >
          <span class="hidden sm:inline">Hapus Draf</span>
        </UiButton>
        <UiButton
          outline
          size="sm"
          :icon="Save"
          class="min-h-[36px]"
          @click="performSaveDraft()"
        >
          Simpan Draf
        </UiButton>
        <UiButton
          variant="primary"
          size="sm"
          :icon="Send"
          class="min-h-[36px]"
          @click="send"
        >
          Kirim
        </UiButton>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-6">
      <div class="mx-auto max-w-3xl space-y-4">
        <div class="flex items-start gap-2 rounded-btn bg-[var(--surface-1)] px-3 py-2 text-xs text-[var(--text-muted)]">
          <Info class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <p>
            Pengiriman email dan unggah lampiran masih berjalan sebagai simulasi lokal. Perubahan draf dan metadata lampiran tersimpan selama sesi ini.
          </p>
        </div>

        <MailRecipientField
          ref="toFieldRef"
          v-model="form.to"
          label="Kepada"
          placeholder="Ketik alamat email lalu tekan Enter atau koma"
          :error="toError"
          :suggestions="store.knownContacts"
          :conflict-emails="form.cc"
          conflict-label="kolom Cc"
          @pending-change="(val) => (pendingToText = val)"
        />

        <MailRecipientField
          ref="ccFieldRef"
          v-model="form.cc"
          label="Cc"
          optional
          placeholder="Tambah penerima Cc lalu tekan Enter"
          :suggestions="store.knownContacts"
          :conflict-emails="form.to"
          conflict-label="kolom Kepada"
          @pending-change="(val) => (pendingCcText = val)"
        />

        <UiInput
          v-model="form.subject"
          label="Subjek"
          placeholder="Tulis ringkasan topik email"
          :error="subjectError"
        />

        <UiRichEditor
          v-model="form.body"
          label="Isi pesan"
          min-height="220px"
          placeholder="Tulis pesan Anda di sini..."
        />

        <UiFileUpload
          v-model="attachments"
          mode="dropzone"
          label="Lampiran"
          hint="Simulasi lokal: nama, ukuran, dan pratinjau berkas dipertahankan selama sesi ini (maksimal 10 MB per file)."
        />
      </div>
    </div>

    <UiModal
      :model-value="leaveModalOpen"
      title="Simpan perubahan draf?"
      subtitle="Anda memiliki perubahan email yang belum disimpan."
      max-width="sm"
      @update:model-value="(open) => { if (!open) stayInEditor() }"
    >
      <p class="text-sm leading-relaxed text-[var(--text-muted)]">
        Jika keluar sekarang tanpa menyimpan, penerima, isi pesan, dan lampiran yang baru diubah akan hilang.
      </p>

      <template #footer>
        <div class="flex flex-wrap justify-end gap-2">
          <UiButton variant="ghost" size="sm" @click="stayInEditor">
            Tetap di Editor
          </UiButton>
          <UiButton outline size="sm" @click="leaveWithoutSaving">
            Keluar Tanpa Simpan
          </UiButton>
          <UiButton variant="primary" size="sm" :icon="Save" @click="saveAndLeave">
            Simpan Draf &amp; Keluar
          </UiButton>
        </div>
      </template>
    </UiModal>
  </section>
</template>
