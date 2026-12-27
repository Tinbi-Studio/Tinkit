<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, ref, watch, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, ChevronDown, ChevronRight, Code2, Eye, Link2, Search, X } from 'lucide-vue-next'
import { docs, groups } from '@/components/docs/catalog'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import UiTabs from '@/components/ui/UiTabs.vue'
import { useToast } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const query = ref('')
const menuOpen = ref(false)
const search = ref<HTMLInputElement>()
const heading = ref<HTMLElement>()
const directory = ref<HTMLElement>()
const mode = ref('preview')
const modes = [
  { id: 'preview', label: 'Pratinjau', icon: Eye },
  { id: 'source', label: 'Kode Vue', icon: Code2 },
]
const UiCodeBlock = defineAsyncComponent(() => import('@/components/ui/UiCodeBlock.vue'))
const examples = import.meta.glob<Component>('../components/docs/examples/*.vue', { import: 'default' })
const sources = import.meta.glob<string>('../components/docs/examples/*.vue', { query: '?raw', import: 'default' })
const current = computed(() => docs.find(doc => doc.id === route.query.component) ?? docs[0])
const importLine = computed(() => {
  const name = current.value.component
  return name === 'useToast'
    ? "import { useToast } from '@/stores/toast'"
    : `import ${name} from '@/components/ui/${name}.vue'`
})
const path = computed(() => `../components/docs/examples/${current.value.id}.vue`)
const example = computed(() => defineAsyncComponent(examples[path.value]))
const source = ref('')
const sourceError = ref(false)

const normalize = (value: string) => value.toLowerCase().replace(/[\s-]/g, '')
const filtered = computed(() => {
  const term = normalize(query.value)
  return groups.map(group => ({
    ...group,
    entries: group.entries.filter(entry =>
      [entry.id, entry.name, 'Ui' + entry.name, group.title, entry.summary, entry.usage]
        .some(value => normalize(value).includes(term))),
  })).filter(group => group.entries.length)
})

watch([path, mode], async ([file, tab], _, onCleanup) => {
  if (tab !== 'source') return
  let cancelled = false
  onCleanup(() => { cancelled = true })
  source.value = ''
  sourceError.value = false
  try {
    const code = await sources[file]()
    if (!cancelled) source.value = code
  } catch {
    if (!cancelled) sourceError.value = true
  }
})

async function visitDoc() {
  mode.value = 'preview'
  query.value = ''
  menuOpen.value = false
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}

watch(current, visitDoc)
watch([current, query], async () => {
  await nextTick()
  const list = directory.value
  if (!list) return
  const link = list.querySelector<HTMLElement>('[aria-current="page"]')
  if (query.value || !link) list.scrollTop = 0
  else if (link.offsetTop < list.scrollTop || link.offsetTop + link.offsetHeight > list.scrollTop + list.clientHeight)
    list.scrollTop = Math.max(0, link.offsetTop - list.clientHeight / 3)
}, { immediate: true })

function destination(id: string) {
  return { name: 'components', query: { component: id } }
}

function selectFirst() {
  const term = normalize(query.value)
  const match = docs.find(doc => [doc.id, doc.component, doc.name].some(value => normalize(value) === term))
    ?? filtered.value[0]?.entries[0]
  if (match) router.push(destination(match.id))
  if (match?.id === current.value.id) visitDoc()
}

async function toggleMenu() {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) {
    await nextTick()
    search.value?.focus()
  }
}

async function copyLink() {
  const url = new URL(router.resolve(destination(current.value.id)).href, location.href)
  try {
    await navigator.clipboard.writeText(url.href)
    toast.success('Tautan dokumentasi disalin')
  } catch {
    toast.info('Salin tautan dari bilah alamat browser')
  }
}
</script>

<template>
  <div class="catalog text-theme-text">
    <aside class="directory" aria-label="Daftar komponen" @keydown.esc="menuOpen = false">
      <button class="index-toggle btn w-full justify-between" type="button" :aria-expanded="menuOpen"
        aria-controls="component-index" @click="toggleMenu">
        <BookOpen :size="16" /> Daftar komponen
        <ChevronDown :size="16" class="ml-auto" :class="{ 'rotate-180': menuOpen }" />
      </button>
      <div id="component-index" class="index" :class="{ expanded: menuOpen }">
        <div class="relative flex items-center">
          <Search :size="16" class="absolute left-3 text-theme-muted" aria-hidden="true" />
          <input ref="search" v-model="query" aria-label="Cari komponen" placeholder="Cari komponen…"
            class="input pl-9 pr-9" @keydown.enter.prevent="selectFirst" />
          <button v-if="query" class="absolute right-1 grid size-8 place-items-center text-theme-muted"
            type="button" aria-label="Bersihkan pencarian" @click="query = ''; search?.focus()"><X :size="15" /></button>
        </div>
        <nav ref="directory" class="entries" aria-label="Dokumentasi komponen">
          <section v-for="group in filtered" :key="group.title" class="space-y-0.5">
            <h2 class="group-title">{{ group.title }}</h2>
            <RouterLink v-for="item in group.entries" :key="item.id" :to="destination(item.id)"
              custom v-slot="{ href, navigate }">
              <a :href="href" :aria-current="item.id === current.id ? 'page' : undefined"
                @click="navigate($event); item.id === current.id && visitDoc()">{{ item.name }}</a>
            </RouterLink>
          </section>
          <p v-if="!filtered.length" role="status" class="py-2 text-sm text-theme-muted">
            Komponen tidak ditemukan. Coba nama lain.
          </p>
        </nav>
      </div>
    </aside>

    <article class="min-w-0">
      <div class="flex flex-wrap items-center gap-1.5 text-[13px] text-theme-muted">
        <BookOpen :size="16" aria-hidden="true" /> Dokumentasi komponen
        <ChevronRight :size="14" aria-hidden="true" /> {{ current.category }}
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
        <h1 ref="heading" tabindex="-1" class="outline-none">{{ current.name }}</h1>
        <button type="button" class="btn btn-sm btn-ghost text-theme-muted" @click="copyLink">
          <Link2 :size="15" /> Salin tautan
        </button>
      </div>
      <p class="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-theme-muted">{{ current.summary }}</p>

      <section class="example mt-6 min-w-0 rounded-panel" aria-label="Contoh interaktif">
        <UiTabs v-model="mode" :items="modes" label="Contoh komponen" variant="boxed" size="sm">
          <template #preview>
            <div class="preview min-w-0">
              <component :is="example" />
            </div>
          </template>
          <template #source>
            <UiCodeBlock v-if="mode === 'source' && source" :code="source" language="vue"
              :filename="current.name + '.vue'" max-height="32rem" class="shadow-none" />
            <p v-else-if="sourceError" role="alert">Kode gagal dimuat. Buka kembali tab Kode Vue untuk mencoba lagi.</p>
            <div v-else role="status" class="space-y-3">
              <span class="sr-only">Memuat kode…</span>
              <UiSkeleton v-for="w in ['50%', '70%', '65%', '40%']" :key="w" :width="w" />
            </div>
          </template>
        </UiTabs>
      </section>

      <section class="mt-7">
        <h2>Cara pakai</h2>
        <code class="import-line">{{ importLine }}</code>
        <p class="mt-2 max-w-[78ch] leading-relaxed text-theme-muted">{{ current.usage }}</p>
        <p v-if="current.id === 'tabs'" class="mt-2 leading-relaxed text-theme-muted">
          Gunakan tombol panah kiri dan kanan untuk berpindah tab, atau Home dan End untuk menuju tab pertama dan terakhir.
        </p>
      </section>

      <section class="mt-7">
        <h2>Referensi API</h2>
        <table class="reference mt-3 w-full text-left">
          <thead>
            <tr><th>Nama</th><th>Tipe</th><th>Keterangan</th></tr>
          </thead>
          <tbody>
            <tr v-for="[name, type, description] in current.api" :key="name">
              <th scope="row"><code>{{ name }}</code></th>
              <td><code>{{ type }}</code></td>
              <td>{{ description }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </article>
  </div>
</template>

<style scoped>
.catalog {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 14rem;
  align-items: start;
  gap: clamp(1.5rem, 3vw, 3.5rem);
}
.directory { grid-column: 2; grid-row: 1; position: sticky; top: 4.75rem; min-width: 0; }
.index-toggle { display: none; }
.index { padding: 3px; }
.index input::placeholder { color: var(--text-muted); }
.entries {
  position: relative;
  margin-top: 1rem;
  max-height: calc(100dvh - 10rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.entries section + section { margin-top: 1.25rem; }
.group-title {
  padding: .25rem .75rem .375rem;
  color: var(--text-muted);
  font: 600 .75rem var(--font-sans);
  letter-spacing: .055em;
  text-transform: uppercase;
}
.entries a {
  display: block;
  padding: .45rem .75rem;
  border-radius: var(--rounded-btn);
  outline-offset: -2px;
  color: var(--text-muted);
  font-size: .875rem;
}
.entries a:not([aria-current]):hover { background: var(--surface-hover); color: var(--text); }
.entries [aria-current] { color: rgb(var(--p-ink)); background: var(--accent-soft); font-weight: 600; }
.catalog h1 { font-size: clamp(1.75rem, 3vw, 2.125rem); letter-spacing: -.035em; overflow-wrap: anywhere; }
article h2 { font-size: 1.125rem; font-weight: 700; }
.example { padding: 1.25rem; background: var(--surface-card); }
.preview { padding-block: .25rem; }
.import-line {
  display: block;
  margin-block: .75rem;
  padding: .75rem 1rem;
  background: var(--surface-card);
  border-radius: var(--rounded-box);
  font-size: .8125rem;
  color: rgb(var(--p-ink));
  overflow-wrap: anywhere;
}
.reference { border-collapse: collapse; }
.reference th, .reference td {
  padding: .75rem .875rem;
  font-weight: 400;
  vertical-align: top;
  border-bottom: 1px solid var(--border);
  overflow-wrap: anywhere;
}
.reference thead th { font-size: .8125rem; background: var(--surface-card); font-weight: 600; }
.reference th:first-child { width: 23%; }
.reference th:nth-child(2) { width: 24%; }
.reference code { font-size: .8125rem; }
.reference tbody th { color: rgb(var(--p-ink)); }
.reference td { color: var(--text-muted); }
@media (max-width: 1139px) {
  .catalog { display: block; }
  .directory { position: relative; top: auto; margin-bottom: 1.25rem; }
  .index-toggle { display: flex; }
  .index { display: none; }
  .index.expanded { display: block; margin-top: .5rem; }
  .entries { max-height: 40dvh; }
}
@media (max-width: 640px) {
  .example { padding: .875rem; }
  .reference thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .reference, .reference tbody { display: block; }
  .reference tbody tr {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: .25rem .75rem;
    padding: .875rem 0;
    border-top: 1px solid var(--border);
  }
  .reference tbody th:first-child, .reference tbody td { width: auto; border: 0; padding: 0; }
  .reference tbody td:last-child { flex-basis: 100%; }
}
</style>
