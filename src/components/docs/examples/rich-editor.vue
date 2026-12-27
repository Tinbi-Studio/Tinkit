<script setup lang="ts">
import { ref } from 'vue'
import UiRichEditor from '@/components/ui/UiRichEditor.vue'

const demoRichText = ref(
  '<h3>Catatan editor</h3><p>Editor ini mendukung format <strong>tebal</strong>, <em>miring</em>, <u>garis bawah</u>, daftar poin, dan tampilan kode HTML langsung.</p><ul><li>Komponen Date Picker interaktif</li><li>Upload File Drag & Drop serta Galeri Multi-Foto</li><li>Wizard Stepper & Timeline</li></ul>'
)
</script>

<template>
  <UiRichEditor
    v-model="demoRichText"
    label="Isi artikel"
    min-height="170px"
  />
</template>
