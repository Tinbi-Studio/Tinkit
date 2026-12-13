<script setup lang="ts">
import { computed } from 'vue'
import { GITHUB_REPOSITORY_URL } from '@/config/github'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import ThemeCustomizerDrawer from '@/components/layout/ThemeCustomizerDrawer.vue'
import UiToastContainer from '@/components/ui/UiToastContainer.vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

const containerWidthClass = computed(() => {
  switch (themeStore.contentWidth) {
    case 'full':
      return 'w-full max-w-none px-4 sm:px-8'
    case 'wide':
      return 'max-w-[1720px] w-full mx-auto px-4 sm:px-8'
    case 'compact':
    default:
      return 'max-w-[1440px] w-full mx-auto px-4 sm:px-6'
  }
})
</script>

<template>
  <div class="relative flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
    <a href="#main" class="sr-only z-50 bg-base-100 focus:not-sr-only focus:fixed focus:p-3">Lewati navigasi</a>
    <AppSidebar />

    <!-- Main Layout Page Wrapper -->
    <div class="relative z-10 flex flex-1 flex-col min-w-0">
      <AppNavbar :width-class="containerWidthClass" />

      <main
        id="main" tabindex="-1" class="flex-1 pt-5 pb-6 outline-none"
        :class="containerWidthClass"
      >
        <slot />
      </main>

      <!-- Content Footer -->
      <footer
        class="py-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)] transition-all duration-200"
        :class="containerWidthClass"
      >
        <div class="flex items-center justify-between">
          <span>© {{ new Date().getFullYear() }} Tinkit</span>
          <a :href="GITHUB_REPOSITORY_URL" target="_blank" rel="noopener noreferrer" class="hover:underline">GitHub</a>
        </div>
      </footer>
    </div>

    <!-- Slide-over Live Theme Studio -->
    <ThemeCustomizerDrawer />

    <!-- Global Floating Toast Container -->
    <UiToastContainer />
  </div>
</template>
