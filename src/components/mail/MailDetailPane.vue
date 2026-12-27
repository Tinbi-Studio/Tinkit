<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Archive,
  ArrowLeft,
  CornerUpLeft,
  FileText,
  Image as ImageIcon,
  Inbox,
  Mail as MailIcon,
  MailOpen,
  Paperclip,
  Pencil,
  Send,
  Star,
  Trash2,
} from 'lucide-vue-next'
import { useMailStore, CURRENT_MAIL_USER } from '@/stores/mail'
import { useToast } from '@/stores/toast'
import { formatFullDate } from '@/utils/date'
import { formatParticipantLabel, stripRichText } from '@/utils/mail'
import { sanitizeRichText } from '@/utils/richText'
import type { MailAttachment } from '@/types/mail'
import UiAvatar from '@/components/ui/UiAvatar.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'
import UiRichEditor from '@/components/ui/UiRichEditor.vue'

const props = defineProps<{ messageId: string }>()

const store = useMailStore()
const toast = useToast()
const router = useRouter()

const message = computed(() => store.getMessage(props.messageId))
const replyBody = ref('')
const showReply = ref(false)

watch(
  () => props.messageId,
  () => {
    showReply.value = false
    replyBody.value = ''
  },
)

const isDraft = computed(() => message.value?.folder === 'drafts')
const isTrash = computed(() => message.value?.folder === 'trash')
const canRestore = computed(
  () => message.value?.folder === 'archive' || message.value?.folder === 'trash',
)

const replyTargets = computed(() => {
  if (!message.value) return []
  if (message.value.from.email.toLowerCase() === CURRENT_MAIL_USER.email) {
    return message.value.to.length ? message.value.to : [message.value.from]
  }
  return [message.value.from]
})

const replySubject = computed(() => {
  if (!message.value) return ''
  return /^re:/i.test(message.value.subject.trim())
    ? message.value.subject.trim()
    : `Re: ${message.value.subject}`
})

function attachmentIcon(type: MailAttachment['type']) {
  if (type === 'image') return ImageIcon
  return FileText
}

function handleAttachmentClick(attachment: MailAttachment) {
  if (attachment.url) {
    window.open(attachment.url, '_blank', 'noopener,noreferrer')
    return
  }
  toast.info(
    'Lampiran simulasi lokal',
    `${attachment.name} (${attachment.size}) hanya menyimpan metadata di sesi lokal.`,
  )
}

function editDraft() {
  if (!message.value) return
  router.push({ name: 'mail-compose', query: { draft: message.value.id } })
}

function toggleStar() {
  if (!message.value) return
  store.toggleStar(message.value.id)
  if (store.folder === 'starred' && !message.value.starred) {
    router.push({ name: 'mail' })
  }
}

function toggleReadState() {
  if (!message.value) return
  store.toggleRead(message.value.id)
  toast.info(
    message.value.read ? 'Ditandai sudah dibaca' : 'Ditandai belum dibaca',
    'Status baca email telah diperbarui.',
  )
}

function moveCurrent(target: 'inbox' | 'archive' | 'trash') {
  if (!message.value) return
  store.moveMessage(message.value.id, target)
  const feedback: Record<typeof target, [string, string]> = {
    inbox: ['Email dipulihkan', 'Email dikembalikan ke Kotak Masuk.'],
    archive: ['Email diarsipkan', 'Email dipindahkan ke Arsip.'],
    trash: ['Email dipindahkan', 'Email dipindahkan ke Sampah.'],
  }
  toast.success(feedback[target][0], feedback[target][1])
  router.push({ name: 'mail' })
}

function deleteCurrentPermanently() {
  if (!message.value) return
  const wasDraft = message.value.folder === 'drafts'
  store.deleteMessage(message.value.id)
  toast.success(
    wasDraft ? 'Draf dihapus' : 'Email dihapus permanen',
    wasDraft ? 'Draf dihapus dari folder Draf.' : 'Email dihapus permanen dari Sampah.',
  )
  router.push({ name: 'mail' })
}

function sendReply() {
  if (!message.value) return
  if (!stripRichText(replyBody.value)) {
    toast.warning('Balasan kosong', 'Tulis isi balasan terlebih dahulu.')
    return
  }
  store.sendMail({
    to: replyTargets.value.map((person) => person.email),
    cc: [],
    subject: replySubject.value,
    body: replyBody.value,
  })
  replyBody.value = ''
  showReply.value = false
  toast.success(
    'Balasan terkirim (simulasi)',
    `Balasan lokal disimpan ke folder Terkirim untuk ${replyTargets.value.map((p) => p.name).join(', ')}.`,
  )
}
</script>

<template>
  <article v-if="message" class="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--surface-card)]">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-1)] px-3 py-2.5 sm:px-4">
      <button
        type="button"
        class="btn btn-ghost btn-sm min-h-[36px] gap-1.5 px-2.5 md:hidden"
        @click="router.push({ name: 'mail' })"
      >
        <ArrowLeft class="h-4 w-4" aria-hidden="true" />
        <span>Kembali</span>
      </button>

      <div class="flex flex-wrap items-center gap-1 md:w-full md:justify-between">
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-square h-8 w-8"
            :class="message.starred ? 'text-warning' : ''"
            :aria-label="message.starred ? 'Hapus bintang' : 'Tandai berbintang'"
            :aria-pressed="message.starred"
            :title="message.starred ? 'Hapus bintang' : 'Tandai berbintang'"
            @click="toggleStar"
          >
            <Star class="h-4 w-4" :fill="message.starred ? 'currentColor' : 'none'" aria-hidden="true" />
          </button>

          <UiButton
            v-if="!isDraft"
            variant="ghost"
            size="xs"
            :icon="message.read ? MailIcon : MailOpen"
            :aria-label="message.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'"
            :title="message.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'"
            @click="toggleReadState"
          />

          <UiButton
            v-if="canRestore"
            variant="ghost"
            size="xs"
            :icon="Inbox"
            aria-label="Pindahkan ke Kotak Masuk"
            title="Pindahkan ke Kotak Masuk"
            @click="moveCurrent('inbox')"
          />
          <UiButton
            v-else-if="!isDraft"
            variant="ghost"
            size="xs"
            :icon="Archive"
            aria-label="Arsipkan email"
            title="Arsipkan"
            @click="moveCurrent('archive')"
          />

          <UiButton
            v-if="isTrash || isDraft"
            variant="ghost"
            size="xs"
            :icon="Trash2"
            :aria-label="isDraft ? 'Hapus draf' : 'Hapus email permanen'"
            :title="isDraft ? 'Hapus draf' : 'Hapus permanen'"
            @click="deleteCurrentPermanently"
          />
          <UiButton
            v-else
            variant="ghost"
            size="xs"
            :icon="Trash2"
            aria-label="Pindahkan ke Sampah"
            title="Pindahkan ke Sampah"
            @click="moveCurrent('trash')"
          />
        </div>

        <UiButton v-if="isDraft" variant="primary" size="sm" :icon="Pencil" @click="editDraft">
          Edit Draf
        </UiButton>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center gap-2">
        <UiBadge v-if="isDraft" variant="warning" size="sm" soft>Draf</UiBadge>
        <h2 class="text-lg font-bold leading-snug text-[var(--text)]">{{ message.subject }}</h2>
        <UiBadge v-for="label in message.labels" :key="label" variant="primary" size="sm" soft>
          {{ label }}
        </UiBadge>
      </div>

      <div class="mb-5 rounded-box bg-[var(--surface-1)] p-3.5">
        <div class="flex items-start gap-3">
          <UiAvatar :name="message.from.name" size="md" />
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p class="truncate text-sm font-bold text-[var(--text)]">
                {{ message.from.name }}
                <span class="ml-1 text-xs font-normal text-[var(--text-muted)]">
                  &lt;{{ message.from.email }}&gt;
                </span>
              </p>
              <time class="text-[11px] text-[var(--text-faint)]">
                {{ formatFullDate(message.date) }}
              </time>
            </div>

            <dl class="space-y-0.5 text-xs text-[var(--text-muted)]">
              <div class="flex flex-wrap gap-1.5">
                <dt class="font-semibold text-[var(--text)]">Kepada:</dt>
                <dd class="min-w-0 break-words">
                  {{
                    message.to.length
                      ? message.to.map(formatParticipantLabel).join(', ')
                      : 'Belum ada penerima'
                  }}
                </dd>
              </div>
              <div v-if="message.cc.length" class="flex flex-wrap gap-1.5">
                <dt class="font-semibold text-[var(--text)]">Cc:</dt>
                <dd class="min-w-0 break-words">
                  {{ message.cc.map(formatParticipantLabel).join(', ') }}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div class="mail-body text-sm leading-relaxed text-[var(--text)]" v-html="sanitizeRichText(message.body)" />

      <div v-if="message.attachments.length" class="mt-6 border-t border-[var(--border)] pt-4">
        <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <p class="flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)]">
            <Paperclip class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ message.attachments.length }} lampiran</span>
          </p>
          <span class="text-[11px] text-[var(--text-faint)]">Metadata lampiran simulasi lokal</span>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="attachment in message.attachments"
            :key="attachment.id"
            type="button"
            class="flex max-w-full items-center gap-2 rounded-btn border border-[var(--border)] bg-[var(--surface-1)] px-3 py-2 text-left transition-colors hover:bg-[var(--surface-raised)]"
            @click="handleAttachmentClick(attachment)"
          >
            <component :is="attachmentIcon(attachment.type)" class="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span class="truncate text-xs font-semibold text-[var(--text)]">{{ attachment.name }}</span>
            <span class="shrink-0 text-[11px] text-[var(--text-faint)]">{{ attachment.size }}</span>
          </button>
        </div>
      </div>

      <div v-if="!isDraft" class="mt-6 border-t border-[var(--border)] pt-4">
        <UiButton
          v-if="!showReply"
          variant="primary"
          soft
          size="sm"
          :icon="CornerUpLeft"
          @click="showReply = true"
        >
          Balas Email
        </UiButton>

        <div v-else class="space-y-3">
          <p class="text-xs text-[var(--text-muted)]">
            Membalas ke
            <strong class="text-[var(--text)]">
              {{ replyTargets.map(formatParticipantLabel).join(', ') }}
            </strong>
          </p>
          <UiRichEditor
            v-model="replyBody"
            label="Isi balasan"
            placeholder="Tulis balasan Anda..."
            min-height="140px"
          />
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] text-[var(--text-faint)]">
              Simulasi lokal: balasan disimpan di folder Terkirim.
            </span>
            <div class="flex items-center gap-2">
              <UiButton variant="ghost" size="sm" @click="showReply = false">Batal</UiButton>
              <UiButton variant="primary" size="sm" :icon="Send" @click="sendReply">
                Kirim Balasan
              </UiButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </article>

  <div v-else class="flex flex-1 items-center justify-center p-8">
    <UiEmptyState
      title="Email tidak ditemukan"
      description="Email ini mungkin sudah dipindahkan atau dihapus."
      :icon="MailIcon"
      compact
    >
      <template #actions>
        <UiButton variant="primary" size="sm" @click="router.push({ name: 'mail' })">
          Kembali ke Daftar Email
        </UiButton>
      </template>
    </UiEmptyState>
  </div>
</template>

<style scoped>
.mail-body :deep(p) {
  margin-bottom: 0.75rem;
}
.mail-body :deep(p:last-child) {
  margin-bottom: 0;
}
.mail-body :deep(h1),
.mail-body :deep(h2) {
  font-size: 1.2rem;
  font-weight: 700;
  margin-top: 1rem;
  margin-bottom: 0.4rem;
}
.mail-body :deep(h3),
.mail-body :deep(h4) {
  font-size: 1.02rem;
  font-weight: 700;
  margin-top: 0.85rem;
  margin-bottom: 0.35rem;
}
.mail-body :deep(ul) {
  list-style-type: disc;
  padding-left: 1.4rem;
  margin-bottom: 0.75rem;
}
.mail-body :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.4rem;
  margin-bottom: 0.75rem;
}
.mail-body :deep(blockquote) {
  border-left: 3px solid var(--accent);
  padding-left: 0.85rem;
  margin: 0.75rem 0;
  color: var(--text-muted);
}
.mail-body :deep(pre) {
  background: var(--surface-1);
  border: 1px solid var(--border);
  border-radius: var(--rounded-btn);
  padding: 0.65rem 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  overflow-x: auto;
  margin: 0.75rem 0;
}
.mail-body :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.85em;
}
.mail-body :deep(a) {
  color: var(--accent);
  text-decoration: underline;
  word-break: break-word;
}
.mail-body :deep(hr) {
  border: 0;
  border-top: 1px solid var(--border);
  margin: 1rem 0;
}
</style>
