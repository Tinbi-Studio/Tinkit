<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/stores/toast'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiJsonViewer from '@/components/ui/UiJsonViewer.vue'

const toast = useToast()

const activeJsonPreset = ref<'cluster' | 'OrderPayload' | 'themeConfig'>('cluster')

const showJsonTypes = ref(false)

const jsonPresets: Record<'cluster' | 'OrderPayload' | 'themeConfig', { title: string; data: unknown }> = {
  cluster: {
    title: 'cluster-telemetry.json',
    data: {
      service: 'tinkit-edge-gateway',
      version: '0.4.2',
      healthy: true,
      region: 'ap-southeast-1',
      uptimeSeconds: 184920,
      maintenanceNote: null,
      limits: {
        maxConnections: 10000,
        rateLimitPerMinute: 1200,
        retryPolicy: {
          maxAttempts: 3,
          backoffMs: 250,
          jitter: true,
        },
      },
      nodes: [
        { id: 'node-jkt-01', ip: '10.24.1.11', cpuLoad: 0.42, role: 'primary', active: true },
        { id: 'node-sgp-02', ip: '10.24.1.12', cpuLoad: 0.31, role: 'replica', active: true },
        { id: 'node-bdg-03', ip: '10.24.1.15', cpuLoad: 0.78, role: 'worker', active: false },
      ],
    },
  },
  OrderPayload: {
    title: 'webhook-invoice-paid.json',
    data: {
      event: 'invoice.paid',
      webhookId: 'wh_9928174810',
      timestamp: '2026-11-09T15:30:00Z',
      customer: {
        id: 'cus_tinkit_88',
        name: 'PT Nusantara Cloud Digital',
        email: 'billing@nusantaracloud.id',
        taxVerified: true,
      },
      items: [
        { sku: 'TK-ENT-YEAR', plan: 'Tinkit Enterprise Annual', qty: 1, amountIdr: 14500000 },
        { sku: 'TK-ADD-SEAT', plan: 'Extra 10 Developer Seats', qty: 2, amountIdr: 3000000 },
      ],
      payment: {
        channel: 'QRIS_INSTANT',
        paidAmountIdr: 17500000,
        feeIdr: 0,
        settled: true,
      },
    },
  },
  themeConfig: {
    title: 'theme-studio-export.json',
    data: {
      preset: 'tinkit',
      darkMode: false,
      radiusScale: 'lg',
      fontFamily: 'Inter',
      contentWidth: 'compact',
      tokens: {
        primary: '34 40 49',
        secondary: '82 101 122',
        accent: '34 40 49',
        roundedBox: '0.625rem',
        roundedBtn: '0.5rem',
      },
    },
  },
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--border)]">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-xs font-semibold text-base-content/70 mr-1">Dataset Contoh:</span>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeJsonPreset === 'cluster' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          @click="activeJsonPreset = 'cluster'"
        >
          Cluster Telemetry
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeJsonPreset === 'OrderPayload' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          @click="activeJsonPreset = 'OrderPayload'"
        >
          Webhook Invoice
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeJsonPreset === 'themeConfig' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          @click="activeJsonPreset = 'themeConfig'"
        >
          Theme Tokens
        </button>
      </div>

      <div class="flex items-center gap-3">
        <UiCheckbox
          v-model="showJsonTypes"
          label="Tampilkan Tipe Data"
          size="sm"
          variant="primary"
        />
      </div>
    </div>

    <UiJsonViewer
      :key="activeJsonPreset"
      :data="jsonPresets[activeJsonPreset].data"
      :title="jsonPresets[activeJsonPreset].title"
      :default-expand-depth="2"
      :show-data-types="showJsonTypes"
      max-height="380px"
      @copy="toast.info('Disalin ke Clipboard', 'Data JSON berhasil disalin.')"
    />
  </div>
</template>
