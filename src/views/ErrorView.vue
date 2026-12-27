<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, RefreshCw } from 'lucide-vue-next'
import ParcelIllustration from '@/components/brand/ParcelIllustration.vue'

const route = useRoute()
const router = useRouter()

const errors = {
  '404': {
    title: 'Halaman tidak ditemukan',
    message: 'Periksa kembali alamat halaman. Tautan yang Anda buka mungkin sudah berubah atau dihapus.',
  },
  '403': {
    title: 'Akses dibatasi',
    message: 'Akun Anda belum memiliki akses ke halaman ini. Hubungi admin untuk meminta izin.',
  },
  '500': {
    title: 'Terjadi gangguan server',
    message: 'Server belum bisa memproses permintaan Anda. Tunggu sebentar, lalu coba lagi.',
  },
}
const codes = ['404', '403', '500'] as const
const activeCode = computed(() => codes.find(code => code === route.params.code) ?? '404')
const currentError = computed(() => errors[activeCode.value])

function goBack() {
  if (router.options.history.state.back) router.back()
  else router.replace('/')
}
</script>

<template>
  <div class="error-page flex flex-col">
    <nav aria-label="Pratinjau halaman kesalahan"
      class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] sm:justify-end">
      <span class="text-theme-muted">Pratinjau</span>
      <div class="flex gap-1 rounded-panel bg-surface-card p-1">
        <RouterLink v-for="code in codes" :key="code" :to="'/error/' + code" replace
          class="rounded-btn px-4 py-2 font-semibold tabular-nums transition-colors"
          :class="activeCode === code ? 'bg-primary text-primary-content' : 'text-theme-muted hover:bg-surface-bg hover:text-theme-text'"
          :aria-label="'Kesalahan ' + code" :aria-current="activeCode === code ? 'page' : undefined">
          {{ code }}
        </RouterLink>
      </div>
    </nav>
    <div class="scene m-auto grid w-full items-center justify-items-center gap-6 text-center">
      <ParcelIllustration :scene="activeCode" class="art" />
      <section class="min-w-0 max-w-[25rem]" aria-live="polite" aria-atomic="true">
        <p class="code font-bold text-primary-ink">{{ activeCode }}</p>
        <h1 class="mt-4 text-theme-text">{{ currentError.title }}</h1>
        <p class="mt-3 text-[15px] leading-relaxed text-theme-muted">{{ currentError.message }}</p>
        <div class="actions mt-7 flex flex-wrap items-center justify-center gap-2">
          <button v-if="activeCode === '500'" class="btn btn-primary shadow-none" @click="router.go(0)">
            <RefreshCw :size="16" /> Coba lagi
          </button>
          <RouterLink to="/" class="btn shadow-none" :class="activeCode === '500' ? 'btn-ghost' : 'btn-primary'">
            Ke dasbor
          </RouterLink>
          <button v-if="activeCode !== '500'" class="btn btn-ghost" @click="goBack">
            <ArrowLeft :size="16" /> Kembali
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.error-page { container-type: inline-size; min-height: calc(100dvh - 10rem); }
.scene { padding-block: 1.75rem 3.5rem; }
.art { width: min(68%, 17rem); }
.code { font: 800 clamp(3.5rem, 10cqw, 5.5rem)/1 var(--font-heading); letter-spacing: -.06em; }
.actions .btn { min-height: 2.625rem; }
@container (min-width: 44rem) {
  .scene {
    max-width: 58rem;
    grid-template-columns: 1fr 1fr;
    gap: clamp(2rem, 6cqw, 5rem);
    text-align: left;
    padding-block: 2rem 5rem;
  }
  .art { width: 100%; }
  .actions { justify-content: flex-start; }
}
</style>
