<script setup lang="ts">
import UiAvatar from '@/components/ui/UiAvatar.vue'
</script>

<template>
  <div class="space-y-6">
    <!-- Size Progression -->
    <div class="space-y-2">
      <div class="text-xs font-semibold text-base-content/70">
        Ukuran (xs, sm, md, lg, xl, 2xl)
      </div>
      <div class="flex flex-wrap items-end gap-3.5 pt-1">
        <UiAvatar size="xs" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80" name="Arif" status="online" />
        <UiAvatar size="sm" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" name="Sarah" status="away" />
        <UiAvatar size="md" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80" name="Budi" status="busy" bordered />
        <UiAvatar size="lg" src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80" name="Laras" status="online" />
        <UiAvatar size="xl" src="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80" name="Dimas" status="offline" />
      </div>
    </div>

    <!-- Fallback Initials & Shapes -->
    <div class="space-y-2">
      <div class="text-xs font-semibold text-base-content/70">
        Fallback Inisial Huruf & Bentuk (Circle, Rounded, Square)
      </div>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <UiAvatar name="Arif Pratama" variant="primary" shape="circle" size="md" status="online" />
        <UiAvatar name="Larasati Dewi" variant="secondary" shape="rounded" size="md" status="away" />
        <UiAvatar name="Bima Sakti" variant="accent" shape="square" size="md" status="busy" />
        <UiAvatar name="Fajar Nugroho" variant="info" shape="rounded" size="md" />
        <UiAvatar name="Eka Saputra" variant="success" shape="circle" size="md" />
        <UiAvatar name="Wulan Sari" variant="warning" shape="circle" size="md" />
        <UiAvatar name="Rian Hidayat" variant="error" shape="rounded" size="md" />
      </div>
    </div>
  </div>
</template>
