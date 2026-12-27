export interface ComponentDoc {
  id: string
  name: string
  summary: string
  usage: string
  api: [name: string, type: string, description: string][]
}

export const groups: { title: string; entries: ComponentDoc[] }[] = [
  {
    title: 'Navigasi',
    entries: [
      {
        id: 'tabs', name: 'Tabs',
        summary: 'Pisahkan informasi yang masih satu konteks. Pilih tab untuk berpindah bagian tanpa meninggalkan halaman.',
        usage: 'Gunakan ID yang sama untuk item dan slot, misalnya id “order” dan #order. Panel sudah memberi jarak 12, 16, atau 20 px sesuai ukuran. Hanya varian attached yang menambahkan padding samping.',
        api: [
          ['items', 'TabItem[]', 'Wajib. Setiap tab memiliki id unik dan label. Tambahkan icon, badge, atau disabled bila perlu.'],
          ['v-model', 'string | number', 'ID tab aktif. Tanpa nilai awal, tab pertama yang tersedia dibuka.'],
          ['variant', 'string', 'attached (bawaan), underline, pills, atau boxed.'],
          ['size', 'sm | md | lg', 'Ukuran tombol dan jarak konten. Bawaan md.'],
          ['full-width', 'boolean', 'Bagi lebar baris di antara semua tab.'],
          ['label', 'string', 'Nama kelompok tab untuk pembaca layar.'],
          ['#<id>', 'slot', 'Konten untuk ID terkait. Gunakan #tab-<id> untuk mengganti judulnya.'],
          ['@change', 'id', 'Dipicu saat pengguna memilih tab yang berbeda.'],
        ],
      },
      {
        id: 'accordion', name: 'Accordion',
        summary: 'Buka rincian di bawah judulnya. Cocok untuk pertanyaan umum dan spesifikasi produk.',
        usage: 'Berikan ID tetap untuk setiap bagian. Gunakan #content-<id> jika isinya perlu tautan atau komponen lain.',
        api: [
          ['items', 'AccordionItem[]', 'Wajib. Isi id, title, dan content untuk tiap bagian.'],
          ['multiple', 'boolean', 'Izinkan beberapa bagian terbuka sekaligus.'],
          ['v-model', 'ID | ID[] | null', 'Satu ID atau null dalam mode tunggal, daftar ID dalam mode multiple.'],
          ['variant', 'string', 'default, bordered, separated, atau ghost.'],
          ['@change', 'id, isOpen', 'ID dan kondisi baru bagian yang dipilih.'],
        ],
      },
      {
        id: 'stepper', name: 'Stepper',
        summary: 'Tampilkan tahap aktif dalam proses seperti pembuatan proyek.',
        usage: 'Mulai dari indeks 0. Gunakan slot bawaan untuk menampilkan formulir sesuai tahap aktif.',
        api: [
          ['steps', 'StepItem[]', 'Daftar langkah dengan id dan title.'],
          ['v-model', 'number', 'Indeks langkah aktif.'],
          ['show-controls', 'boolean', 'Tampilkan tombol navigasi.'],
          ['@finish', 'event', 'Jalankan aksi setelah tahap terakhir.'],
        ],
      },
    ],
  },
  {
    title: 'Dasar',
    entries: [
      {
        id: 'button', name: 'Button',
        summary: 'Gunakan tombol untuk menjalankan aksi seperti menyimpan, membuka dialog, atau menghapus pilihan.',
        usage: 'Gunakan satu aksi utama per kelompok. Berikan title pada tombol yang hanya berisi ikon agar namanya dapat dibaca.',
        api: [
          ['variant', 'ColorVariant | ghost', 'Pilih warna semantik seperti primary atau error.'],
          ['size', 'xs | sm | md | lg', 'Ukuran bawaan md.'],
          ['loading', 'boolean', 'Tampilkan indikator proses dan cegah klik berulang.'],
          ['type', 'string', 'Gunakan submit pada tombol pengirim formulir.'],
          ['@click', 'MouseEvent', 'Jalankan aksi pengguna.'],
        ],
      },
      {
        id: 'badge', name: 'Badge',
        summary: 'Tandai status atau jumlah dengan label singkat.',
        usage: 'Isi slot dengan teks yang bermakna agar status tetap jelas tanpa mengandalkan warna.',
        api: [
          ['variant', 'ColorVariant', 'Warna status seperti success dan warning.'],
          ['soft', 'boolean', 'Gunakan latar tipis.'],
          ['dot', 'boolean', 'Tambahkan titik di depan label.'],
        ],
      },
      {
        id: 'card', name: 'Card',
        summary: 'Kelompokkan konten terkait dalam UiCard atau tampilkan satu metrik dengan UiStatCard.',
        usage: 'Letakkan konten di slot bawaan. Gunakan slot actions untuk tindakan yang berlaku pada seluruh kartu.',
        api: [
          ['title', 'string', 'Judul kartu.'],
          ['subtitle', 'string', 'Keterangan di bawah judul UiCard.'],
          ['compact', 'boolean', 'Perkecil ruang dalam UiCard.'],
          ['value', 'string', 'Nilai utama UiStatCard, misalnya Rp850.000.'],
        ],
      },
      {
        id: 'avatar', name: 'Avatar',
        summary: 'Tampilkan foto profil, inisial, dan status pengguna.',
        usage: 'Sertakan nama agar inisial tetap tersedia saat gambar tidak dapat dimuat.',
        api: [
          ['name', 'string', 'Nama untuk menghasilkan inisial.'],
          ['src', 'string', 'URL foto pengguna.'],
          ['flat', 'boolean', 'Hilangkan bingkai foto dan bayangan penanda status.'],
        ],
      },
    ],
  },
  {
    title: 'Formulir',
    entries: [
      {
        id: 'input', name: 'Input',
        summary: 'Isi formulir dengan UiInput, UiTextarea, UiCheckbox, toggle, UiInputCurrency, dan UiInputPercent.',
        usage: 'Gunakan label yang selalu terlihat. Pasangkan nilai dengan v-model dan berikan pesan error saat validasi gagal.',
        api: [
          ['v-model', 'string', 'Teks untuk UiInput dan UiTextarea. UiCheckbox menerima boolean atau array.'],
          ['hint', 'string', 'Petunjuk di bawah kolom teks.'],
          ['error', 'string', 'Pesan validasi menggantikan petunjuk.'],
          ['auto-grow', 'boolean', 'Pada UiTextarea, sesuaikan tinggi sampai batas max-rows.'],
        ],
      },
      {
        id: 'select', name: 'Select',
        summary: 'Pilih satu atau beberapa nilai dari daftar yang bisa dicari dan dibagi menjadi halaman.',
        usage: 'Gunakan objek label dan value ketika teks yang ditampilkan berbeda dari nilai yang disimpan.',
        api: [
          ['options', 'SelectOption[]', 'Pilihan juga dapat berupa string atau angka.'],
          ['multiple', 'boolean', 'Gunakan array sebagai v-model untuk pilihan jamak.'],
          ['searchable', 'boolean', 'Aktifkan kolom pencarian.'],
          ['clearable', 'boolean', 'Gunakan false jika satu pilihan harus selalu terisi.'],
          ['page-size', 'number', 'Jumlah opsi per halaman. Gunakan 0 untuk menampilkan semua opsi dalam satu daftar.'],
          ['show-footer', 'boolean', 'Gunakan false untuk menyembunyikan jumlah opsi dan navigasi halaman. Padukan dengan page-size bernilai 0.'],
        ],
      },
      {
        id: 'select-tag', name: 'SelectTag',
        summary: 'Kelola pilihan jamak sebagai tag yang bisa ditambah dan dihapus.',
        usage: 'Aktifkan allow-create hanya jika isian bebas diperbolehkan. Tekan Enter untuk membuat tag.',
        api: [
          ['v-model', 'array', 'Nilai tag yang dipilih.'],
          ['allow-create', 'boolean', 'Izinkan tag di luar daftar options.'],
          ['max-tags', 'number', 'Batasi jumlah tag yang dapat dipilih.'],
        ],
      },
      {
        id: 'switch', name: 'Switch',
        summary: 'Nyalakan atau matikan satu pengaturan. Coba matikan notifikasi email untuk melihat dampaknya pada ringkasan mingguan.',
        usage: 'Pakai label yang tetap sama saat status berubah. Klik label atau tekan Spasi ketika sakelar mendapat fokus.',
        api: [
          ['v-model', 'boolean', 'Status aktif atau nonaktif.'],
          ['label', 'string', 'Nama pengaturan yang terlihat dan dibaca pembaca layar.'],
          ['description', 'string', 'Penjelasan singkat di bawah label.'],
          ['size', 'sm | md | lg', 'Ukuran sakelar. Bawaan md.'],
          ['variant', 'string', 'Warna aktif primary, secondary, accent, atau success.'],
          ['disabled / loading', 'boolean', 'Keduanya mencegah perubahan. Loading juga menampilkan indikator proses.'],
          ['name', 'string', 'Nama kolom jika dikirim melalui formulir HTML.'],
          ['@change', 'boolean', 'Status baru setelah interaksi pengguna.'],
        ],
      },
      {
        id: 'radio-card', name: 'RadioCard',
        summary: 'Bandingkan beberapa opsi dengan rincian sebelum memilih satu.',
        usage: 'Berikan value unik dan title untuk setiap pilihan. Contoh ini membandingkan metode pengiriman.',
        api: [
          ['options', 'RadioCardOption[]', 'Pilihan beserta judul, deskripsi, atau ikon.'],
          ['v-model', 'string | number', 'Nilai dari pilihan aktif.'],
          ['disabled', 'boolean', 'Kunci seluruh pilihan.'],
        ],
      },
      {
        id: 'date-picker', name: 'DatePicker',
        summary: 'Pilih tanggal dan, bila dibutuhkan, waktu melalui kalender.',
        usage: 'Gunakan min-year dan max-year untuk membatasi navigasi tahun kalender.',
        api: [
          ['v-model', 'string', 'Nilai tanggal yang dipilih.'],
          ['enable-time', 'boolean', 'Sertakan pemilihan waktu.'],
          ['clearable', 'boolean', 'Izinkan pengguna mengosongkan tanggal.'],
        ],
      },
      {
        id: 'date-range-picker', name: 'DateRangePicker',
        summary: 'Pilih dua tanggal atau gunakan rentang cepat. Periksa periode yang dipilih sebelum menekan Terapkan.',
        usage: 'Kedua batas ikut dihitung. Pilih tanggal yang sama dua kali untuk satu hari. Tombol panah memindahkan fokus, Page Up dan Page Down berpindah bulan, dan Shift bersama tombol tersebut berpindah tahun. Escape membatalkan pilihan.',
        api: [
          ['v-model', 'DateRange | null', 'Objek { start, end } dengan dua tanggal lokal berformat YYYY-MM-DD. Nilai null menghapus filter.'],
          ['label / placeholder', 'string', 'Nama kolom dan teks saat rentang kosong.'],
          ['presets', 'RangePreset[]', 'Pilih 7d, 30d, 90d, month, quarter, atau year. Semua berakhir hari ini. Bawaan 7d, 30d, month. Kirim [] untuk menyembunyikan pintasan.'],
          ['clearable', 'boolean', 'Tampilkan tombol hapus. Bawaan true.'],
          ['disabled', 'boolean', 'Nonaktifkan kalender dan tombol hapus.'],
          ['@change', 'DateRange | null', 'Dikirim setelah rentang diterapkan atau dihapus.'],
        ],
      },
      {
        id: 'file-upload', name: 'FileUpload',
        summary: 'Pilih berkas dengan tombol, area seret, atau galeri gambar.',
        usage: 'Contoh ini menyimulasikan unggahan. Hubungkan proses penyimpanan ke layanan berkas aplikasi sebelum digunakan untuk data asli.',
        api: [
          ['v-model', 'UploadedFileItem[]', 'Daftar berkas dan status masing-masing.'],
          ['mode', 'file | dropzone | gallery', 'Cara pengguna menambahkan berkas.'],
          ['max-size-mb', 'number', 'Batas ukuran tiap berkas dalam MB.'],
          ['accept', 'string', 'Jenis berkas yang ditawarkan pemilih berkas.'],
        ],
      },
      {
        id: 'rich-editor', name: 'RichEditor',
        summary: 'Tulis dan sunting HTML dengan editor visual WYSIWYG.',
        usage: 'Hubungkan v-model ke string HTML. Gunakan sanitizeRichText sebelum menampilkan kembali isi yang berasal dari pengguna.',
        api: [
          ['v-model', 'string', 'Konten HTML.'],
          ['min-height', 'string', 'Tinggi minimum area penyuntingan, misalnya 170px.'],
          ['label', 'string', 'Nama kolom editor.'],
        ],
      },
    ],
  },
  {
    title: 'Data',
    entries: [
      {
        id: 'table', name: 'Table',
        summary: 'Tampilkan daftar data ringkas dengan baris dan kolom tetap.',
        usage: 'Cocok untuk rincian faktur. Gunakan DataTable jika pengguna perlu mencari, menyaring, atau mengurutkan data.',
        api: [
          ['columns', 'TableColumn[]', 'Hubungkan key ke properti baris dan label ke judul kolom.'],
          ['items', 'array', 'Data dalam urutan yang akan ditampilkan.'],
          ['#cell-<key>', 'slot', 'Atur isi sel melalui item, value, dan index.'],
        ],
      },
      {
        id: 'data-table', name: 'DataTable',
        summary: 'Cari, filter, urutkan, dan ekspor tabel dengan seleksi lintas halaman.',
        usage: 'Gunakan ID stabil sebagai row-key. Urutkan nilai mentah dan format tampilan melalui slot cell-<key>. Gunakan preferences-key unik untuk menyimpan pengaturan tiap tabel.',
        api: [
          ['columns', 'TableColumn[]', 'Aktifkan sortable pada kolom yang bisa diurutkan.'],
          ['items', 'array', 'Baris data. Sertakan properti id atau tentukan row-key.'],
          ['v-model:sort', 'TableSortRule[]', 'Daftar aturan menurut prioritas.'],
          ['filters', 'TableFilterConfig[]', 'Definisi filter yang tersedia.'],
          ['server-mode', 'boolean', 'Delegasikan pencarian, urutan, filter, dan paginasi ke server. Sertakan total-items.'],
          ['@selection-change', 'rows', 'Daftar baris yang dipilih.'],
        ],
      },
      {
        id: 'reorder', name: 'Susun baris',
        summary: 'Atur peringkat secara manual dengan UiDataTable, lalu simpan atau batalkan perubahan.',
        usage: 'Coba pindahkan produk, lalu aktifkan simulasi gagal simpan untuk memeriksa pemulihan urutan awal.',
        api: [
          ['manual-reorder', 'boolean', 'Aktifkan mode susun baris.'],
          ['row-key', 'string', 'Kunci unik setiap baris, bawaan id.'],
          ['on-save-order', 'function', 'Terima ID dan baris baru. Kembalikan Promise jika penyimpanan asinkron.'],
        ],
      },
      {
        id: 'list', name: 'List',
        summary: 'Susun daftar ringkas berisi judul, keterangan, dan tindakan.',
        usage: 'Gunakan subtitle untuk membedakan item dengan judul serupa.',
        api: [
          ['items', 'ListItem[]', 'Data tiap baris daftar.'],
          ['compact', 'boolean', 'Rapatkan baris untuk panel sempit.'],
          ['@item-click', 'item', 'Item yang diklik pengguna.'],
        ],
      },
      {
        id: 'timeline', name: 'Timeline',
        summary: 'Tampilkan riwayat aktivitas atau perkembangan pesanan secara kronologis.',
        usage: 'Urutkan item sebelum dikirim ke komponen dan gunakan format waktu yang konsisten.',
        api: [
          ['items', 'TimelineItem[]', 'Setiap entri membutuhkan id, title, dan time.'],
          ['items[].description', 'string', 'Rincian di bawah judul peristiwa.'],
          ['items[].variant', 'ColorVariant', 'Aksen warna peristiwa.'],
        ],
      },
    ],
  },
  {
    title: 'Pesan dan tindakan',
    entries: [
      {
        id: 'alert', name: 'Alert',
        summary: 'Letakkan pesan penting di dekat bagian yang perlu ditinjau.',
        usage: 'Pilih pesan yang tetap terlihat untuk kesalahan yang perlu diperbaiki. Untuk konfirmasi singkat, gunakan Toast.',
        api: [
          ['variant', 'ColorVariant', 'Jenis pesan, bawaan info.'],
          ['style-type', 'string', 'soft, solid, accent-left, atau glass.'],
          ['dismissible', 'boolean', 'Tampilkan tombol tutup.'],
          ['show-icon', 'boolean', 'Atur visibilitas ikon status.'],
        ],
      },
      {
        id: 'toast', name: 'Toast',
        summary: 'Beri konfirmasi singkat tanpa memindahkan fokus dari pekerjaan pengguna.',
        usage: 'Panggil useToast() di dalam setup. UiToastContainer sudah dipasang di layout Tinkit sehingga tidak perlu ditambahkan setiap kali.',
        api: [
          ['toast.success()', 'method', 'Gunakan success, info, warning, error, atau primary sesuai status.'],
          ['title', 'string', 'Argumen pertama, judul notifikasi.'],
          ['message', 'string', 'Argumen kedua, penjelasan opsional.'],
          ['duration', 'number', 'Argumen ketiga dalam milidetik. Bawaan 4000, gunakan 0 untuk tetap tampil.'],
        ],
      },
      {
        id: 'modal', name: 'Modal',
        summary: 'Tampilkan rincian atau minta konfirmasi dalam dialog.',
        usage: 'Gunakan v-model untuk membuka dialog. Klik Tutup atau tekan Escape untuk kembali ke pemicu.',
        api: [
          ['v-model', 'boolean', 'Status dialog terbuka.'],
          ['title', 'string', 'Judul dialog.'],
          ['#footer', 'slot', 'Tempatkan aksi di sini. Gunakan fungsi close dari slot untuk menutup.'],
        ],
      },
      {
        id: 'drawer', name: 'Drawer',
        summary: 'Buka panel samping untuk memeriksa rincian tanpa meninggalkan halaman. Coba ubah sisi panel sebelum membukanya.',
        usage: 'Letakkan rincian di slot utama dan aksi di footer agar tetap terjangkau saat konten bergulir. Tab menjaga fokus di dalam panel. Escape menutup panel dan mengembalikan fokus ke pemicu.',
        api: [
          ['v-model', 'boolean', 'Buka atau tutup panel.'],
          ['title / subtitle', 'string', 'Judul wajib sebagai nama dialog. Subjudul bersifat opsional.'],
          ['side', 'left | right', 'Sisi kemunculan panel. Bawaan right.'],
          ['size', 'sm | md | lg', 'Lebar maksimum panel. Bawaan md.'],
          ['close-on-backdrop', 'boolean', 'Izinkan klik di luar panel untuk menutupnya. Bawaan true.'],
          ['#default / #footer', 'slot', 'Kedua slot menerima fungsi close untuk menutup panel.'],
        ],
      },
      {
        id: 'confirm-dialog', name: 'ConfirmDialog',
        summary: 'Minta persetujuan sebelum melakukan tindakan yang berdampak pada data. Draf pada contoh ini bisa dipulihkan.',
        usage: 'Jalankan perubahan hanya dalam handler confirm. Fokus awal berada pada tombol batal. Menekan Escape, menutup dialog, atau mengeklik latar membatalkan tindakan.',
        api: [
          ['v-model', 'boolean', 'Dialog menutup otomatis setelah dikonfirmasi atau dibatalkan.'],
          ['title', 'string', 'Pertanyaan yang menyebut tindakan dan objeknya.'],
          ['message', 'string', 'Konsekuensi yang perlu dipahami pengguna.'],
          ['confirm-label / cancel-label', 'string', 'Teks tombol. Bawaan Lanjutkan dan Batal.'],
          ['danger', 'boolean', 'Gunakan warna bahaya untuk tindakan seperti menghapus data.'],
          ['@confirm / @cancel', 'event', 'Keputusan pengguna sebelum v-model menjadi false.'],
        ],
      },
      {
        id: 'dropdown', name: 'Dropdown',
        summary: 'Gabungkan menu tindakan, petunjuk UiTooltip, atau rincian UiPopover sesuai kebutuhan.',
        usage: 'Gunakan Dropdown untuk memilih aksi, Tooltip untuk petunjuk singkat, dan Popover untuk panel yang membutuhkan interaksi.',
        api: [
          ['items', 'DropdownItem[]', 'Daftar tindakan UiDropdown.'],
          ['@select', 'item', 'Aksi menu yang dipilih.'],
          ['text', 'string', 'Isi petunjuk UiTooltip.'],
          ['#trigger', 'slot', 'Elemen pembuka UiPopover.'],
        ],
      },
      {
        id: 'progress', name: 'Progress',
        summary: 'Tunjukkan seberapa jauh proses berjalan saat nilai kemajuannya diketahui.',
        usage: 'Gunakan satuan yang sama untuk value dan max. Tekan tombol +15% dan −15% untuk mengubah nilai contoh.',
        api: [
          ['value', 'number', 'Kemajuan saat ini.'],
          ['max', 'number', 'Nilai penuh, bawaan 100.'],
          ['show-value', 'boolean', 'Tampilkan persentase.'],
        ],
      },
      {
        id: 'spinner', name: 'Spinner',
        summary: 'Tandai proses yang masih berlangsung ketika durasinya belum diketahui.',
        usage: 'Tambahkan label yang menjelaskan proses, misalnya Memuat pesanan.',
        api: [
          ['type', 'ring | dots | pulse', 'Bentuk animasi.'],
          ['label', 'string', 'Keterangan proses.'],
          ['variant', 'ColorVariant', 'Warna indikator.'],
        ],
      },
      {
        id: 'skeleton', name: 'Skeleton',
        summary: 'Pertahankan ruang untuk konten yang sedang dimuat. Matikan simulasi untuk membandingkan bentuk sementara dengan profil yang sudah siap.',
        usage: 'Sesuaikan ukuran dengan konten akhir. Tandai wadah dengan aria-busy dan berikan satu keterangan pemuatan. Setiap bentuk disembunyikan dari pembaca layar.',
        api: [
          ['shape', 'text | circle | rect', 'Garis teks, avatar bundar, atau bidang persegi panjang. Bawaan text.'],
          ['width / height', 'string', 'Ukuran CSS seperti 60% atau 3rem. Gunakan ukuran yang sama untuk lingkaran.'],
          ['animated', 'boolean', 'Animasi denyut aktif secara bawaan dan mengikuti preferensi pengurangan gerak.'],
        ],
      },
      {
        id: 'empty-state', name: 'EmptyState',
        summary: 'Jelaskan mengapa daftar kosong dan tawarkan tindakan berikutnya.',
        usage: 'Bedakan data yang belum dibuat dari hasil pencarian kosong. Sesuaikan tindakan dengan penyebabnya.',
        api: [
          ['title', 'string', 'Judul keadaan kosong.'],
          ['description', 'string', 'Keterangan atau langkah lanjutan.'],
          ['compact', 'boolean', 'Gunakan ukuran ringkas di panel kecil.'],
        ],
      },
      {
        id: 'chat', name: 'ChatMessage',
        summary: 'Susun pesan masuk dan keluar dalam riwayat yang dapat digulir dengan UiMessageScroll.',
        usage: 'Contoh membalas secara otomatis. Gulir ke atas saat balasan masuk untuk menguji tombol menuju pesan terbaru.',
        api: [
          ['role', 'user | assistant | system', 'Jenis pesan.'],
          ['content', 'string', 'Teks yang ditampilkan.'],
          ['status', 'string', 'sending, sent, delivered, atau read.'],
          ['auto-scroll', 'boolean', 'Pada UiMessageScroll, ikuti pesan baru saat berada di bawah.'],
        ],
      },
    ],
  },
  {
    title: 'Media dan berkas',
    entries: [
      {
        id: 'carousel', name: 'Carousel',
        summary: 'Telusuri kumpulan gambar melalui tombol, pratinjau, atau gestur geser.',
        usage: 'Pilih rasio yang konsisten agar tinggi halaman stabil ketika gambar berganti.',
        api: [
          ['slides', 'CarouselSlide[]', 'Kumpulan gambar dan keterangan.'],
          ['v-model', 'number', 'Indeks gambar aktif.'],
          ['show-thumbnails', 'boolean', 'Tampilkan pratinjau gambar.'],
        ],
      },
      {
        id: 'video-player', name: 'VideoPlayer',
        summary: 'Putar video dengan kontrol pemutaran, volume, dan layar penuh.',
        usage: 'Sertakan poster agar pengguna dapat mengenali video sebelum memutarnya. Contoh memerlukan koneksi internet.',
        api: [
          ['src', 'string', 'URL video yang dapat diputar browser.'],
          ['poster', 'string', 'Gambar sebelum video diputar.'],
          ['@ended', 'event', 'Dipicu setelah pemutaran selesai.'],
        ],
      },
      {
        id: 'file-tree', name: 'FileTree',
        summary: 'Telusuri folder dan pilih berkas dari struktur bertingkat.',
        usage: 'Gunakan ID unik di seluruh pohon. Tampilkan rincian item terpilih melalui event select.',
        api: [
          ['items', 'FileTreeItem[]', 'Daftar berkas dan folder.'],
          ['v-model', 'string', 'ID item aktif.'],
          ['@select', 'item, path', 'Item yang dipilih dan jalurnya.'],
        ],
      },
      {
        id: 'code-block', name: 'CodeBlock',
        summary: 'Tampilkan kode dengan penyorotan sintaks, nomor baris, dan tombol salin.',
        usage: 'Gunakan nama bahasa yang dikenali highlight.js. Kirim isi kode sebagai string.',
        api: [
          ['code', 'string', 'Teks kode sumber.'],
          ['language', 'string', 'Bahasa seperti sql, typescript, atau html.'],
          ['highlight-lines', 'number[]', 'Nomor baris yang ditandai, mulai dari 1.'],
        ],
      },
      {
        id: 'json-viewer', name: 'JsonViewer',
        summary: 'Periksa nilai dan tipe data dalam struktur JSON tanpa mengeditnya.',
        usage: 'Berikan objek atau array langsung. Batasi kedalaman awal untuk data yang kompleks.',
        api: [
          ['data', 'unknown', 'Nilai JSON untuk diperiksa.'],
          ['default-expand-depth', 'number', 'Kedalaman yang terbuka saat dimuat.'],
          ['show-data-types', 'boolean', 'Tampilkan tipe nilai.'],
        ],
      },
      {
        id: 'json-editor', name: 'JsonEditor',
        summary: 'Sunting JSON dengan tampilan kode atau pohon dan periksa kesalahan sintaks.',
        usage: 'Ambil hasil melalui event change. Periksa error sebelum menyimpan hasil ke aplikasi.',
        api: [
          ['initial-data', 'unknown', 'Nilai awal editor.'],
          ['read-only', 'boolean', 'Cegah penyuntingan.'],
          ['@change', 'value', 'Nilai JSON hasil penyuntingan.'],
          ['@error', 'string | null', 'Pesan validasi atau null saat valid.'],
        ],
      },
    ],
  },
]

export const docs = groups.flatMap(group => group.entries.map(entry => ({
  ...entry,
  category: group.title,
  component: entry.id === 'reorder' ? 'UiDataTable' : entry.id === 'toast' ? 'useToast' : 'Ui' + entry.name,
})))
