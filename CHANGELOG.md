# Catatan rilis

## 0.2.0 · 13 Desember 2026

- Sidebar dan pencarian halaman membaca satu daftar menu. Gunakan Ctrl+K atau ⌘K, panah, Enter, dan Escape. Katalog memiliki pilihan untuk langsung menuju contoh komponen.
- Dashboard memakai pesanan contoh yang sama dengan halaman invoice. Pilih periode, saring pesanan yang diproses, atau buka detail melalui nomor invoice.
- Halaman pengguna menghitung ringkasan dari data lokal. Nama pengguna membuka detail dan tombol Edit membuka formulir yang dapat disimpan selama sesi halaman.
- Ikon dekoratif, angka menu statis, dan widget promosi dihapus. Aksi tema, email, dan akun tetap tersedia. Tautan GitHub pindah ke footer.
- Form meneruskan atribut HTML ke kontrol. Dialog dan panel samping mengelola fokus, Escape, dan penguncian gulir. Dropdown mendukung keyboard.
- Tabel menangani pemuatan, kesalahan, hasil pencarian kosong, dan seleksi lintas halaman. Ekspor Excel menghasilkan workbook XLSX. Ekspor CSV melindungi nilai teks berawalan formula.
- Halaman, editor JSON, penyorot kode, dan penulis XLSX memakai pemuatan terpisah. Font Latin disajikan secara lokal.

### Penyesuaian dari 0.1.0

- `UiAlert` memakai `soft` secara default. Untuk gaya sebelumnya gunakan `style-type="accent-left"`. Prop `show-icon` dapat menampilkan atau menyembunyikan ikon secara eksplisit.
- `UiInput` dan `UiTextarea` menggunakan pembungkus `div` dengan label terhubung. Periksa CSS yang menargetkan elemen pembungkus `label` secara langsung. Class dan style tetap diterapkan pada pembungkus.
- `UiRichEditor` menyaring HTML. Gambar tertanam, skrip, dan gaya bebas dihapus. Lihat [daftar elemen dan atribut](src/utils/richText.ts).
- `exportToXLSX` sekarang asinkron. Gunakan `await` sebelum menampilkan pesan berhasil. `UiCodeBlock` memuat bahasa umum dari highlight.js. Daftarkan bahasa khusus bila diperlukan.
- Jalankan `bun install --frozen-lockfile` dan `bun run check` setelah memperbarui. Baca [panduan integrasi](docs/integrasi.md) sebelum menghubungkan data produksi.
