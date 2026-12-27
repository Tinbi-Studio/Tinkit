<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Archive,
  FileText,
  Inbox,
  Mail,
  MailOpen,
  RefreshCw,
  Search,
  Send,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-vue-next'
import { useMailStore } from '@/stores/mail'
import { useToast } from '@/stores/toast'
import type { MailFolder } from '@/types/mail'
import MailListItem from './MailListItem.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'

const store = useMailStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()

const folderMeta: Record<MailFolder, { label: string; icon: unknown }> = {
  inbox: { label: 'Kotak Masuk', icon: Inbox },
  starred: { label: 'Berbintang', icon: Star },
  sent: { label: 'Terkirim', icon: Send },
  drafts: { label: 'Draf', icon: FileText },
  archive: { label: 'Arsip', icon: Archive },
  trash: { label: 'Sampah', icon: Trash2 },
}

const currentMeta = computed(() => folderMeta[store.folder] ?? folderMeta.inbox)
const selectedCount = computed(() => store.visibleSelectedIds.length)
const isTrashFolder = computed(() => store.folder === 'trash')
const canRestoreToInbox = computed(() => store.folder === 'archive' || store.folder === 'trash')
const canToggleRead = computed(() => store.folder !== 'drafts' && store.folder !== 'sent')

function openMessage(id: string) {
  const target = store.getMessage(id)
  if (!target) return
  if (target.folder === 'drafts') {
    store.activeId = id
    router.push({ name: 'mail-compose', query: { draft: id } })
    return
  }
  store.openMessage(id)
  router.push({ name: 'mail-detail', params: { id } })
}

function redirectIfActiveRemoved() {
  if (route.name === 'mail-detail' && store.activeId === null) {
    router.push({ name: 'mail' })
  }
}

function archiveSelected() {
  const count = store.moveSelected('archive')
  if (!count) return
  redirectIfActiveRemoved()
  toast.success('Email diarsipkan', `${count} email dipindahkan ke Arsip.`)
}

function restoreSelected() {
  const count = store.moveSelected('inbox')
  if (!count) return
  redirectIfActiveRemoved()
  toast.success('Email dipulihkan', `${count} email dikembalikan ke Kotak Masuk.`)
}

function trashOrDeleteSelected() {
  if (isTrashFolder.value) {
    const count = store.deleteSelectedPermanently()
    if (!count) return
    redirectIfActiveRemoved()
    toast.success('Email dihapus permanen', `${count} email dihapus dari Sampah.`)
    return
  }
  const count = store.moveSelected('trash')
  if (!count) return
  redirectIfActiveRemoved()
  toast.success('Email dipindahkan', `${count} email dipindahkan ke Sampah.`)
}

function markSelected(read: boolean) {
  const count = store.markSelectedRead(read)
  if (!count) return
  toast.info(
    read ? 'Ditandai sudah dibaca' : 'Ditandai belum dibaca',
    `${count} email diperbarui.`,
  )
}

function toggleStar(id: string) {
  store.toggleStar(id)
  redirectIfActiveRemoved()
}

function refresh() {
  toast.info('Daftar diperbarui', 'Semua pesan simulasi sesi lokal sudah terbaru.')
}
</script>

<template>
  <section
    aria-label="Daftar email"
    class="flex min-h-0 w-full shrink-0 flex-col border-b border-[var(--border)] bg-[var(--surface-card)] md:w-80 md:border-b-0 md:border-r lg:w-96"
  >
    <div class="border-b border-[var(--border)] p-3">
      <div class="mb-2.5 flex items-center justify-between gap-2">
        <h2 class="flex min-w-0 items-center gap-2 text-sm font-bold text-[var(--text)]">
          <component :is="currentMeta.icon" class="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span class="truncate">{{ currentMeta.label }}</span>
          <span class="text-xs font-medium text-[var(--text-faint)]">({{ store.filteredMessages.length }})</span>
        </h2>
        <button
          type="button"
          class="btn btn-ghost btn-xs btn-circle h-8 w-8"
          aria-label="Muat ulang daftar email"
          title="Muat ulang"
          @click="refresh"
        >
          <RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div class="relative">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-faint)]"
          aria-hidden="true"
        />
        <input
          v-model="store.query"
          type="search"
          aria-label="Cari email"
          placeholder="Cari subjek, pengirim, penerima..."
          class="input input-sm w-full pl-9 pr-8"
        />
        <button
          v-if="store.query"
          type="button"
          class="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-faint)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
          aria-label="Hapus pencarian"
          title="Hapus pencarian"
          @click="store.query = ''"
        >
          <X class="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-1)] px-3 py-2">
      <label class="flex cursor-pointer items-center gap-2">
        <UiCheckbox
          :model-value="store.allFilteredSelected"
          :indeterminate="store.someFilteredSelected"
          size="sm"
          aria-label="Pilih semua email yang tampil"
          @update:model-value="store.toggleSelectAllFiltered()"
        />
        <span class="text-xs font-medium text-[var(--text-muted)]">
          {{ selectedCount ? `${selectedCount} dipilih` : 'Pilih semua' }}
        </span>
      </label>

      <div class="flex items-center gap-1">
        <UiButton
          v-if="canToggleRead"
          variant="ghost"
          size="xs"
          :icon="MailOpen"
          aria-label="Tandai pilihan sudah dibaca"
          title="Tandai sudah dibaca"
          :disabled="!selectedCount"
          @click="markSelected(true)"
        />
        <UiButton
          v-if="canToggleRead"
          variant="ghost"
          size="xs"
          :icon="Mail"
          aria-label="Tandai pilihan belum dibaca"
          title="Tandai belum dibaca"
          :disabled="!selectedCount"
          @click="markSelected(false)"
        />
        <UiButton
          v-if="canRestoreToInbox"
          variant="ghost"
          size="xs"
          :icon="Inbox"
          aria-label="Pindahkan pilihan ke Kotak Masuk"
          title="Pindahkan ke Kotak Masuk"
          :disabled="!selectedCount"
          @click="restoreSelected"
        />
        <UiButton
          v-else
          variant="ghost"
          size="xs"
          :icon="Archive"
          aria-label="Arsipkan pilihan"
          title="Arsipkan"
          :disabled="!selectedCount"
          @click="archiveSelected"
        />
        <UiButton
          variant="ghost"
          size="xs"
          :icon="Trash2"
          :aria-label="isTrashFolder ? 'Hapus permanen pilihan' : 'Pindahkan pilihan ke Sampah'"
          :title="isTrashFolder ? 'Hapus permanen' : 'Pindahkan ke Sampah'"
          :disabled="!selectedCount"
          @click="trashOrDeleteSelected"
        />
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto">
      <MailListItem
        v-for="message in store.filteredMessages"
        :key="message.id"
        :message="message"
        :active="store.activeId === message.id"
        :selected="store.visibleSelectedIds.includes(message.id)"
        @open="openMessage"
        @select="(id) => store.toggleSelected(id)"
        @star="toggleStar"
      />

      <div v-if="!store.filteredMessages.length" class="p-4">
        <UiEmptyState
          compact
          :title="store.query ? 'Email tidak ditemukan' : 'Folder masih kosong'"
          :description="
            store.query
              ? 'Coba kata kunci lain atau bersihkan pencarian.'
              : 'Belum ada email di folder ini.'
          "
          :icon="store.query ? XCircle : Inbox"
          variant="secondary"
        >
          <template v-if="store.query" #actions>
            <UiButton variant="ghost" size="xs" @click="store.query = ''">
              Hapus pencarian
            </UiButton>
          </template>
        </UiEmptyState>
      </div>
    </div>
  </section>
</template>
