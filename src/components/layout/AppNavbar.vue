<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, Moon, PanelLeft, Search, Sun } from 'lucide-vue-next'
import { pages } from '@/config/navigation'
import { useThemeStore } from '@/stores/theme'
import { useMailStore } from '@/stores/mail'
import UiModal from '@/components/ui/UiModal.vue'

defineProps<{ widthClass: string }>()
const theme = useThemeStore()
const mail = useMailStore()
const router = useRouter()
const account = ref<HTMLDetailsElement>()
const searchOpen = ref(false)
const query = ref('')
const active = ref(0)
const results = computed(() => pages.filter(page =>
  [page.label, page.group, page.parent, page.to].join(' ').toLowerCase().includes(query.value.toLowerCase().trim()),
))
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

function closeAccount() {
  if (account.value) account.value.open = false
}
function search() {
  closeAccount()
  query.value = ''
  active.value = 0
  searchOpen.value = true
}
function move(step: number) {
  const count = results.value.length
  if (!count) return
  active.value = (active.value + step + count) % count
  nextTick(() => document.getElementById('page-' + active.value)?.scrollIntoView({ block: 'nearest' }))
}
watch(query, () => { active.value = 0 })

function navigate(index: number) {
  const page = results.value[index]
  if (!page) return
  searchOpen.value = false
  router.push(page.to)
}

function closeOutside(event: Event) {
  if (account.value && !account.value.contains(event.target as Node)) account.value.open = false
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && account.value?.open) {
    account.value.open = false
    account.value.querySelector('summary')?.focus()
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' &&
      !document.querySelector('[aria-modal="true"]')) {
    event.preventDefault()
    search()
  }
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerdown', closeOutside)
  document.removeEventListener('focusin', closeOutside)
})
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface-1)]">
    <div class="flex h-14 items-center gap-2 sm:gap-4" :class="widthClass">
      <button type="button" class="btn btn-ghost btn-square -ml-2 lg:hidden" aria-label="Buka menu"
        aria-controls="sidebar" :aria-expanded="theme.mobileSidebarOpen" @click="theme.mobileSidebarOpen = true">
        <Menu :size="19" />
      </button>
      <button type="button" class="btn btn-ghost btn-square -ml-2 hidden lg:inline-flex" aria-controls="sidebar"
        :title="theme.sidebarCollapsed ? 'Perluas menu' : 'Ringkas menu'"
        :aria-expanded="!theme.sidebarCollapsed" @click="theme.sidebarCollapsed = !theme.sidebarCollapsed">
        <PanelLeft :size="18" />
      </button>
      <button type="button" class="flex h-9 min-w-0 flex-1 items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] sm:max-w-xs"
        aria-haspopup="dialog" aria-label="Cari halaman" @click="search">
        <Search :size="16" class="shrink-0" />
        <span class="truncate">Cari<span class="hidden sm:inline"> halaman</span>…</span>
        <kbd class="hidden rounded border border-[var(--border)] px-1.5 font-sans text-xs sm:inline">{{ shortcut }}</kbd>
      </button>
      <div class="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <button type="button" class="btn btn-ghost btn-sm hidden sm:inline-flex" @click="theme.customizerOpen = true">
          Theme Studio
        </button>
        <button type="button" class="btn btn-ghost btn-square" :title="theme.isDark ? 'Mode terang' : 'Mode gelap'"
          @click="theme.toggleDarkLight">
          <Sun v-if="theme.isDark" :size="18" /><Moon v-else :size="18" />
        </button>
        <RouterLink to="/mail" class="flex h-9 items-center gap-1.5 text-sm hover:underline" :aria-label="'Email belum dibaca ' + mail.unreadCounts.inbox">
          Email <span v-if="mail.unreadCounts.inbox" class="rounded bg-[var(--accent-soft)] px-1.5 text-xs font-semibold">{{ mail.unreadCounts.inbox }}</span>
        </RouterLink>
        <details ref="account" class="relative">
          <summary aria-label="Menu akun" class="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-content hover:opacity-90">AB</summary>
          <div class="absolute right-0 mt-2 w-48 rounded-panel border border-[var(--border)] bg-[var(--surface-overlay)] p-1.5 text-sm shadow-lg"
            @click="closeAccount">
            <RouterLink v-for="link in [{ to: '/profile', label: 'Profil' }, { to: '/settings', label: 'Pengaturan' }, { to: '/login', label: 'Keluar' }]"
              :key="link.to" :to="link.to" class="block rounded-btn px-3 py-2 hover:bg-[var(--surface-raised)]">{{ link.label }}</RouterLink>
          </div>
        </details>
      </div>
    </div>
  </header>
  <UiModal v-model="searchOpen" title="Cari halaman">
    <input v-model="query" autofocus role="combobox" class="input" placeholder="Nama halaman atau menu"
      aria-label="Cari halaman" aria-controls="page-list" aria-expanded="true" aria-autocomplete="list"
      :aria-activedescendant="results.length ? 'page-' + active : undefined"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="navigate(active)" />
    <div id="page-list" role="listbox" aria-label="Halaman" class="mt-3 max-h-[48dvh] overflow-y-auto">
      <div v-for="(item, index) in results" :id="'page-' + index" :key="item.to" role="option"
        :aria-selected="index === active" class="flex cursor-pointer justify-between gap-3 rounded-btn px-3 py-2.5 text-sm"
        :class="{ 'bg-[var(--surface-raised)]': index === active }" @pointermove="active = index" @click="navigate(index)">
        {{ item.label }} <span class="text-xs text-[var(--text-muted)]">{{ item.parent || item.group }}</span>
      </div>
    </div>
    <p v-if="!results.length" role="status" class="py-4 text-sm">Halaman tidak ditemukan. Coba kata lain.</p>
  </UiModal>
</template>
