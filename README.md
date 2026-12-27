<div align="center">
  <a href="https://github.com/Tinbi-Studio/Tinkit">
    <img src="docs/assets/tinkit-banner.svg" alt="Tinkit — Clean, Colorful and Adjustable Admin Template" width="100%" />
  </a>

  <p>
    <a href="https://github.com/Tinbi-Studio/Tinkit/stargazers">
      <img alt="GitHub Stars" src="https://img.shields.io/github/stars/Tinbi-Studio/Tinkit?style=for-the-badge&logo=github&logoColor=222831&labelColor=C9DEFF&color=C9DEFF" />
    </a>
    <a href="https://github.com/Tinbi-Studio/Tinkit/network/members">
      <img alt="GitHub Forks" src="https://img.shields.io/github/forks/Tinbi-Studio/Tinkit?style=for-the-badge&logo=github&logoColor=222831&labelColor=DCE9FF&color=DCE9FF" />
    </a>
    <a href="https://github.com/Tinbi-Studio/Tinkit/issues">
      <img alt="GitHub Issues" src="https://img.shields.io/github/issues/Tinbi-Studio/Tinkit?style=for-the-badge&logo=github&labelColor=222831&color=C9DEFF" />
    </a>
    <a href="https://github.com/Tinbi-Studio/Tinkit/commits">
      <img alt="Last Commit" src="https://img.shields.io/github/last-commit/Tinbi-Studio/Tinkit?style=for-the-badge&labelColor=222831&color=C9DEFF" />
    </a>
    <img alt="License" src="https://img.shields.io/badge/license-MIT-222831?style=for-the-badge&logo=opensourceinitiative&logoColor=C9DEFF" />
  </p>

  <p>
    <a href="https://vuejs.org">
      <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3.5-42b883?style=flat-square&logo=vuedotjs&logoColor=white" />
    </a>
    <a href="https://www.typescriptlang.org">
      <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white" />
    </a>
    <a href="https://vitejs.dev">
      <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white" />
    </a>
    <a href="https://bun.sh">
      <img alt="Bun" src="https://img.shields.io/badge/Bun-Ready-fbf1df?style=flat-square&logo=bun&logoColor=000000" />
    </a>
    <a href="https://tailwindcss.com">
      <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-CSS-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" />
    </a>
  </p>

  <p>
    <a href="https://tinkit.tinbistudio.com">
      <img alt="Tinkit Website" src="https://img.shields.io/badge/Website-tinkit.tinbistudio.com-222831?style=for-the-badge&logo=internetbrowser&logoColor=C9DEFF" />
    </a>
    <a href="https://github.com/Tinbi-Studio/Tinkit">
      <img alt="GitHub Repository" src="https://img.shields.io/badge/GitHub-Repository-222831?style=for-the-badge&logo=github&logoColor=C9DEFF" />
    </a>
  </p>

  <p>Template admin Vue 3 dan TypeScript untuk aplikasi internal, katalog produk, dan pengelolaan pesanan.</p>
  <p><a href="#preview">Preview</a> · <a href="#theme-studio">Theme Studio</a> · <a href="#quick-start">Quick Start</a> · <a href="CHANGELOG.md">Catatan rilis</a></p>
</div>

---

## Tinkit v0.2.0

Sidebar dan pencarian halaman memakai [konfigurasi navigasi yang sama](src/config/navigation.ts). Tekan **Ctrl+K** atau **⌘K** untuk mencari halaman. Buka **Komponen**, cari nama seperti `UiTabs`, lalu pilih **Pratinjau** atau **Kode Vue**. Setiap entri memuat cara pakai dan referensi API utama. Gunakan **Salin tautan** untuk membagikan halaman yang sedang dibuka.

Untuk menambah dokumentasi, buat satu contoh Vue yang bisa dijalankan di [folder contoh](src/components/docs/examples) dan daftarkan di [katalog](src/components/docs/catalog.ts). Gunakan nama berkas yang sama dengan `id` entri, misalnya `tabs.vue` untuk `/components?component=tabs`. Pratinjau dan kode sumber memakai berkas yang sama.

Dashboard dan halaman pesanan menampilkan data contoh dari [store pesanan](src/stores/orders.ts). Login, pembayaran, pengiriman, dan pengelolaan pengguna merupakan simulasi. Sebelum memasang pada aplikasi internal, ikuti [panduan integrasi](docs/integrasi.md).

## Repository & Links

| Link | Tujuan |
| :--- | :--- |
| **Website** | [tinkit.tinbistudio.com](https://tinkit.tinbistudio.com) |
| **GitHub** | [Tinbi-Studio/Tinkit](https://github.com/Tinbi-Studio/Tinkit) |
| **Star the repository** | [Tinbi-Studio/Tinkit/stargazers](https://github.com/Tinbi-Studio/Tinkit/stargazers) |
| **Issues** | [Laporkan bug atau fitur](https://github.com/Tinbi-Studio/Tinkit/issues) |
| **Fork** | [Buat versi kamu sendiri](https://github.com/Tinbi-Studio/Tinkit/fork) |

---

## Why Tinkit?

**Tinkit** adalah template administrator *open-source* modern berbasis **Vue 3 + Vite + Bun + TypeScript** yang mengusung filosofi **Clean, Colorful & Adjustable**.

Tinkit menggunakan komponen Vue dan class semantik yang bisa dipakai terpisah.

- **Custom Semantic Tailwind CSS** — class seperti `.btn`, `.card`, `.badge`, `.input`, `.alert`, dan `.table`.
- **CSS Variables sebagai design tokens** — warna, radius, surface, dan tipografi dapat diganti secara langsung.
- **Typed Vue components** — `<UiButton>`, `<UiCard>`, `<UiModal>`, `<UiSelect>`, dan puluhan komponen lain.
- **Live Theme Studio** — ganti preset, mode terang/gelap, warna brand, radius, font global, lalu ekspor CSS-nya.
- **Font lokal** — build menyertakan Inter, Plus Jakarta Sans, dan JetBrains Mono untuk teks Latin.

---

## Fitur Unggulan

| Area | Yang kamu dapatkan |
| :--- | :--- |
| **Developer experience** | Vue 3.5, Composition API, Strict TypeScript, Vue Router, Pinia, Vite 8, dan Bun. |
| **Design system** | Semantic classes, RGB color channels, opacity modifiers, dan komponen bertipe kuat. |
| **Theme engine** | 9 preset, light/dark mode, custom brand color, radius scale, dan content width. |
| **Typography** | Pilihan global Inter, Plus Jakarta Sans, atau System UI; code tetap monospace. |
| **Interaction states** | Active/selected control menggunakan solid fill, focus ring keyboard tetap terpisah. |
| **Component catalog** | Button, card, modal, tabs, table, form, alert, badge, stepper, timeline, upload, editor, dan banyak lagi. |
| **Persistence** | Preferensi Theme Studio disimpan di `localStorage` dan dipulihkan saat reload. |
| **Export** | Salin CSS variables hasil kustomisasi langsung dari Theme Studio. |

---

## Preview

<div align="center">
  <img src="docs/assets/dashboard-preview.jpg" alt="Tinkit dashboard preview" width="100%" />
</div>

[Lihat tampilan terang](docs/assets/dashboard-light.jpg). Halaman `/components` berfungsi sebagai dokumentasi hidup untuk seluruh class semantik dan komponen Vue.

---

## Theme Studio

Buka Theme Studio dari sidebar atau navbar desktop.

| Preset | Karakter |
| :--- | :--- |
| `tinkit` | Neutral ink dan pale blue yang tenang. |
| `daybreak` | Indigo royal dengan slate netral. |
| `midnight` | Navy dalam dengan biru elektrik. |
| `aurora` | Charcoal botani dengan mint emerald. |
| `nebula` | Plum obsidian dengan violet lembut. |
| `sunset` | Warm espresso dengan amber dan tangerine. |
| `ocean` | Oceanic slate dengan cerulean dan aqua. |
| `matcha` | Forest charcoal dengan sage dan leaf green. |
| `berry` | Plum nocturnal dengan orchid dan lavender. |

Kamu juga dapat mengatur:

- **Primary, Secondary, dan Accent color** melalui color picker.
- **Light/Dark mode**.
- **Radius scale** dari sharp sampai pill.
- **Compact, Wide, atau Full-width layout**.
- **Global font family**.
- **Export CSS variables** untuk dipakai di proyek lain.

---

## Global Font Customization

Tinkit menyediakan font picker terkurasi yang tersimpan secara persisten:

| Pilihan | Perilaku |
| :--- | :--- |
| **Inter** | Default modern dan sangat terbaca untuk dashboard. |
| **Plus Jakarta Sans** | Karakter lebih hangat dan geometris. |
| **System UI** | Memakai font bawaan perangkat tanpa font download tambahan. |

Pilihan ini diterapkan ke seluruh aplikasi melalui `--font-sans`, sementara `--font-mono` tetap digunakan untuk code block, identifier, source editor, dan konten teknis.

---

## Quick Start

Pastikan [Bun](https://bun.sh/) sudah terinstal.

```bash
# 1. Clone repository
git clone https://github.com/Tinbi-Studio/Tinkit.git
cd Tinkit

# 2. Install dependencies
bun install --frozen-lockfile

# 3. Jalankan development server
bun run dev

# 4. Jalankan pemeriksaan TypeScript
bun run type-check

# 5. Jalankan tes
bun run test

# 6. Build production
bun run build
```

Perintah lain:

```bash
bun run preview
```

---

## Struktur Proyek

```text
src/
├── assets/
│   ├── brand/              # Tinkit symbol untuk light dan dark mode
│   └── css/
│       ├── themes.css      # Design tokens untuk 9 preset
│       ├── components.css  # Semantic component classes
│       └── main.css        # Tailwind entry dan global styles
├── components/
│   ├── brand/              # AppBrand
│   ├── layout/             # Sidebar, Navbar, Theme Studio
│   └── ui/                 # Katalog komponen Vue
├── layouts/
│   └── AdminLayout.vue
├── router/
├── stores/
│   └── theme.ts            # Theme engine, persistence, dan export
└── views/
```

---

## Tech Stack

- **Vue 3**
- **TypeScript strict mode**
- **Vite 8**
- **Bun**
- **Tailwind CSS 3**
- **Pinia**
- **Vue Router 4**
- **Lucide Icons**
- **GSAP**

---

## Kontribusi

Kontribusi sangat welcomed.

1. Fork repository.
2. Buat branch fitur: `git checkout -b feat/nama-fitur`.
3. Commit perubahan: `git commit -m "feat: tambah fitur"`.
4. Push branch: `git push origin feat/nama-fitur`.
5. Buka Pull Request.

Sebelum mengirim PR, jalankan:

```bash
bun run type-check
bun run build
```

---

## Star History

<div align="center">
  <a href="https://star-history.com/#Tinbi-Studio/Tinkit&Date">
    <img src="https://api.star-history.com/svg?repos=Tinbi-Studio/Tinkit&type=Date" alt="Tinkit GitHub star history" width="100%" />
  </a>
</div>

---

## License

Dilepas di bawah lisensi **MIT** — bebas digunakan untuk proyek pribadi, komersial, maupun kontribusi open-source.

---

<div align="center">
  Dibangun untuk developer yang ingin dashboard rapi, berwarna, dan benar-benar bisa disesuaikan.<br />
</div>
