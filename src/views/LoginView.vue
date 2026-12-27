<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Check, Eye, EyeOff, Moon, Palette, Sun } from 'lucide-vue-next'
import { useThemeStore } from '@/stores/theme'
import { useToast } from '@/stores/toast'
import AppBrand from '@/components/brand/AppBrand.vue'
import ParcelIllustration from '@/components/brand/ParcelIllustration.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiButton from '@/components/ui/UiButton.vue'

const router = useRouter()
const theme = useThemeStore()
const toast = useToast()
const isRegister = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const formElement = ref<HTMLFormElement>()
const demo = { name: '', email: 'arif.budiman@tinkit.example', password: 'Password123!' }
const emailKey = 'tinkit:demo-email'

function rememberedEmail() {
  try {
    return localStorage.getItem(emailKey)
  } catch {
    return null
  }
}

const saved = rememberedEmail()
const remember = ref(Boolean(saved))
const form = ref(saved ? { name: '', email: saved, password: '' } : { ...demo })
const errors = ref({ name: '', email: '', password: '' })

const passwordChecks = computed(() => [
  { label: '8 karakter atau lebih', valid: form.value.password.length >= 8 },
  { label: 'Huruf besar dan kecil', valid: /[a-z]/.test(form.value.password) && /[A-Z]/.test(form.value.password) },
  { label: 'Angka', valid: /\d/.test(form.value.password) },
])

async function handleSubmit() {
  if (loading.value) return
  const { name, email, password } = form.value
  errors.value = {
    name: isRegister.value && !name.trim() ? 'Masukkan nama lengkap.' : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Masukkan alamat email yang valid.',
    password: password.length < 8 ? 'Gunakan minimal 8 karakter.'
      : isRegister.value && passwordChecks.value.some(check => !check.valid)
        ? 'Lengkapi persyaratan kata sandi.' : '',
  }
  if (Object.values(errors.value).some(Boolean)) {
    await nextTick()
    formElement.value?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus()
    return
  }

  if (!isRegister.value) {
    try {
      if (remember.value) localStorage.setItem(emailKey, email.trim())
      else localStorage.removeItem(emailKey)
    } catch {
      toast.info('Preferensi email tidak dapat disimpan di browser ini.')
    }
  }
  loading.value = true
  try {
    const failure = await router.push('/')
    if (!failure) toast.success(isRegister.value ? 'Pendaftaran demo selesai' : 'Selamat datang di Tinkit')
  } finally {
    loading.value = false
  }
}

function socialLogin(provider: string) {
  toast.info(`Masuk dengan ${provider}`, 'Layanan ini belum terhubung. Gunakan akun contoh untuk masuk.')
}

function toggleMode() {
  isRegister.value = !isRegister.value
  form.value = isRegister.value ? { name: '', email: '', password: '' } : { ...demo }
  showPassword.value = false
  errors.value = { name: '', email: '', password: '' }
}

function restoreDemo() {
  form.value = { ...demo }
  showPassword.value = false
  errors.value = { name: '', email: '', password: '' }
  toast.info('Akun contoh siap digunakan', 'Demo ini tidak mengirim email pemulihan. Pilih Masuk untuk membuka dasbor.')
}
</script>

<template>
  <main class="auth grid min-h-dvh text-theme-text lg:grid-cols-2">
    <aside class="cover hidden items-center justify-center lg:flex" aria-hidden="true">
      <ParcelIllustration scene="login" class="w-[85%] max-w-[38rem]" />
    </aside>

    <div class="flex min-w-0 flex-col px-5 py-5 sm:px-10 sm:py-7">
      <header class="flex items-center justify-between gap-3 lg:justify-end">
        <RouterLink to="/" class="brand inline-flex" aria-label="Dasbor Tinkit">
          <AppBrand />
        </RouterLink>
        <div class="flex items-center gap-2">
          <button type="button" class="btn btn-ghost px-2 text-[13px]" aria-label="Theme Studio" @click="theme.customizerOpen = true">
            <Palette class="min-[360px]:hidden" :size="18" />
            <span class="hidden min-[360px]:inline">Theme Studio</span>
          </button>
          <button type="button" class="btn btn-ghost btn-square"
            :aria-label="theme.isDark ? 'Mode terang' : 'Mode gelap'" @click="theme.toggleDarkLight()">
            <Sun v-if="theme.isDark" :size="18" />
            <Moon v-else :size="18" />
          </button>
        </div>
      </header>

      <div class="mx-auto my-auto w-full max-w-[25rem] pb-8 pt-9 sm:pb-16">
        <h1 class="auth-title">{{ isRegister ? 'Buat akun' : 'Selamat datang kembali' }}</h1>
        <p class="mt-2 text-sm leading-relaxed text-theme-muted">
          {{ isRegister ? 'Gunakan data contoh untuk simulasi pendaftaran.' : 'Jelajahi dasbor Tinkit dengan akun contoh.' }}
        </p>

        <form ref="formElement" class="mt-7 space-y-4" novalidate @submit.prevent="handleSubmit">
          <UiInput v-if="isRegister" v-model="form.name" label="Nama lengkap" autocomplete="name"
            placeholder="Nama Anda" :error="errors.name" @input="errors.name = ''" />
          <UiInput v-model="form.email" type="email" label="Email" autocomplete="username"
            placeholder="nama@contoh.com" :error="errors.email" @input="errors.email = ''" />
          <div>
            <UiInput v-model="form.password" label="Kata sandi" :type="showPassword ? 'text' : 'password'"
              :autocomplete="isRegister ? 'new-password' : 'current-password'"
              placeholder="Masukkan kata sandi" :error="errors.password" @input="errors.password = ''"
              :aria-describedby="isRegister ? 'requirements' : undefined">
              <template #icon-right>
                <button type="button" class="-mr-2 grid size-9 place-items-center rounded-field text-theme-muted hover:text-theme-text"
                  :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                  @click="showPassword = !showPassword">
                  <EyeOff v-if="showPassword" :size="17" />
                  <Eye v-else :size="17" />
                </button>
              </template>
            </UiInput>
            <ul v-if="isRegister" id="requirements" class="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-theme-muted">
              <li v-for="check in passwordChecks" :key="check.label" class="flex items-center gap-1">
                <Check v-if="check.valid" class="text-success" :size="14" aria-hidden="true" />
                <span v-else class="mx-1 size-1.5 rounded-full bg-current" aria-hidden="true" />
                <span class="sr-only">{{ check.valid ? 'Terpenuhi' : 'Diperlukan' }}</span>
                {{ check.label }}
              </li>
            </ul>
          </div>
          <div v-if="!isRegister" class="flex flex-wrap items-center justify-between gap-2">
            <UiCheckbox v-model="remember" size="sm" label="Ingat email" />
            <button type="button" class="link text-[13px]" @click="restoreDemo">Lupa kata sandi?</button>
          </div>
          <UiButton type="submit" variant="primary" size="lg" class="shadow-none" block :loading="loading">
            {{ isRegister ? 'Buat akun' : 'Masuk' }}
          </UiButton>
        </form>

        <div class="my-5 flex items-center gap-3 text-xs text-theme-muted">
          <span class="h-px flex-1 bg-[var(--border)]" />
          atau lanjutkan dengan
          <span class="h-px flex-1 bg-[var(--border)]" />
        </div>
        <!-- Social Auth -->
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            class="provider"
            @click="socialLogin('Google')"
          >
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.29V6.62H1.29A11.95 11.95 0 0 0 0 12c0 1.94.47 3.77 1.29 5.38l3.98-3.09Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
            </svg>
            Google
          </button>
          <button
            type="button"
            class="provider"
            @click="socialLogin('GitHub')"
          >
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            GitHub
          </button>
        </div>
        <p class="mt-6 text-center text-sm text-theme-muted">
          {{ isRegister ? 'Sudah punya akun?' : 'Belum punya akun?' }}
          <button type="button" class="link ml-1" @click="toggleMode">
            {{ isRegister ? 'Masuk' : 'Daftar sekarang' }}
          </button>
        </p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.auth { background: var(--surface-card); }
.cover { background: color-mix(in srgb, var(--bg) 88%, rgb(var(--p))); }
.auth .auth-title { font-size: clamp(1.6rem, 2.4vw, 2rem); letter-spacing: -.035em; }
.auth :deep(input.input) { min-height: 2.875rem; }
.auth :deep(input.input)::placeholder { color: var(--text-muted); }
.link { color: rgb(var(--p-ink)); font-weight: 600; }
.link:hover { text-decoration: underline; }
.provider {
  @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-btn text-sm font-semibold transition-colors;
  background: color-mix(in srgb, var(--surface-card) 94%, var(--text));
}
.provider:hover { background: color-mix(in srgb, var(--surface-card) 90%, var(--text)); }
@media (min-width: 1024px) {
  .brand { position: absolute; left: 2.5rem; }
}
</style>
