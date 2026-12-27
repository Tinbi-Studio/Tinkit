<script setup lang="ts">
import { onMounted } from 'vue'
import { Mail } from 'lucide-vue-next'
import { useMailStore } from '@/stores/mail'
import MailListPane from '@/components/mail/MailListPane.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'

const store = useMailStore()

onMounted(() => {
  store.clearActive()
})
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1">
    <MailListPane />
    <div class="hidden flex-1 items-center justify-center p-8 md:flex">
      <UiEmptyState
        title="Pilih email untuk dibaca"
        description="Klik salah satu email di daftar kiri untuk membaca isi, melihat penerima, lampiran, atau melanjutkan draf."
        :icon="Mail"
        variant="primary"
        compact
      />
    </div>
  </div>
</template>
