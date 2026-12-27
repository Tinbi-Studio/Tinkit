<script setup lang="ts">
import { ref } from 'vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

const loading = ref(true)
</script>

<template>
  <div class="max-w-sm space-y-5">
    <UiSwitch v-model="loading" label="Simulasikan pemuatan" size="sm" />
    <div :aria-busy="loading" class="flex min-h-12 items-center gap-3">
      <template v-if="loading">
        <span class="sr-only">Memuat profil</span>
        <UiSkeleton shape="circle" />
        <div class="flex-1 space-y-2">
          <UiSkeleton width="40%" />
          <UiSkeleton width="70%" />
        </div>
      </template>
      <template v-else>
        <span class="grid size-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">LU</span>
        <div class="text-sm">
          <strong>Laras Utami</strong>
          <p class="text-theme-muted">Manajer operasional</p>
        </div>
      </template>
    </div>
    <UiSkeleton v-if="loading" shape="rect" height="5rem" />
    <p v-else class="min-h-20 text-sm leading-relaxed">Mengelola pengiriman, persediaan, dan jadwal tim gudang Bandung.</p>
  </div>
</template>
