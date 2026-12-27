<script setup lang="ts">
import { ref } from 'vue'
import UiCarousel, { type CarouselSlide } from '@/components/ui/UiCarousel.vue'

const activeSlideIndex = ref(0)

const demoCarouselSlides: CarouselSlide[] = [
  {
    id: 'c1',
    title: 'Infrastruktur Cloud Berkecepatan Tinggi',
    description: 'Monitor performa server microservices dan jaringan global dengan latensi di bawah 20ms.',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'c2',
    title: 'Analitik Data Cerdas & Visualisasi Real-Time',
    description: 'Grafik interaktif dan metrik performa bisnis yang terintegrasi secara modular.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'c3',
    title: 'Desain Modern & Aksesibilitas Optimal',
    description: 'Dibuat dengan Tailwind CSS & DaisyUI semantik berstandar kontras WCAG AA.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  },
]
</script>

<template>
  <div class="space-y-4">
    <UiCarousel
      v-model="activeSlideIndex"
      :slides="demoCarouselSlides"
      autoplay
      :interval="6000"
      show-thumbnails
    />
    <div class="flex items-center justify-between text-xs text-base-content/70 pt-1">
      <span>Slide aktif: <strong>#{{ activeSlideIndex + 1 }}</strong> dari {{ demoCarouselSlides.length }}</span>
      <span class="badge badge-xs badge-primary font-mono">Autoplay: Aktif (6s)</span>
    </div>
  </div>
</template>
