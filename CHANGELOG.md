# Catatan rilis

## Belum dirilis

- Halaman Komponen kini memuat 33 contoh dalam enam kategori. Cari komponen, buka pratinjau atau kode Vue, dan salin tautan ke contoh tertentu. Setiap entri menyertakan cara pakai dan referensi API utama.
- Tab memakai satu jarak konten sesuai ukuran. Tab dan accordion mendukung navigasi panah, Home, dan End. Accordion membungkus judul panjang agar tetap terbaca di panel sempit.
- Halaman masuk dan pratinjau kesalahan 403, 404, serta 500 memakai ilustrasi sesuai tema. Kode kesalahan mengikuti URL. Alur masuk dan pendaftaran tetap berupa demo.
- Email mempertahankan folder dan pencarian saat membuka pesan. Pengguna dapat melanjutkan draf, menyimpan Cc serta metadata lampiran, dan mengirim ke folder Terkirim dalam simulasi lokal.
- Editor teks menampilkan format aktif, panel tautan, undo dan redo, serta pilihan menempel sebagai teks biasa. Perpindahan antara tampilan visual dan sumber HTML mempertahankan isi yang diizinkan.
- DataTable mendukung pengurutan beberapa kolom, filter, preferensi kolom, pengaturan urutan baris, serta paginasi sisi server. Lihat [panduan integrasi](docs/integrasi.md) untuk kontrak data dan batasan ekspor.

- Dasbor menyelaraskan total pembayaran, grafik, progres target, dan laporan dengan periode pilihan serta pengembalian dana. Grafik harian bisa ditelusuri dengan keyboard.
- Tema Tinkit Studio memakai aksen biru, tipografi judul yang lebih jelas, dan kartu tanpa bayangan bawaan. Tampilan pesanan, pengguna, analitik, serta Theme Studio ikut diperbarui.
- Sidebar mengelompokkan Produk, Komunikasi, Proyek, Akun, dan Halaman contoh dalam submenu. Saat sidebar diringkas, submenu tampil di panel samping. Pencarian tetap menjangkau setiap halaman.
- Kotak masuk membedakan pesan lewat warna latar dan posisi. Saat pengguna membaca pesan lama, tombol pesan baru memudahkan kembali ke balasan terakhir. Tanya Jawab produk tetap berupa contoh lokal.
- Toast memakai ikon dan warna sesuai status tanpa garis tepi atau bayangan. Tumpukan bisa digulir agar halaman tetap terlihat di layar kecil.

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
