<script setup lang="ts">
import { computed } from 'vue'
import UiAvatar, { type AvatarSize, type AvatarStatus } from '@/components/ui/UiAvatar.vue'
import { Check, CheckCheck } from 'lucide-vue-next'

export type MessageRole = 'user' | 'assistant' | 'system'
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read'

export interface MessageAuthor {
  name: string
  avatar?: string
  status?: AvatarStatus
  initials?: string
}

export interface UiChatMessageProps {
  role?: MessageRole
  content?: string
  author?: MessageAuthor
  timestamp?: string
  status?: MessageStatus
  avatarSize?: AvatarSize
  align?: 'auto' | 'left' | 'right'
}

const props = withDefaults(defineProps<UiChatMessageProps>(), {
  role: 'user',
  content: '',
  author: undefined,
  timestamp: undefined,
  status: undefined,
  avatarSize: 'sm',
  align: 'auto',
})

const isRightAligned = computed(() => {
  if (props.align === 'right') return true
  if (props.align === 'left') return false
  return props.role === 'user'
})

const statusLabels = {
  sending: 'Mengirim…', sent: 'Terkirim', delivered: 'Tersampaikan', read: 'Dibaca',
}
</script>

<template>
  <div v-if="role === 'system'" class="mx-auto max-w-md px-2 py-1 text-center text-xs leading-5 text-theme-muted [overflow-wrap:anywhere]">
    <slot>{{ content }}</slot>
  </div>

  <div v-else class="flex min-w-0 items-start gap-2.5" :class="{ 'flex-row-reverse': isRightAligned }">
    <div v-if="author || $slots.avatar" class="shrink-0">
      <slot name="avatar">
        <UiAvatar
          v-if="author"
          flat
          :src="author.avatar"
          :name="author.name"
          :status="author.status"
          :size="avatarSize"
          :variant="isRightAligned ? 'primary' : 'neutral'"
        />
      </slot>
    </div>

    <div
      class="flex min-w-0 max-w-[min(85%,38rem)] flex-col gap-1.5 [overflow-wrap:anywhere]"
      :class="isRightAligned ? 'items-end' : 'items-start'"
    >
      <div v-if="author?.name || timestamp || (status && !$slots.footer)"
        class="flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 px-0.5 text-xs leading-5 text-theme-muted"
        :class="{ 'justify-end': isRightAligned, 'order-last': !author?.name }">
        <span v-if="author?.name" class="text-[13px] font-semibold text-theme-text">{{ author.name }}</span>
        <span v-if="timestamp" class="tabular-nums">{{ timestamp }}</span>
        <span v-if="status && !$slots.footer" class="inline-flex items-center" :title="statusLabels[status]">
          <span :class="{ 'sr-only': status !== 'sending' }">{{ statusLabels[status] }}</span>
          <Check v-if="status === 'sent'" :size="15" aria-hidden="true" />
          <CheckCheck v-else-if="status !== 'sending'" :size="15" aria-hidden="true"
            :class="{ 'text-primary-ink': status === 'read' }" />
        </span>
      </div>

      <div class="bubble max-w-full whitespace-pre-wrap rounded-panel px-3.5 py-2.5 text-sm leading-[1.55] text-theme-text"
        :class="isRightAligned ? 'outgoing rounded-tr-xs' : 'rounded-tl-xs'">
        <slot>{{ content }}</slot>
      </div>

      <div v-if="$slots.footer" class="px-1 text-xs text-theme-muted"><slot name="footer" /></div>
    </div>
  </div>
</template>

<style scoped>
.bubble { background: color-mix(in srgb, var(--surface-card) 93%, var(--text)); }
.outgoing { background: color-mix(in srgb, var(--surface-card) 85%, rgb(var(--p))); }
html.dark .outgoing { background: color-mix(in srgb, var(--surface-card) 72%, rgb(var(--p))); }
</style>
