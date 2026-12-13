# Memakai Tinkit di aplikasi admin

Tinkit 0.2.0 adalah template Vue 3 berbasis source. Pertahankan router, identitas pengguna, dan layanan API aplikasi tujuan saat memindahkan komponen.

## Memindahkan komponen

1. Cocokkan dependensi dengan [package.json](../package.json) dan alias `@` yang mengarah ke `src`. Gunakan Bun dengan lockfile proyek. Versi `glob` dan `minimatch` dikunci melalui `overrides` untuk dependensi transitif. Evaluasi kembali saat memperbarui toolchain.
2. Gabungkan token warna, radius, dan safelist dari [tailwind.config.ts](../tailwind.config.ts). Pastikan Tailwind memindai direktori komponen. Impor [main.css](../src/assets/css/main.css) sekali. Periksa aturan global ukuran huruf, kapitalisasi, dan reset Tailwind jika aplikasi sudah memiliki CSS dasar.
3. Impor komponen yang diperlukan dari `src/components/ui` beserta tipe dan utilitas yang diimpor komponen tersebut. Untuk Theme Studio, aktifkan Pinia dan panggil `useThemeStore()` sekali di root. Preferensi tema disimpan di `localStorage` dengan awalan `tinkit:`.
4. Bila memakai layout Tinkit, sesuaikan [navigation.ts](../src/config/navigation.ts), menu akun, dan sumber jumlah email di [AppNavbar.vue](../src/components/layout/AppNavbar.vue). Kelompok terakhir menggunakan label teks saat sidebar terbuka. Ikon dipakai saat sidebar diringkas.

## Tabel dari API

```vue
<UiDataTable
  :columns="columns"
  :items="orders"
  row-key="invoiceId"
  :loading="loading"
  :error="errorMessage"
  :exportable="canExport"
  :selectable="canSelect"
  @selection-change="selected = $event"
>
  <template #empty>Belum ada pesanan untuk periode ini.</template>
  <template #error>
    <p>{{ errorMessage }}</p>
    <button type="button" class="btn btn-sm" @click="reload">Coba lagi</button>
  </template>
</UiDataTable>
```

Gunakan kunci unik yang stabil. Tanpa ID, seleksi mengikuti identitas objek sehingga tidak bertahan saat API mengirim objek baru. Pencarian, urutan, paginasi, dan ekspor berjalan pada data yang diberikan ke `items`. Untuk ekspor seluruh hasil pada tabel dengan paginasi server, gunakan endpoint aplikasi melalui slot `toolbar-right` dan set `:exportable="false"`.

Aksi hapus muncul jika ada handler `@bulk-delete`. Konfirmasikan pilihan di aplikasi dan perbarui daftar setelah API menerima perubahan. Kolom dengan kunci `actions` dilewati saat ekspor. Gunakan kunci data asli untuk kolom yang ditampilkan melalui slot.

## Sebelum tayang

- Ganti data contoh di store dan view dengan API aplikasi. Rentang tanggal dashboard mengacu pada data contoh Oktober 2026. Sesuaikan rentang, zona waktu, dan definisi pendapatan dengan laporan aplikasi.
- Hubungkan login, logout, izin akses, dan penanganan sesi. Periksa hak akses di server untuk setiap operasi, termasuk ekspor. Validasi unggahan serta HTML di server.
- Gunakan `bun run check` untuk tes, pemeriksaan TypeScript, dan build. Jalankan `bun audit` untuk memeriksa dependensi.
- Uji hasil `dist/` dengan `bun run preview`. Untuk hosting SPA, arahkan permintaan rute aplikasi ke `index.html` dan layani file statis dari jalur aslinya. Uji reload langsung pada rute bersarang.
- Uji data kosong, kesalahan API, fokus keyboard, dan lebar ponsel dengan data aplikasi sendiri. Pratinjau [terang](assets/dashboard-light.jpg) dan [gelap](assets/dashboard-preview.jpg) memakai data contoh.
