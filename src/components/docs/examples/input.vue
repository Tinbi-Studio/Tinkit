<script setup lang="ts">
import { ref } from 'vue'
import { Search, Mail } from 'lucide-vue-next'
import UiInput from '@/components/ui/UiInput.vue'
import UiTextarea from '@/components/ui/UiTextarea.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiInputCurrency from '@/components/ui/UiInputCurrency.vue'
import UiInputPercent from '@/components/ui/UiInputPercent.vue'

const sampleName = ref('Tinkit Open Source')
const sampleEmail = ref('hello@tinkit.example')

const sampleNotes = ref('Periksa data dan lengkapi catatan sebelum menyimpan.')
const sampleAutoGrow = ref('')

const togglePrimary = ref(true)
const toggleSecondary = ref(true)

const toggleAccent = ref(false)
const checkPrimary = ref(true)

const checkSecondary = ref(true)
const checkSuccess = ref(true)

const checkWarning = ref(false)
const checkError = ref(false)

const selectedFramework = ref('vue')

const frameworkOptions = [
  { label: 'Vue 3 (Composition API)', value: 'vue', description: 'Reaktif, performa tinggi, dan ekosistem matang', variant: 'primary' as const },
  { label: 'React 19', value: 'react', description: 'Library populer dengan Server Components', variant: 'info' as const },
  { label: 'Svelte 5 (Runes)', value: 'svelte', description: 'Kompilator tanpa virtual DOM', variant: 'warning' as const },
  { label: 'Angular 18', value: 'angular', description: 'Framework enterprise berfitur lengkap', variant: 'error' as const },
  { label: 'Solid.js', value: 'solid', description: 'Reaktivitas murni dengan performa mendekati C', variant: 'secondary' as const },
  { label: 'Qwik', value: 'qwik', description: 'Resumability instan tanpa hidrasi', variant: 'accent' as const },
  { label: 'Astro 4', value: 'astro', description: 'Multi-framework static generator', variant: 'primary' as const },
  { label: 'Nuxt 3', value: 'nuxt', description: 'Full-stack SSR framework untuk Vue', variant: 'success' as const },
  { label: 'Next.js 15', value: 'next', description: 'Full-stack React framework', variant: 'neutral' as const },
  { label: 'Remix / React Router 7', value: 'remix', description: 'Standar web dan nested routing', variant: 'info' as const },
  { label: 'Ember.js', value: 'ember', description: 'Konvensi stabil jangka panjang', variant: 'warning' as const },
  { label: 'Preact', value: 'preact', description: 'Alternatif ringan 3KB untuk React', variant: 'secondary' as const },
]

const demoCurrencyValue = ref<number | null>(47500000)

const demoSelectedCurrency = ref('IDR')

const demoPercentValue = ref<number | null>(18.5)
</script>

<template>
  <div class="space-y-4">
    <UiInput
      v-model="sampleName"
      label="Nama proyek"
      placeholder="Masukkan nama proyek..."
      hint="Contoh teks yang terhubung ke v-model."
    >
    </UiInput>

    <UiInput
      v-model="sampleEmail"
      label="Email pengelola"
      type="email"
      placeholder="nama@domain.com"
    >
      <template #icon-left>
        <Mail class="h-4 w-4" />
      </template>
    </UiInput>

    <UiInput
      model-value="input_tidak_valid"
      label="Contoh validasi token"
      error="Format token tidak sesuai standar keamanan."
    >
      <template #icon-left>
        <Search class="h-4 w-4" />
      </template>
    </UiInput>

    <!-- Theme-Aligned Textarea -->
    <div class="pt-2 border-t border-base-300/70 space-y-3">
      <span class="text-xs font-bold text-theme-muted block">
        Teks panjang (UiTextarea)
      </span>
      <UiTextarea
        v-model="sampleNotes"
        label="Catatan rilis"
        placeholder="Tulis ringkasan perubahan rilis..."
        hint="Tulis maksimal 280 karakter."
        :rows="3"
        :maxlength="280"
        show-count
      />
      <UiTextarea
        v-model="sampleAutoGrow"
        label="Tinggi otomatis"
        placeholder="Ketik hingga lima baris…"
        :rows="1"
        :max-rows="5"
        auto-grow
        :maxlength="2000"
        show-count
      />
      <UiTextarea
        model-value="Kunjungi situs berikut."
        label="Contoh validasi pesan"
        error="Tulis pesan minimal 30 karakter."
      />
    </div>

    <!-- Modern Select Option in Form -->
    <UiSelect
      v-model="selectedFramework"
      :options="frameworkOptions"
      label="Framework proyek"
      placeholder="Pilih framework default proyek..."
      :page-size="5"
      hint="Ketik untuk mencari atau buka halaman berikutnya."
    />

    <!-- Checkboxes (Baru!) -->
    <div class="pt-2 border-t border-base-300/70 space-y-3">
      <span class="text-xs font-bold text-theme-muted block">
        Kotak centang (UiCheckbox)
      </span>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <UiCheckbox
          v-model="checkPrimary"
          variant="primary"
          label="Primary Checkbox"
          description="Terikat langsung dengan tema aktif"
        />
        <UiCheckbox
          v-model="checkSecondary"
          variant="secondary"
          label="Secondary Checkbox"
          description="Menggunakan warna sekunder tema"
        />
        <UiCheckbox
          v-model="checkSuccess"
          variant="success"
          label="Success Checkbox"
          description="Status valid atau selesai"
        />
        <UiCheckbox
          v-model="checkWarning"
          variant="warning"
          label="Warning Checkbox"
          description="Perlu ditinjau"
        />
        <UiCheckbox
          v-model="checkError"
          variant="error"
          label="Error Checkbox"
          description="Pilihan kritis atau perhatian"
        />
        <UiCheckbox
          :model-value="true"
          disabled
          label="Disabled Checkbox"
          description="State non-aktif terlindungi"
        />
      </div>

      <!-- Checkbox Sizes -->
      <div class="flex flex-wrap items-center gap-4 pt-1 text-xs text-base-content/70">
        <span class="font-semibold text-theme-muted">Ukuran:</span>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" class="checkbox checkbox-xs checkbox-primary" checked />
          <span>XS</span>
        </label>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" class="checkbox checkbox-sm checkbox-primary" checked />
          <span>SM (Default Table)</span>
        </label>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" class="checkbox checkbox-md checkbox-primary" checked />
          <span>MD</span>
        </label>
        <label class="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" class="checkbox checkbox-lg checkbox-primary" checked />
          <span>LG</span>
        </label>
      </div>
    </div>

    <!-- NEW: Currency & Percent Inputs -->
    <div class="pt-3 border-t border-base-300/70 space-y-3">
      <span class="text-xs font-bold text-primary block">
        Nilai mata uang dan persentase
      </span>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Currency with selector -->
        <UiInputCurrency
          v-model="demoCurrencyValue"
          v-model:currency="demoSelectedCurrency"
          label="Nilai dan mata uang"
          hint="Dapat memilih valuta (IDR, USD, EUR, SGD, JPY, GBP) dengan pemisah desimal otomatis"
        />

        <!-- Percentage input with slider -->
        <UiInputPercent
          v-model="demoPercentValue"
          label="Persentase"
          hint="Geser untuk mengubah persentase."
          show-slider
          :min="0"
          :max="100"
        />
      </div>

      <!-- Preview Values State -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs font-mono">
        <div class="rounded-box border border-base-300 bg-base-200/50 p-2.5 flex items-center justify-between">
          <span class="text-base-content/70 font-sans">Nilai</span>
          <span class="badge badge-primary font-bold">{{ demoCurrencyValue ?? 'null' }} ({{ demoSelectedCurrency }})</span>
        </div>
        <div class="rounded-box border border-base-300 bg-base-200/50 p-2.5 flex items-center justify-between">
          <span class="text-base-content/70 font-sans">Persentase</span>
          <span class="badge badge-secondary font-bold">{{ demoPercentValue ?? 'null' }}%</span>
        </div>
      </div>
    </div>

    <!-- Toggles -->
    <div class="pt-2 border-t border-base-300/70 flex flex-wrap items-center gap-6">
      <label class="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold">
        <input v-model="togglePrimary" type="checkbox" class="toggle" />
        <span>Primary Toggle</span>
      </label>
      <label class="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold">
        <input v-model="toggleSecondary" type="checkbox" class="toggle toggle-secondary" />
        <span>Secondary Toggle</span>
      </label>
      <label class="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold">
        <input v-model="toggleAccent" type="checkbox" class="toggle toggle-accent" />
        <span>Accent Toggle</span>
      </label>
    </div>
  </div>
</template>
