<script setup lang="ts">
import { ref } from 'vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiFileTree, { type FileTreeItem } from '@/components/ui/UiFileTree.vue'

const selectedTreeFileId = ref('file-json-viewer')
const selectedTreeFilePath = ref('src/components/ui/UiJsonViewer.vue')

const demoFileTreeItems: FileTreeItem[] = [
  {
    id: 'folder-src',
    name: 'src',
    type: 'folder',
    badge: 'Core',
    badgeVariant: 'primary',
    children: [
      {
        id: 'folder-assets',
        name: 'assets',
        type: 'folder',
        children: [
          { id: 'file-themes-css', name: 'themes.css', type: 'file', size: '18.4 KB', badge: '9 Presets', badgeVariant: 'accent' },
          { id: 'file-components-css', name: 'components.css', type: 'file', size: '21.2 KB' },
          { id: 'file-logo-svg', name: 'tinkit-symbol-ink.png', type: 'file', size: '4.8 KB' },
        ],
      },
      {
        id: 'folder-components',
        name: 'components',
        type: 'folder',
        children: [
          {
            id: 'folder-ui',
            name: 'ui',
            type: 'folder',
            badge: '27 Kits',
            badgeVariant: 'info',
            children: [
              { id: 'file-json-viewer', name: 'UiJsonViewer.vue', type: 'file', size: '11.6 KB', badge: 'Baru', badgeVariant: 'success' },
              { id: 'file-file-tree', name: 'UiFileTree.vue', type: 'file', size: '10.2 KB', badge: 'Baru', badgeVariant: 'success' },
              { id: 'file-code-block', name: 'UiCodeBlock.vue', type: 'file', size: '8.4 KB' },
              { id: 'file-data-table', name: 'UiDataTable.vue', type: 'file', size: '14.1 KB' },
            ],
          },
          {
            id: 'folder-kanban',
            name: 'kanban',
            type: 'folder',
            children: [
              { id: 'file-kanban-col', name: 'KanbanColumn.vue', type: 'file', size: '5.3 KB' },
              { id: 'file-kanban-card', name: 'KanbanTaskCard.vue', type: 'file', size: '6.1 KB' },
            ],
          },
        ],
      },
      {
        id: 'folder-views',
        name: 'views',
        type: 'folder',
        children: [
          { id: 'file-kanban-view', name: 'KanbanView.vue', type: 'file', size: '16.8 KB', badge: 'Page', badgeVariant: 'primary' },
          { id: 'file-dashboard-view', name: 'DashboardView.vue', type: 'file', size: '19.5 KB' },
          { id: 'file-components-view', name: 'ComponentsView.vue', type: 'file', size: '64.0 KB' },
        ],
      },
    ],
  },
  {
    id: 'folder-config',
    name: 'config & schema',
    type: 'folder',
    children: [
      { id: 'file-pkg-json', name: 'package.json', type: 'file', size: '1.3 KB' },
      { id: 'file-tailwind', name: 'tailwind.config.ts', type: 'file', size: '3.2 KB' },
      { id: 'file-schema-sql', name: 'migrations-v4.sql', type: 'file', size: '7.9 KB' },
      { id: 'file-release-zip', name: 'tinkit-dist-v0.4.tar.gz', type: 'file', size: '142 KB' },
    ],
  },
  {
    id: 'file-readme',
    name: 'README.md',
    type: 'file',
    size: '9.5 KB',
  },
]

const selectedTreeItemDetail = ref<FileTreeItem>({
  id: 'file-json-viewer',
  name: 'UiJsonViewer.vue',
  type: 'file',
  size: '11.6 KB',
  badge: 'Baru',
  badgeVariant: 'success',
})

function handleTreeSelect(item: FileTreeItem, path: string) {
  selectedTreeItemDetail.value = item
  selectedTreeFilePath.value = path
}
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 items-start">
    <UiFileTree
      v-model="selectedTreeFileId"
      :items="demoFileTreeItems"
      :default-expanded-ids="['folder-src', 'folder-components', 'folder-ui', 'folder-views']"
      title="tinkit-admin-template"
      max-height="380px"
      @select="handleTreeSelect"
    />

    <div class="rounded-box border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-4">
      <div class="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Inspector Node Terpilih
          </p>
          <h4 class="mt-0.5 font-mono text-sm font-bold text-base-content">
            {{ selectedTreeItemDetail.name }}
          </h4>
        </div>
        <UiBadge
          :variant="selectedTreeItemDetail.type === 'folder' ? 'warning' : 'primary'"
          size="sm"
          soft
        >
          {{ selectedTreeItemDetail.type === 'folder' ? 'Folder Direktori' : 'Berkas' }}
        </UiBadge>
      </div>

      <div class="space-y-2.5 text-xs">
        <div class="flex items-center justify-between py-1 border-b border-[var(--border)]">
          <span class="text-[var(--text-muted)]">Path Lengkap</span>
          <code class="min-w-0 break-all text-right font-mono font-semibold text-primary-ink">{{ selectedTreeFilePath }}</code>
        </div>
        <div class="flex items-center justify-between py-1 border-b border-[var(--border)]">
          <span class="text-[var(--text-muted)]">Node ID</span>
          <code class="font-mono text-base-content">{{ selectedTreeItemDetail.id }}</code>
        </div>
        <div
          v-if="selectedTreeItemDetail.size"
          class="flex items-center justify-between py-1 border-b border-[var(--border)]"
        >
          <span class="text-[var(--text-muted)]">Ukuran Berkas</span>
          <span class="font-mono font-semibold text-base-content">{{ selectedTreeItemDetail.size }}</span>
        </div>
        <div
          v-if="selectedTreeItemDetail.children"
          class="flex items-center justify-between py-1 border-b border-[var(--border)]"
        >
          <span class="text-[var(--text-muted)]">Jumlah Sub-Item</span>
          <span class="font-mono font-semibold text-base-content">
            {{ selectedTreeItemDetail.children.length }} item langsung
          </span>
        </div>
      </div>

      <div class="rounded-btn bg-base-100 border border-[var(--border)] p-3 text-xs text-[var(--text-muted)] leading-relaxed">
        Gunakan kolom pencarian di atas pohon direktori untuk memfilter nama berkas secara instan, atau gunakan tombol panah keyboard (<kbd class="font-mono text-base-content">↑</kbd> <kbd class="font-mono text-base-content">↓</kbd> <kbd class="font-mono text-base-content">←</kbd> <kbd class="font-mono text-base-content">→</kbd>) saat baris fokus.
      </div>
    </div>
  </div>
</template>
