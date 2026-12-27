<script setup lang="ts">
import UiSpinner from '@/components/ui/UiSpinner.vue'
</script>

<template>
  <div class="space-y-5">
    <div>
      <span class="text-[11px] font-bold text-theme-muted block mb-2.5">
        Warna indikator
      </span>
      <div class="flex flex-wrap items-center gap-5">
        <UiSpinner variant="primary" size="md" />
        <UiSpinner variant="secondary" size="md" />
        <UiSpinner variant="accent" size="md" />
        <UiSpinner variant="success" size="md" />
        <UiSpinner variant="warning" size="md" />
        <UiSpinner variant="error" size="md" />
        <UiSpinner variant="info" size="md" />
      </div>
    </div>

    <div class="pt-3 border-t border-base-300/70">
      <span class="text-[11px] font-bold text-theme-muted block mb-2.5">
        Gaya dan keterangan
      </span>
      <div class="flex flex-wrap items-center gap-6">
        <UiSpinner type="ring" variant="primary" size="md" label="Memuat data..." />
        <UiSpinner type="dots" variant="secondary" size="md" label="Menyinkronkan..." />
        <UiSpinner type="pulse" variant="accent" size="md" label="Menunggu sinyal..." />
      </div>
    </div>
  </div>
</template>
