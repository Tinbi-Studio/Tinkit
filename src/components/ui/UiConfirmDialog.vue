<script setup lang="ts">
import { useId } from 'vue'
import UiModal from './UiModal.vue'
import UiButton from './UiButton.vue'

export interface UiConfirmDialogProps {
  modelValue: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

withDefaults(defineProps<UiConfirmDialogProps>(), {
  confirmLabel: 'Lanjutkan', cancelLabel: 'Batal',
})
const descriptionId = useId()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

function finish(confirmed: boolean) {
  if (confirmed) emit('confirm')
  else emit('cancel')
  emit('update:modelValue', false)
}
</script>

<template>
  <UiModal :model-value="modelValue" :title="title" max-width="sm" role="alertdialog"
    :described-by="descriptionId" @update:model-value="finish(false)">
    <p :id="descriptionId" class="text-sm leading-relaxed text-theme-muted">{{ message }}</p>
    <template #footer>
      <UiButton autofocus size="sm" variant="ghost" @click="finish(false)">{{ cancelLabel }}</UiButton>
      <UiButton size="sm" :variant="danger ? 'error' : 'primary'" @click="finish(true)">{{ confirmLabel }}</UiButton>
    </template>
  </UiModal>
</template>
