<script setup lang="ts">
import UiVideoPlayer from '@/components/ui/UiVideoPlayer.vue'
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-3">
    <UiVideoPlayer
      src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
      poster="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80"
      title="Contoh video · Big Buck Bunny"
    />
    <div class="flex flex-wrap items-center justify-between text-xs text-base-content/70 px-1 pt-1">
      <span>Tekan spasi untuk memutar atau menjeda video.</span>
      <span class="badge badge-sm badge-outline font-mono">16:9</span>
    </div>
  </div>
</template>
