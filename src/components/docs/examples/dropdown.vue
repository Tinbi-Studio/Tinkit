<script setup lang="ts">
import { Download, Share2, Trash2, Settings, HelpCircle } from 'lucide-vue-next'
import { useToast } from '@/stores/toast'
import UiProgress from '@/components/ui/UiProgress.vue'
import UiDropdown, { type DropdownItem } from '@/components/ui/UiDropdown.vue'
import UiTooltip from '@/components/ui/UiTooltip.vue'
import UiPopover from '@/components/ui/UiPopover.vue'

const toast = useToast()

const demoDropdownItems: DropdownItem[] = [
  { label: 'Unduh Laporan PDF', value: 'download', icon: Download, badge: 'PDF' },
  { label: 'Bagikan ke Anggota Tim', value: 'share', icon: Share2 },
  { label: 'Pengaturan Modul', value: 'settings', icon: Settings },
  { divider: true },
  { label: 'Hapus Permanen', value: 'delete', icon: Trash2, danger: true },
]
</script>

<template>
  <div class="space-y-6">
    <!-- Dropdowns -->
    <div>
      <span class="text-[11px] font-bold text-theme-muted block mb-2.5">
        Dropdown Menu (&lt;UiDropdown&gt;)
      </span>
      <div class="flex flex-wrap items-center gap-3">
        <UiDropdown
          label="Menu Aksi Utama"
          variant="primary"
          size="sm"
          :items="demoDropdownItems"
          @select="(item) => toast.info('Dropdown Dipilih', `Anda memilih: ${item.label}`)"
        />
        <UiDropdown
          label="Opsi Lainnya"
          variant="soft"
          size="sm"
          :items="demoDropdownItems"
          @select="(item) => toast.info('Dropdown Dipilih', `Anda memilih: ${item.label}`)"
        />
      </div>
    </div>

    <!-- Tooltips -->
    <div class="pt-3 border-t border-base-300/70">
      <span class="text-[11px] font-bold text-theme-muted block mb-2.5">
        Directional Tooltips (&lt;UiTooltip&gt;) — Arahkan Kursor
      </span>
      <div class="flex flex-wrap items-center gap-3">
        <UiTooltip text="Tooltip di bagian Atas (Top)" position="top" variant="neutral">
          <button type="button" class="btn btn-xs btn-outline">Hover Top</button>
        </UiTooltip>
        <UiTooltip text="Tooltip dengan warna Primary" position="bottom" variant="primary">
          <button type="button" class="btn btn-xs btn-soft btn-primary">Hover Bottom</button>
        </UiTooltip>
        <UiTooltip text="Tooltip di sebelah Kanan" position="right" variant="secondary">
          <button type="button" class="btn btn-xs btn-soft btn-secondary">Hover Right</button>
        </UiTooltip>
      </div>
    </div>

    <!-- Popover -->
    <div class="pt-3 border-t border-base-300/70">
      <span class="text-[11px] font-bold text-theme-muted block mb-2.5">
        Rich Interactive Popover (&lt;UiPopover&gt;) — Klik Tombol
      </span>
      <div class="flex flex-wrap items-center gap-3">
        <UiPopover
          title="Informasi Cluster Server"
          subtitle="Region: ap-southeast-1 (Jakarta)"
          position="top"
        >
          <template #trigger>
            <button type="button" class="btn btn-sm btn-secondary">
              <HelpCircle class="h-4 w-4" />
              Klik Buka Popover
            </button>
          </template>
          <template #default="{ close }">
            <div class="space-y-2.5">
              <p>Server berjalan normal dengan beban CPU rata-rata <strong>24%</strong>.</p>
              <UiProgress :value="24" variant="success" size="xs" />
              <div class="flex justify-end pt-1">
                <button type="button" class="btn btn-xs btn-primary" @click="close">
                  Tutup Panel
                </button>
              </div>
            </div>
          </template>
        </UiPopover>
      </div>
    </div>
  </div>
</template>
