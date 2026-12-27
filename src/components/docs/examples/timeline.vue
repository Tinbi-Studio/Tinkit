<script setup lang="ts">
import UiTimeline, { type TimelineItem } from '@/components/ui/UiTimeline.vue'

const demoTimelineItems: TimelineItem[] = [
  {
    id: 1,
    title: 'Komponen Baru Berhasil Ditambahkan',
    description: 'Menambahkan DatePicker, FileUpload (3 mode), RichEditor, Stepper, Progress, List, Timeline, Spinner, EmptyState, Dropdown, Tooltip, dan Popover.',
    time: 'Baru saja',
    variant: 'primary',
    badge: 'v0.2.0',
    author: 'Arif Pratama',
  },
  {
    id: 2,
    title: 'Optimasi Kontras Tema Gelap & Terang',
    description: 'Seluruh komponen telah diuji pada 6 preset warna di mode terang maupun gelap.',
    time: '1 jam lalu',
    variant: 'success',
    badge: 'Verified',
    author: 'Larasati Dewi',
  },
  {
    id: 3,
    title: 'Inisialisasi Repositori Open Source',
    description: 'Membangun arsitektur dasar menggunakan Vue 3.5, Vite 6, Bun, dan TypeScript.',
    time: 'Kemarin',
    variant: 'secondary',
    badge: 'Init',
    author: 'Tim Inti Tinkit',
  },
]
</script>

<template>
  <UiTimeline :items="demoTimelineItems" />
</template>
