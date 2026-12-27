<script setup lang="ts">
import MailFolderRail from '@/components/mail/MailFolderRail.vue'
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h1 class="text-2xl font-bold text-[var(--text)]">Email</h1>
        <p class="mt-1 text-sm text-[var(--text-muted)]">
          Kelola kotak masuk, lanjutkan draf, dan susun pesan dalam ruang kerja email lokal.
        </p>
      </div>
      <span class="text-xs text-[var(--text-muted)]">
        Data dan pengiriman berjalan sebagai simulasi lokal selama sesi ini.
      </span>
    </div>

    <div class="overflow-hidden rounded-box border border-[var(--border)] bg-[var(--surface-card)]">
      <div class="flex min-h-[32rem] flex-col lg:h-[calc(100dvh-13rem)] lg:min-h-[36rem] lg:max-h-[54rem] lg:flex-row">
        <MailFolderRail />
        <RouterView />
      </div>
    </div>
  </div>
</template>
