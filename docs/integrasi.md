# Memakai Tinkit di aplikasi admin

Tinkit 0.2.0 adalah template Vue 3 berbasis source. Pertahankan router, identitas pengguna, dan layanan API aplikasi tujuan saat memindahkan komponen.

## Memindahkan komponen

1. Cocokkan dependensi dengan [package.json](../package.json) dan alias `@` yang mengarah ke `src`. Gunakan Bun dengan lockfile proyek. Versi `glob` dan `minimatch` dikunci melalui `overrides` untuk dependensi transitif. Evaluasi kembali saat memperbarui toolchain.
2. Gabungkan token warna, radius, dan safelist dari [tailwind.config.ts](../tailwind.config.ts). Pastikan Tailwind memindai direktori komponen. Impor [main.css](../src/assets/css/main.css) sekali. Periksa aturan global ukuran huruf, kapitalisasi, dan reset Tailwind jika aplikasi sudah memiliki CSS dasar.
3. Impor komponen yang diperlukan dari `src/components/ui` beserta tipe dan utilitas yang diimpor komponen tersebut. Untuk Theme Studio, aktifkan Pinia dan panggil `useThemeStore()` sekali di root. Preferensi tema disimpan di `localStorage` dengan awalan `tinkit:`.
4. Bila memakai layout Tinkit, sesuaikan [navigation.ts](../src/config/navigation.ts), menu akun, dan sumber jumlah email di [AppNavbar.vue](../src/components/layout/AppNavbar.vue). Kelompok terakhir menggunakan label teks saat sidebar terbuka. Ikon dipakai saat sidebar diringkas.

## Tabel dan API

```vue
<UiDataTable
  v-model:sort="sortRules"
  :columns="columns"
  :items="orders"
  :default-sort="[{ key: 'date', direction: 'desc' }]"
  :extra-sort-options="[{ key: 'date', label: 'Tanggal', sortType: 'date' }]"
  :filters="tableFilters"
  preferences-key="orders"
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

### Pengurutan, kolom, dan preferensi

- **Pengurutan multi-kolom (`v-model:sort`, `default-sort`, `extra-sort-options`)**: Aturan disimpan sebagai `{ key, direction: 'asc' | 'desc' }[]`. Setiap `TableColumn` mendukung `sortType` (`'text' | 'number' | 'date' | 'status'`), `sortValue(row)`, `sortCompare(a, b)`, `statusOrder`, `ascLabel`, dan `descLabel`. Nilai kosong/tidak valid selalu diletakkan di akhir pada arah naik maupun turun, sementara angka `0` tetap valid.
- **Atur kolom dan preferensi (`preferences-key`)**: Kolom dapat ditampilkan/disembunyikan dan dipindahkan via panel **Kolom** maupun diseret (*drag*) langsung pada header kolom tabel (checkbox seleksi terkunci di kiri dan `actions` di kanan; minimal satu kolom data tetap terlihat). Preferensi susunan kolom, visibilitas, dan ukuran halaman disimpan di `localStorage` dengan kunci berversi `tinkit:table:v1:<preferencesKey>` tanpa menyimpan isi baris atau seleksi.
- **Drag baris langsung (`draggable-rows`, `@reorder`)**: Menambahkan pegangan seret di awal baris dengan garis indikator posisi jatuh (*drop line*) serta dukungan keyboard (`Panah Atas`/`Bawah` pada pegangan seret). Gunakan `applySubsetRowOrder()` dari `src/utils/table.ts` bila daftar induk dapat tersaring oleh filter halaman agar baris tersembunyi tetap di posisinya.
- **Filter dan seleksi (`filters`, `v-model:filterValues`)**: Mendukung filter `select`, `number-range`, dan `date-range`. Seleksi terikat pada `row-key` unik. Bila pencarian atau filter menyembunyikan sebagian baris terpilih, aksi `Hapus Pilihan` membuka dialog konfirmasi cakupan agar baris tersembunyi tidak terhapus tanpa sengaja.
- **Ekspor (`Ekspor`)**: Membedakan **Seluruh hasil** (seluruh data terfilter dan terurut lintas halaman sebelum paginasi) dan **Baris terpilih**, hanya mengekspor kolom yang sedang terlihat sesuai susunannya (melewati kolom `actions` dan `exportable: false`), serta mendukung `exportValue(row)` per kolom.

### Mode susun baris manual dan mode server

- **Susun baris manual (`manual-reorder`, `on-save-order`)**: Hanya aktifkan pada daftar berperingkat yang memang memiliki urutan manual (misalnya produk unggulan). Mode ini mensyaratkan daftar lengkap tanpa pencarian, filter, atau pengurutan kolom aktif. Bila `on-save-order` gagal/reject, tabel memulihkan urutan awal dan menyediakan tombol **Coba lagi**.
- **Mode server (`server-mode`, `total-items`, `@query-change`)**: Saat `server-mode` aktif, `UiDataTable` tidak menyaring, mengurutkan ulang, atau memotong halaman di sisi klien. Setiap perubahan pencarian, filter, urutan, halaman, atau ukuran halaman memancarkan `@query-change` berisi `TableServerQuery` lengkap dengan `requestId` menaik. Gunakan `createStaleGuard()` dari `src/utils/table.ts` agar respons server yang tiba tidak berurutan (kedaluwarsa) diabaikan. Untuk ekspor seluruh hasil dari server, sediakan endpoint aplikasi melalui slot `toolbar-right` dan set `:exportable="false"`.

## Sebelum tayang

- Ganti data contoh di store dan view dengan API aplikasi. Rentang tanggal dashboard mengacu pada data contoh Oktober 2026. Sesuaikan rentang, zona waktu, dan definisi pendapatan dengan laporan aplikasi.
- Hubungkan login, logout, izin akses, dan penanganan sesi. Periksa hak akses di server untuk setiap operasi, termasuk ekspor. Validasi unggahan serta HTML di server.
- Gunakan `bun run check` untuk tes, pemeriksaan TypeScript, dan build. Jalankan `bun audit` untuk memeriksa dependensi.
- Uji hasil `dist/` dengan `bun run preview`. Untuk hosting SPA, arahkan permintaan rute aplikasi ke `index.html` dan layani file statis dari jalur aslinya. Uji reload langsung pada rute bersarang.
- Uji data kosong, kesalahan API, fokus keyboard, dan lebar ponsel dengan data aplikasi sendiri. Pratinjau [terang](assets/dashboard-light.jpg) dan [gelap](assets/dashboard-preview.jpg) memakai data contoh.
