<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { Check, Plus, Bookmark } from 'lucide-vue-next'
import UiButton from '@/components/ui/UiButton.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import type { ColorVariant } from '@/types/theme'

const variants: ColorVariant[] = ['primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error']
const variant = ref<ColorVariant>('primary')
const sizes = ['xs', 'sm', 'md', 'lg'] as const
const bookmarked = ref(false)
const open = ref(false)
const saving = ref(false)
const saved = ref(false)
let timer: ReturnType<typeof setTimeout>

function save() {
  saved.value = false
  saving.value = true
  timer = setTimeout(() => {
    saving.value = false
    saved.value = true
  }, 1200)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="space-y-5">
    <UiSelect
      v-model="variant" label="Varian" size="sm" class="max-w-36"
      :options="variants" :page-size="0"
      :searchable="false" :clearable="false" :show-footer="false"
    />
    <div class="flex flex-wrap items-center gap-2">
      <UiButton :variant="variant" :loading="saving" :icon="saved ? Check : undefined" @click="save">
        {{ saving ? 'Menyimpan…' : saved ? 'Tersimpan' : 'Simpan' }}
      </UiButton>
      <UiButton :variant="variant" soft @click="open = true">Buka dialog</UiButton>
      <UiButton :variant="variant" outline :active="bookmarked" :icon="Bookmark" @click="bookmarked = !bookmarked">
        {{ bookmarked ? 'Hapus penanda' : 'Tandai' }}
      </UiButton>
      <UiButton :variant="variant" disabled>Nonaktif</UiButton>
    </div>
    <div class="space-y-2">
      <p class="text-sm font-semibold">Ukuran dan bentuk</p>
      <div class="flex flex-wrap items-center gap-2">
        <UiButton v-for="size in sizes" :key="size" :size="size" :variant="variant" @click="open = true">
          Buka ({{ size }})
        </UiButton>
        <UiButton :variant="variant" circle :icon="Plus" title="Tambah" @click="open = true" />
        <UiButton :variant="variant" square :icon="Plus" title="Tambah item" @click="open = true" />
      </div>
    </div>
    <UiModal v-model="open" title="Contoh dialog" max-width="sm">
      Semua ukuran tombol membuka dialog yang sama.
      <template #footer="{ close }">
        <UiButton variant="ghost" @click="close">Tutup</UiButton>
      </template>
    </UiModal>
  </div>
</template>
