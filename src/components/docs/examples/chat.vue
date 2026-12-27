<script setup lang="ts">
import { ref } from 'vue'
import UiAvatar from '@/components/ui/UiAvatar.vue'
import UiChatMessage, { type MessageRole, type MessageStatus, type MessageAuthor } from '@/components/ui/UiChatMessage.vue'
import UiMessageScroll from '@/components/ui/UiMessageScroll.vue'
import { Send } from 'lucide-vue-next'

interface DemoChatMessageItem {
  id: number
  role: MessageRole
  author?: MessageAuthor
  timestamp?: string
  status?: MessageStatus
  content: string
}

const chatInputText = ref('')

const messageScrollRef = ref<InstanceType<typeof UiMessageScroll> | null>(null)

const demoChatMessages = ref<DemoChatMessageItem[]>([
  {
    id: 1,
    role: 'system',
    content: 'Hari ini',
  },
  {
    id: 2,
    role: 'assistant',
    author: {
      name: 'Sarah Jenkins',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      status: 'online',
    },
    timestamp: '14:20',
    content: 'Pratinjau berkas sudah bisa aku coba?',
  },
  {
    id: 3,
    role: 'user',
    author: {
      name: 'Arif Budiman (Anda)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    timestamp: '14:22',
    status: 'read',
    content: 'Sudah, Sarah. Coba buka berkas gambar, lalu putar dan perbesar gambarnya.',
  },
  {
    id: 4,
    role: 'assistant',
    author: {
      name: 'Sarah Jenkins',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      status: 'online',
    },
    timestamp: '14:23',
    content: 'Bisa. Aku cek lagi di ponsel, ya.',
  },
])

function sendDemoChatMessage() {
  const text = chatInputText.value.trim()
  if (!text) return

  demoChatMessages.value.push({
    id: Date.now(),
    role: 'user',
    author: {
      name: 'Arif Budiman (Anda)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'sent',
    content: text,
  })

  chatInputText.value = ''

  // Simulate auto-reply from peer/assistant
  setTimeout(() => {
    demoChatMessages.value.push({
      id: Date.now() + 1,
      role: 'assistant',
      author: {
        name: 'Sarah Jenkins',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
        status: 'online',
      },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: 'Pesanmu sudah masuk. Ini balasan otomatis untuk contoh percakapan.',
    })
  }, 900)
}
</script>

<template>
  <div class="mx-auto flex h-[min(560px,80dvh)] min-h-[380px] max-w-2xl flex-col">
    <!-- Chat Feed Header -->
    <div class="flex shrink-0 items-center justify-between rounded-panel bg-surface-bg px-4 py-3">
      <div class="flex items-center gap-2.5">
        <UiAvatar
          src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
          name="Sarah Jenkins"
          flat
          status="online"
          size="sm"
        />
        <div>
          <h4 class="font-semibold text-theme-text">Sarah Jenkins</h4>
          <p class="text-xs text-theme-muted">Sedang aktif</p>
        </div>
      </div>

    </div>

    <!-- Message Scrolling Area -->
    <div class="relative min-h-0 flex-1">
      <UiMessageScroll ref="messageScrollRef">
        <UiChatMessage
          v-for="msg in demoChatMessages"
          :key="msg.id"
          :role="msg.role"
          :author="msg.author"
          :timestamp="msg.timestamp"
          :status="msg.status"
          :content="msg.content"
        />
      </UiMessageScroll>
    </div>

    <!-- Interactive Input Form -->
    <form
      class="chat-composer mt-2 shrink-0"
      @submit.prevent="sendDemoChatMessage"
    >
      <input
        v-model="chatInputText"
        type="text"
        placeholder="Tulis pesan…"
        aria-label="Tulis pesan"
      />
      <button
        type="submit"
        class="btn btn-sm btn-primary min-h-9 shrink-0 gap-1.5 border-0 px-3 shadow-none"
        aria-label="Kirim pesan"
        :disabled="!chatInputText.trim()"
      >
        <Send class="h-3.5 w-3.5" />
        <span class="hidden sm:inline text-xs">Kirim</span>
      </button>
    </form>
  </div>
</template>
