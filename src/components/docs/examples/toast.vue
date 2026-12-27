<script setup lang="ts">
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-vue-next'
import { useThemeStore } from '@/stores/theme'
import { useToast } from '@/stores/toast'
import UiButton from '@/components/ui/UiButton.vue'

const themeStore = useThemeStore()

const toast = useToast()

function triggerToast(type: 'success' | 'error' | 'warning' | 'info' | 'primary') {
  switch (type) {
    case 'success':
      toast.success('Profil disimpan', 'Data kontak sudah diperbarui.')
      break
    case 'error':
      toast.error('Pesan gagal terkirim', 'Cek koneksi lalu coba lagi.')
      break
    case 'warning':
      toast.warning('Penyimpanan hampir penuh', '85% ruang sudah terpakai.')
      break
    case 'info':
      toast.info('Pesan baru', 'Rina menanyakan status pesanan.')
      break
    case 'primary':
      toast.primary('Tema diterapkan', themeStore.currentPreset.name)
      break
  }
}
</script>

<template>
  <div class="space-y-3">
    <span class="text-xs font-bold text-theme-muted block">
      Pilih status untuk menampilkan notifikasi.
    </span>
    <div class="flex flex-wrap items-center gap-3">
      <UiButton variant="success" size="sm" @click="triggerToast('success')">
        <template #icon-left>
          <CheckCircle2 class="h-4 w-4" />
        </template>
        Toast Success
      </UiButton>
      <UiButton variant="error" size="sm" @click="triggerToast('error')">
        <template #icon-left>
          <XCircle class="h-4 w-4" />
        </template>
        Toast Error
      </UiButton>
      <UiButton variant="warning" size="sm" @click="triggerToast('warning')">
        <template #icon-left>
          <AlertTriangle class="h-4 w-4" />
        </template>
        Toast Warning
      </UiButton>
      <UiButton variant="info" size="sm" @click="triggerToast('info')">
        <template #icon-left>
          <Info class="h-4 w-4" />
        </template>
        Toast Info
      </UiButton>
      <UiButton variant="primary" size="sm" @click="triggerToast('primary')">
        Toast Primary
      </UiButton>
    </div>
  </div>
</template>
