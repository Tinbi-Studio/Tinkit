<script setup lang="ts">
import UiCard from '@/components/ui/UiCard.vue'
import UiStatCard from '@/components/ui/UiStatCard.vue'
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <UiCard title="Pesanan hari ini" subtitle="26 Oktober 2026" bordered>
      <p>15 pesanan dikirim, 3 sedang diproses.</p>
    </UiCard>
    <UiStatCard title="Total pesanan" value="18" trend="up" change="12,5%" description="Dibanding kemarin" />
  </div>
</template>
