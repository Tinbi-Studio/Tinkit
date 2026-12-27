<script setup lang="ts">
import { FolderPlus } from 'lucide-vue-next'
import { useToast } from '@/stores/toast'
import UiButton from '@/components/ui/UiButton.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'

const toast = useToast()
</script>

<template>
  <UiEmptyState
    title="Belum Ada Dokumen Tersimpan"
    description="Mulai unggah dokumen proyek pertama Anda atau buat folder baru untuk mengelompokkan arsip tim."
    :icon="FolderPlus"
    variant="primary"
    compact
  >
    <template #actions>
      <UiButton
        variant="primary"
        size="sm"
        @click="toast.success('Folder Dibuat', 'Folder proyek baru berhasil disiapkan.')"
      >
        <template #icon-left>
          <FolderPlus class="h-4 w-4" />
        </template>
        Buat Folder Baru
      </UiButton>
    </template>
  </UiEmptyState>
</template>
