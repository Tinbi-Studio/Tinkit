<script setup lang="ts">
defineProps<{ scene: 'login' | '404' | '403' | '500' }>()
</script>

<template>
  <svg viewBox="0 0 560 480" fill="none" aria-hidden="true" focusable="false" class="parcel">
    <!-- Delivery route -->
    <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
      <path opacity=".55" stroke-dasharray="6 10"
        d="M122 126C48 134 6 191 60 228S114 321 56 352C-11 388 73 440 171 417L446 320C553 274 553 185 479 151C443 135 445 80 508 83" />
      <circle cx="511" cy="83" r="7" stroke-width="5" />
      <ellipse cx="122" cy="126" rx="29" ry="10" opacity=".4" />
    </g>
    <path d="M122 127C111 114 90 95 90 74a32 32 0 0 1 64 0c0 21-21 40-32 53Z" fill="currentColor" />
    <circle cx="122" cy="74" r="12" fill="var(--paper)" />

    <!-- Packing slip -->
    <g transform="rotate(12 375 120)">
      <path d="M300 39l12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8v188H300Z" fill="var(--paper)" />
      <g stroke-linecap="round" stroke-width="8" stroke="var(--ink)">
        <path d="M324 68h53" />
        <path opacity=".22" d="M324 95h55m27 0h15m-97 20h37m45 0h15m-97 20h49m33 0h15" />
        <path opacity=".48" d="M383 160h38" />
      </g>
    </g>

    <!-- Carton and its folded tape -->
    <path d="m48 366 185-78 212 80-172 86-57 1Z" fill="var(--ink)" opacity=".13" />
    <path d="m96 201 178-87 178 87-178 88Z" fill="var(--top)" />
    <path d="M96 201l178 86v167L96 368Z" fill="currentColor" />
    <path d="m274 287 178-86v167l-178 86Z" fill="var(--side)" />
    <path d="m185 157 178 87m-178 0 178-87" stroke="var(--ink)" opacity=".22" stroke-width="2" />
    <path d="m161 169 48-23 178 86-48 24Z" fill="var(--paper)" opacity=".85" />
    <path d="m339 256 48-24v53l-8-2-8 10-8-2-8 10-8-2-8 10Z" fill="var(--paper)" opacity=".7" />
    <g transform="matrix(1 .483 0 1 119 251)">
      <rect width="110" height="78" rx="5" fill="var(--paper)" />
      <g fill="var(--ink)">
        <rect x="12" y="13" width="39" height="6" rx="2" />
        <rect x="12" y="26" width="64" height="5" rx="2" opacity=".3" />
        <path d="M12 44h3v21h-3zm6 0h2v21h-2zm5 0h6v21h-6zm10 0h2v21h-2zm5 0h4v21h-4zm7 0h2v21h-2zm6 0h6v21h-6zm9 0h4v21h-4zm7 0h2v21h-2zm6 0h3v21h-3zm6 0h6v21h-6zm10 0h2v21h-2zm5 0h4v21h-4z" />
      </g>
    </g>
    <path d="M120 340v18m-6-15 6-5 6 11m9-2v18m-6-15 6-5 6 11m-28 6 29 14" stroke="var(--paper)" opacity=".8" stroke-width="3" />
    <g v-if="scene === 'login'" transform="translate(419 353)">
      <circle r="69" fill="var(--ink)" opacity=".17" cy="9" />
      <circle r="67" fill="#63e2b4" />
      <path d="m-30 0 21 21 40-44" stroke="#0c4b45" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <g v-else-if="scene === '404'" transform="translate(384 332)">
      <path d="m54 54 64 64" stroke="var(--ink)" stroke-width="32" stroke-linecap="round" />
      <circle r="78" fill="var(--ink)" />
      <circle r="63" fill="var(--paper)" />
      <path d="M-21-19c1-29 48-29 44 0C20-4 0-6 0 12" stroke="var(--ink)" stroke-width="13" stroke-linecap="round" />
      <circle cy="35" r="8" fill="var(--ink)" />
    </g>
    <g v-else-if="scene === '403'" transform="translate(419 356)">
      <path d="M-40-15v-33a40 40 0 0 1 80 0v33" stroke="var(--ink)" stroke-width="18" />
      <rect x="-68" y="-32" width="136" height="104" rx="16" fill="#ffcb68" />
      <path d="M0 12v24" stroke="#563407" stroke-width="14" stroke-linecap="round" />
      <circle cy="10" r="14" fill="#563407" />
    </g>
    <g v-else transform="translate(419 356)">
      <path d="M-16-70q16-28 32 0L83 45q14 26-16 26H-67q-30 0-16-26Z" fill="#ff9787" />
      <path d="M0-22v40" stroke="#5c201b" stroke-width="15" stroke-linecap="round" />
      <circle cy="44" r="9" fill="#5c201b" />
    </g>
  </svg>
</template>

<style scoped>
.parcel {
  color: rgb(var(--p));
  --paper: #fff;
  --ink: #1c2955;
  --top: color-mix(in srgb, currentColor 58%, white);
  --side: color-mix(in srgb, currentColor 70%, #101b51);
}
html.dark .parcel {
  --paper: #e0e8ff;
  --ink: #202d58;
}
</style>
