<script setup lang="ts">
import { ref } from 'vue'
import UiFileUpload, { type UploadedFileItem } from '@/components/ui/UiFileUpload.vue'

const singleUploadFiles = ref<UploadedFileItem[]>([
  {
    id: 'f1',
    name: 'Laporan-Keuangan-Q4-2026.pdf',
    size: 2458000,
    type: 'application/pdf',
    url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    progress: 100,
    status: 'done',
  },
  {
    id: 'f2',
    name: 'config-production.env',
    size: 1420,
    type: 'text/plain',
    url: 'data:text/plain;charset=utf-8,APP_ENV=production%0APORT=8080%0ADATABASE_URL=postgresql://user:secret@localhost:5432/tinkit%0ACACHE_TTL=3600%0ADEBUG=false',
    progress: 100,
    status: 'done',
  },
  {
    id: 'f3',
    name: 'arsip-backup-biner.tar.gz',
    size: 15420000,
    type: 'application/gzip',
    progress: 100,
    status: 'done',
  },
])

const dropzoneFiles = ref<UploadedFileItem[]>([
  {
    id: 'f2',
    name: 'Backup-Database-Cluster.zip',
    size: 8420000,
    type: 'application/zip',
    progress: 100,
    status: 'done',
  },
  {
    id: 'f4',
    name: 'sample-design-mockup.png',
    size: 642000,
    type: 'image/png',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    progress: 100,
    status: 'done',
  },
])

const multiPhotoFiles = ref<UploadedFileItem[]>([
  {
    id: 'p1',
    name: 'ui-dashboard-preview.jpg',
    size: 540200,
    type: 'image/jpeg',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    progress: 100,
    status: 'done',
  },
  {
    id: 'p2',
    name: 'analytics-dark-theme.jpg',
    size: 489100,
    type: 'image/jpeg',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
    progress: 100,
    status: 'done',
  },
])
</script>

<template>
  <div class="grid grid-cols-1 gap-5">
    <!-- Mode 1: Standard Button + Uploaded File Preview -->
    <div class="rounded-box border border-base-300 bg-base-200/25 p-4">
      <UiFileUpload
        v-model="singleUploadFiles"
        mode="file"
        label="Pilih berkas"
        hint="Lihat ukuran dan status tiap berkas."
      />
    </div>

    <!-- Mode 2: Drag & Drop Zone -->
    <div class="rounded-box border border-base-300 bg-base-200/25 p-4">
      <UiFileUpload
        v-model="dropzoneFiles"
        mode="dropzone"
        label="Area unggahan"
        hint="Seret berkas ke area bergaris putus-putus."
      />
    </div>

    <!-- Mode 3: Multi-Photo Gallery Upload -->
    <div class="rounded-box border border-base-300 bg-base-200/25 p-4">
      <UiFileUpload
        v-model="multiPhotoFiles"
        mode="gallery"
        multiple
        label="Galeri foto"
        hint="Pilih beberapa foto untuk ditambahkan ke galeri."
      />
    </div>
  </div>
</template>
