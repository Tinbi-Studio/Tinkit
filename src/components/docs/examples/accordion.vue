<script setup lang="ts">
import { ref } from 'vue'
import { Palette } from 'lucide-vue-next'
import UiAccordion, { type AccordionItem } from '@/components/ui/UiAccordion.vue'
import { HelpCircle as HelpIcon, Layers as LayersIcon, ShieldCheck, Video as VideoIcon, SlidersHorizontal } from 'lucide-vue-next'

const activeAccordionId = ref<string | number>('acc-1')

const activeMultiAccordionIds = ref<(string | number)[]>(['multi-1', 'multi-2'])

const demoAccordionItems: AccordionItem[] = [
  {
    id: 'acc-1',
    title: 'Bagaimana cara mengganti tema?',
    content: 'Buka Theme Studio di sidebar, lalu pilih tema. Tinkit menyimpan pilihan Anda di browser ini.',
    icon: Palette,
    badge: 'Populer',
    badgeVariant: 'primary',
  },
  {
    id: 'acc-2',
    title: 'Bagaimana cara memakai keyboard?',
    content: 'Gunakan panah atas dan bawah untuk berpindah judul. Tekan Enter atau Spasi untuk membuka dan menutup bagian.',
    icon: ShieldCheck,
  },
  {
    id: 'acc-3',
    title: 'Di mana pesan validasi ditampilkan?',
    content: 'Isi properti error pada UiInput atau UiTextarea. Pesan akan muncul di bawah kolom yang perlu diperbaiki.',
    icon: HelpIcon,
  },
]

const demoSeparatedAccordionItems: AccordionItem[] = [
  {
    id: 'multi-1',
    title: 'Warna dan bentuk',
    content: 'Atur warna utama dan kelengkungan sudut melalui Theme Studio. Perubahannya langsung terlihat di halaman ini.',
    icon: LayersIcon,
  },
  {
    id: 'multi-2',
    title: 'Pemutar video',
    content: 'Gunakan kontrol di bawah video untuk mengatur kecepatan, volume, dan mode layar penuh.',
    icon: VideoIcon,
  },
  {
    id: 'multi-3',
    title: 'Galeri gambar',
    content: 'Geser gambar di layar sentuh atau gunakan tombol panah untuk berpindah gambar.',
    icon: SlidersHorizontal,
  },
]
</script>

<template>
  <div class="space-y-4">
    <div class="text-xs font-semibold text-theme-muted">
      Satu bagian terbuka
    </div>
    <UiAccordion
      v-model="activeAccordionId"
      :items="demoAccordionItems"
    />

    <div class="text-xs font-semibold text-theme-muted pt-2">
      Beberapa bagian terbuka
    </div>
    <UiAccordion
      v-model="activeMultiAccordionIds"
      :items="demoSeparatedAccordionItems"
      variant="separated"
      multiple
    />
  </div>
</template>
