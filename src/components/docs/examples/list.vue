<script setup lang="ts">
import { AlertTriangle, FileText, Cpu } from 'lucide-vue-next'
import { useToast } from '@/stores/toast'
import UiList, { type ListItem } from '@/components/ui/UiList.vue'

const toast = useToast()

const demoListItems: ListItem[] = [
  {
    id: 1,
    title: 'Deployment Cluster Asia-Southeast (Jakarta)',
    subtitle: '8 Nodes aktif • Uptime 99.98% selama 30 hari terakhir',
    badge: 'Healthy',
    badgeVariant: 'success',
    meta: '14ms',
    icon: Cpu,
    variant: 'primary',
  },
  {
    id: 2,
    title: 'Sinkronisasi Dokumentasi API OpenAPI 3.1',
    subtitle: 'Diperbarui otomatis melalui GitHub Actions pipeline',
    badge: 'Synced',
    badgeVariant: 'info',
    meta: '2m lalu',
    icon: FileText,
    variant: 'secondary',
  },
  {
    id: 3,
    title: 'Peringatan Kapasitas Penyimpanan Object Storage',
    subtitle: 'Bucket media-assets mencapai 82% dari batas kuota bulanan',
    badge: '82% Used',
    badgeVariant: 'warning',
    meta: '820 GB',
    icon: AlertTriangle,
    variant: 'warning',
  },
]
</script>

<template>
  <UiList
    :items="demoListItems"
    @item-click="(item) => toast.info(item.title, item.subtitle)"
  />
</template>
