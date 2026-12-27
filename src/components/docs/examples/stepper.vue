<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/stores/toast'
import UiStepper, { type StepItem } from '@/components/ui/UiStepper.vue'

const toast = useToast()

const demoStepIndex = ref(1)

const demoSteps: StepItem[] = [
  { id: 1, title: 'Konfigurasi Awal', subtitle: 'Pilih nama & region' },
  { id: 2, title: 'Integrasi Database', subtitle: 'Koneksi PostgreSQL' },
  { id: 3, title: 'Verifikasi & Deploy', subtitle: 'Siap diluncurkan' },
]
</script>

<template>
  <UiStepper
    v-model="demoStepIndex"
    :steps="demoSteps"
    show-controls
    @finish="toast.success('Wizard Selesai!', 'Seluruh tahapan konfigurasi telah berhasil disimpan.')"
  >
    <template #default="{ currentStep, step }">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
        <div>
          <span class="badge badge-primary badge-sm mb-2">Tahap {{ currentStep + 1 }}</span>
          <h4 class="text-base font-extrabold text-base-content">{{ step?.title }}</h4>
          <p class="text-xs text-base-content/65 mt-1">
            Ini adalah area konten dinamis untuk langkah <strong>{{ step?.title }}</strong> ({{ step?.subtitle }}).
            Klik indikator langkah di atas atau tombol di bawah untuk berpindah tahap.
          </p>
        </div>
        <RouterLink to="/project-wizard" class="btn btn-soft btn-primary btn-sm shrink-0">
          Buka Halaman Demo Wizard Penuh
        </RouterLink>
      </div>
    </template>
  </UiStepper>
</template>
