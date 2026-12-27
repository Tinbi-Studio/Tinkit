<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Archive, FileText, Inbox, Plus, Send, Star, Trash2 } from 'lucide-vue-next'
import { useMailStore } from '@/stores/mail'
import type { MailFolder } from '@/types/mail'

const store = useMailStore()
const route = useRoute()
const router = useRouter()

const folders: { key: MailFolder; label: string; icon: unknown }[] = [
  { key: 'inbox', label: 'Kotak Masuk', icon: Inbox },
  { key: 'starred', label: 'Berbintang', icon: Star },
  { key: 'sent', label: 'Terkirim', icon: Send },
  { key: 'drafts', label: 'Draf', icon: FileText },
  { key: 'archive', label: 'Arsip', icon: Archive },
  { key: 'trash', label: 'Sampah', icon: Trash2 },
]

const counts = computed(() => store.unreadCounts)
const isComposeRoute = computed(() => route.name === 'mail-compose')

async function selectFolder(key: MailFolder) {
  const alreadySameFolder = store.folder === key
  if (route.name !== 'mail') {
    const failure = await router.push({ name: 'mail' })
    if (failure) return
  }
  store.setFolder(key, { preserveQuery: alreadySameFolder && route.name === 'mail' })
}
</script>

<template>
  <aside
    aria-label="Folder email"
    class="flex w-full shrink-0 flex-col gap-2 border-b border-[var(--border)] bg-[var(--surface-1)] p-2.5 lg:w-56 lg:gap-4 lg:border-b-0 lg:border-r lg:p-3"
  >
    <div class="flex items-center gap-2 lg:block">
      <RouterLink
        :to="{ name: 'mail-compose' }"
        class="btn btn-primary btn-sm min-h-[38px] shrink-0 justify-center gap-1.5 lg:w-full"
        :aria-current="isComposeRoute ? 'page' : undefined"
      >
        <Plus class="h-4 w-4" aria-hidden="true" />
        <span>Tulis Email</span>
      </RouterLink>

      <nav aria-label="Daftar folder" class="flex min-w-0 flex-1 flex-row gap-1 overflow-x-auto pb-0.5 lg:mt-4 lg:flex-col lg:overflow-visible lg:pb-0">
        <button
          v-for="item in folders"
          :key="item.key"
          type="button"
          class="flex min-h-[36px] shrink-0 items-center justify-between gap-2 rounded-btn px-3 py-1.5 text-left text-xs font-semibold transition-colors lg:w-full"
          :class="
            !isComposeRoute && store.folder === item.key
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'text-[var(--text-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)]'
          "
          :aria-current="!isComposeRoute && store.folder === item.key ? 'page' : undefined"
          @click="selectFolder(item.key)"
        >
          <span class="flex items-center gap-2">
            <component :is="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{{ item.label }}</span>
          </span>
          <span
            v-if="counts[item.key] > 0"
            class="badge badge-xs font-bold"
            :class="
              !isComposeRoute && store.folder === item.key
                ? 'bg-[var(--accent)] text-[rgb(var(--pc))]'
                : 'badge-soft badge-primary'
            "
          >
            {{ counts[item.key] }}
          </span>
        </button>
      </nav>
    </div>

    <div class="mt-auto hidden rounded-btn bg-[var(--surface-raised)] px-3 py-2.5 lg:block">
      <p class="text-[11px] font-semibold text-[var(--text)]">Simulasi Sesi Lokal</p>
      <p class="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
        {{ store.messages.length }} pesan tersimpan di memori sesi. Pengiriman dan lampiran tidak keluar ke server.
      </p>
    </div>
  </aside>
</template>
