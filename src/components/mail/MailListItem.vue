<script setup lang="ts">
import { computed } from 'vue'
import { Paperclip, Star } from 'lucide-vue-next'
import type { MailMessage } from '@/types/mail'
import { formatMailDate } from '@/utils/date'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiBadge from '@/components/ui/UiBadge.vue'

const props = defineProps<{
  message: MailMessage
  active: boolean
  selected: boolean
}>()

const emit = defineEmits<{
  open: [id: string]
  select: [id: string]
  star: [id: string]
}>()

const primaryLine = computed(() => {
  if (props.message.folder === 'drafts') {
    if (props.message.to.length > 0) {
      return `Kepada: ${props.message.to.map((item) => item.name || item.email).join(', ')}`
    }
    return 'Belum ada penerima'
  }
  if (props.message.folder === 'sent') {
    if (props.message.to.length > 0) {
      return `Kepada: ${props.message.to.map((item) => item.name || item.email).join(', ')}`
    }
    return 'Terkirim'
  }
  return props.message.from.name
})
</script>

<template>
  <div
    class="group relative flex items-start gap-2.5 border-b border-[var(--border)] px-3 py-3 transition-colors"
    :class="[
      active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-raised)]',
      !message.read && !active ? 'bg-primary/[0.03]' : '',
    ]"
  >
    <div class="pt-0.5">
      <UiCheckbox
        :model-value="selected"
        size="sm"
        :aria-label="`Pilih email ${message.subject}`"
        @update:model-value="emit('select', message.id)"
      />
    </div>

    <button
      type="button"
      class="min-w-0 flex-1 pr-7 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-btn"
      @click="emit('open', message.id)"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="flex min-w-0 items-center gap-1.5">
          <span
            v-if="!message.read"
            class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
            aria-label="Belum dibaca"
          />
          <span
            v-if="message.folder === 'drafts'"
            class="shrink-0 text-[11px] font-bold text-warning"
          >
            Draf
          </span>
          <span
            class="truncate text-xs"
            :class="message.read ? 'font-medium text-[var(--text-muted)]' : 'font-bold text-[var(--text)]'"
          >
            {{ primaryLine }}
          </span>
        </span>
        <span class="shrink-0 text-[11px] text-[var(--text-faint)]">
          {{ formatMailDate(message.date) }}
        </span>
      </div>

      <p
        class="mt-0.5 truncate text-xs"
        :class="message.read ? 'text-[var(--text-muted)]' : 'font-semibold text-[var(--text)]'"
      >
        {{ message.subject }}
      </p>
      <p class="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--text-faint)]">
        {{ message.preview || 'Belum ada isi pesan.' }}
      </p>

      <div
        v-if="message.labels.length || message.attachments.length || message.cc.length"
        class="mt-1.5 flex flex-wrap items-center gap-1.5"
      >
        <UiBadge v-for="label in message.labels" :key="label" variant="primary" size="sm" soft>
          {{ label }}
        </UiBadge>
        <span
          v-if="message.cc.length"
          class="inline-flex items-center rounded-badge bg-[var(--surface-raised)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
        >
          Cc {{ message.cc.length }}
        </span>
        <span
          v-if="message.attachments.length"
          class="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)]"
        >
          <Paperclip class="h-3 w-3" aria-hidden="true" />
          {{ message.attachments.length }}
        </span>
      </div>
    </button>

    <button
      type="button"
      class="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full transition-opacity focus-visible:opacity-100"
      :class="
        message.starred
          ? 'text-warning opacity-100 hover:bg-warning/10'
          : 'text-[var(--text-faint)] opacity-100 hover:bg-[var(--surface-raised)] hover:text-[var(--text)] sm:opacity-0 sm:group-hover:opacity-100'
      "
      :aria-label="message.starred ? `Hapus bintang untuk ${message.subject}` : `Tandai berbintang ${message.subject}`"
      :aria-pressed="message.starred"
      :title="message.starred ? 'Hapus bintang' : 'Tandai berbintang'"
      @click.stop="emit('star', message.id)"
    >
      <Star class="h-3.5 w-3.5" :fill="message.starred ? 'currentColor' : 'none'" aria-hidden="true" />
    </button>
  </div>
</template>
