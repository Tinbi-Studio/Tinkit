<script setup lang="ts">
import { ref } from 'vue'
import UiSelect from '@/components/ui/UiSelect.vue'

const selectedFramework = ref('vue')

const frameworkOptions = [
  { label: 'Vue 3 (Composition API)', value: 'vue', description: 'Reaktif, performa tinggi, dan ekosistem matang', variant: 'primary' as const },
  { label: 'React 19', value: 'react', description: 'Library populer dengan Server Components', variant: 'info' as const },
  { label: 'Svelte 5 (Runes)', value: 'svelte', description: 'Kompilator tanpa virtual DOM', variant: 'warning' as const },
  { label: 'Angular 18', value: 'angular', description: 'Framework enterprise berfitur lengkap', variant: 'error' as const },
  { label: 'Solid.js', value: 'solid', description: 'Antarmuka berbasis sinyal', variant: 'secondary' as const },
  { label: 'Qwik', value: 'qwik', description: 'Resumability instan tanpa hidrasi', variant: 'accent' as const },
  { label: 'Astro 4', value: 'astro', description: 'Multi-framework static generator', variant: 'primary' as const },
  { label: 'Nuxt 3', value: 'nuxt', description: 'Full-stack SSR framework untuk Vue', variant: 'success' as const },
  { label: 'Next.js 15', value: 'next', description: 'Full-stack React framework', variant: 'neutral' as const },
  { label: 'Remix / React Router 7', value: 'remix', description: 'Standar web dan nested routing', variant: 'info' as const },
  { label: 'Ember.js', value: 'ember', description: 'Konvensi stabil jangka panjang', variant: 'warning' as const },
  { label: 'Preact', value: 'preact', description: 'Alternatif ringan 3KB untuk React', variant: 'secondary' as const },
]

const selectedRoles = ref(['frontend', 'uiux'])

const roleOptions = [
  { label: 'Frontend Developer', value: 'frontend', description: 'Vue, React, CSS Architecture' },
  { label: 'Backend Engineer', value: 'backend', description: 'Go, Node.js, PostgreSQL' },
  { label: 'UI/UX Designer', value: 'uiux', description: 'Figma, Design Tokens, User Journey' },
  { label: 'DevOps / SRE', value: 'devops', description: 'Docker, Kubernetes, CI/CD Pipelines' },
  { label: 'QA Automation', value: 'qa', description: 'Playwright, Cypress, E2E Testing' },
  { label: 'Product Manager', value: 'pm', description: 'Roadmap, User Stories, Scrum' },
  { label: 'Data Scientist', value: 'data', description: 'Python, Pandas, ML Pipelines' },
  { label: 'Mobile Engineer', value: 'mobile', description: 'Flutter, React Native, Swift' },
]
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Single Select with Pagination & Search -->
    <div class="space-y-4">
      <UiSelect
        v-model="selectedFramework"
        :options="frameworkOptions"
        label="Pilih satu framework"
        placeholder="Ketik untuk mencari framework..."
        :page-size="5"
        hint="Gunakan panah atas dan bawah untuk memilih, lalu tekan Enter."
      />

      <div class="rounded-box border border-base-300 bg-base-200/50 p-3.5 flex items-center justify-between text-xs">
        <span class="text-base-content/70 font-medium">Pilihan</span>
        <span class="badge badge-primary font-bold">{{ selectedFramework }}</span>
      </div>
    </div>

    <!-- Multi Select with Pagination & Search -->
    <div class="space-y-4">
      <UiSelect
        v-model="selectedRoles"
        :options="roleOptions"
        label="Pilih peran tim"
        placeholder="Pilih satu atau beberapa peran..."
        multiple
        :page-size="4"
        hint="Hapus peran satu per satu atau kosongkan semua pilihan."
      />

      <div class="rounded-box border border-base-300 bg-base-200/50 p-3.5 flex items-center justify-between text-xs">
        <span class="text-base-content/70 font-medium">Peran Terpilih ({{ selectedRoles.length }}):</span>
        <div class="flex flex-wrap gap-1 justify-end max-w-xs">
          <span v-for="r in selectedRoles" :key="r" class="badge badge-secondary badge-xs font-semibold">
            {{ r }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
