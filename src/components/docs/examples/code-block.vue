<script setup lang="ts">
import { ref } from 'vue'

import UiCodeBlock from '@/components/ui/UiCodeBlock.vue'

const activeCodeLang = ref('sql')

const codeSnippets: Record<string, { code: string; language: string; filename: string; highlightLines?: number[] }> = {
  sql: {
    language: 'sql',
    filename: 'queries/analytics_rollup.sql',
    highlightLines: [5, 6, 7],
    code: `-- Analisis pendapatan bulanan per departemen dengan window function
WITH monthly_metrics AS (
  SELECT
    DATE_TRUNC('month', o.created_at) AS report_month,
    d.department_name,
    SUM(o.amount_usd) AS gross_revenue,
    COUNT(DISTINCT o.customer_id) AS active_accounts,
    RANK() OVER (PARTITION BY DATE_TRUNC('month', o.created_at) ORDER BY SUM(o.amount_usd) DESC) as dept_rank
  FROM enterprise_orders o
  INNER JOIN departments d ON o.department_id = d.id
  WHERE o.status = 'COMPLETED'
    AND o.created_at >= NOW() - INTERVAL '6 MONTH'
  GROUP BY 1, 2
)
SELECT * FROM monthly_metrics WHERE dept_rank <= 3;`,
  },
  typescript: {
    language: 'typescript',
    filename: 'services/clusterManager.ts',
    highlightLines: [8, 9],
    code: `import { ref, computed } from 'vue'

export interface ClusterNode {
  id: string
  region: 'ap-southeast-3' | 'us-east-1'
  loadAvg: number
  status: 'healthy' | 'degraded' | 'offline'
}

export async function pingNodes(nodes: ClusterNode[]): Promise<boolean> {
  const healthyCount = nodes.filter((n) => n.status === 'healthy').length
  return (healthyCount / nodes.length) >= 0.8
}`,
  },
  python: {
    language: 'python',
    filename: 'pipeline/fastapi_agent.py',
    highlightLines: [6],
    code: `from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Tinkit Intelligent Inference API", version="0.4.0")

class InferencePayload(BaseModel):
    prompt: str
    temperature: float = 0.7
    max_tokens: int = 2048

@app.post("/v1/agent/complete")
async def execute_reasoning(payload: InferencePayload):
    # Streaming LLM inference with grounding checks
    return {"status": "ok", "response": f"Processed {len(payload.prompt)} chars"}`,
  },
  markdown: {
    language: 'markdown',
    filename: 'README.md',
    highlightLines: [3, 7],
    code: `# Tinkit Admin Template

Clean & colorful open-source Vue 3 + Tailwind CSS admin dashboard.

## Quick Start

\`\`\`bash
# Install dependencies with Bun
bun install

# Start Vite hot-reloading development server
bun run dev
\`\`\`

> [!NOTE]
> Semua komponen didesain 100% type-safe dengan **strict TypeScript**.`,
  },
}
</script>

<template>
  <div class="space-y-4">
    <!-- Language selector pills -->
    <div class="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-[var(--border)]">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-xs font-semibold text-base-content/70 mr-1 select-none">Pilih Contoh:</span>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeCodeLang === 'sql' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          :aria-pressed="activeCodeLang === 'sql'"
          @click="activeCodeLang = 'sql'"
        >
          SQL / Database
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeCodeLang === 'typescript' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          :aria-pressed="activeCodeLang === 'typescript'"
          @click="activeCodeLang = 'typescript'"
        >
          TypeScript
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeCodeLang === 'python' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          :aria-pressed="activeCodeLang === 'python'"
          @click="activeCodeLang = 'python'"
        >
          Python FastAPI
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 px-3 rounded-btn font-mono"
          :class="activeCodeLang === 'markdown' ? 'btn-active' : 'btn-ghost text-[var(--text-muted)]'"
          :aria-pressed="activeCodeLang === 'markdown'"
          @click="activeCodeLang = 'markdown'"
        >
          Markdown (GFM)
        </button>
      </div>

      <div class="flex items-center gap-2 text-xs text-theme-muted">
        <span class="badge badge-xs badge-success">Copy Clipboard</span>
        <span class="badge badge-xs badge-info">Line Highlight</span>
        <span class="badge badge-xs badge-outline">Line Numbers</span>
      </div>
    </div>

    <!-- CodeBlock Render -->
    <UiCodeBlock
      :key="activeCodeLang"
      :code="codeSnippets[activeCodeLang].code"
      :language="codeSnippets[activeCodeLang].language"
      :filename="codeSnippets[activeCodeLang].filename"
      :highlight-lines="codeSnippets[activeCodeLang].highlightLines"
      max-height="340px"
    />
  </div>
</template>
