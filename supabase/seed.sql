-- Data contoh JualLagi (24 barang dari 6 penjual fiktif)
-- Aman dijalankan ulang: menggunakan UUID tetap dan ON CONFLICT DO NOTHING.
-- Foto contoh diarahkan ke /contoh/<nama-berkas>.jpg (jika berkas belum ada, UI menampilkan kotak nama barang).

insert into public.pengguna (id, nama, email_kampus, whatsapp, terverifikasi_simulasi) values
  ('11111111-1111-4111-8111-111111111101', 'Raka Pratama', 'raka.pratama@contoh.ac.id', '6281234567001', true),
  ('11111111-1111-4111-8111-111111111102', 'Nadia Putri', 'nadia.putri@contoh.ac.id', '6281234567002', true),
  ('11111111-1111-4111-8111-111111111103', 'Dimas Hidayat', 'dimas.hidayat@contoh.ac.id', '6281234567003', true),
  ('11111111-1111-4111-8111-111111111104', 'Siti Rahma', 'siti.rahma@gmail.com', '6281234567004', false),
  ('11111111-1111-4111-8111-111111111105', 'Bagas Mahendra', 'bagas.mahendra@contoh.ac.id', '6281234567005', true),
  ('11111111-1111-4111-8111-111111111106', 'Tania Wijaya', 'tania.wijaya@contoh.ac.id', '6281234567006', true)
on conflict (id) do nothing;

insert into public.barang (
  id, penjual_id, judul, jenis, kategori, mata_kuliah_jurusan, kondisi, deskripsi, harga, dicari_tukar, area, whatsapp_kontak, status, dibuat_pada
) values
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'Buku Kalkulus Purcell Edisi 9 Jilid 1', 'Jual', 'Buku Kuliah', 'Kalkulus / Teknik', 'Baik', 'Ada sedikit coretan pensil di bab turunan, tidak ada halaman robek atau lepas. Cocok untuk semester 1.', 85000, null, 'Area Kampus Timur', '6281234567001', 'Tersedia', now() - interval '1 hour'),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', 'Kalkulator Ilmiah Casio fx-991EX', 'Jual', 'Alat Tulis & Lab', 'Statistika / MIPA', 'Seperti baru', 'Pemakaian dua semester, layar jernih dan semua tombol empuk. Bonus baterai cadangan baru.', 210000, null, 'Kos Sekitar Gerbang Utama', '6281234567002', 'Tersedia', now() - interval '3 hours'),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'Jas Laboratorium Putih Ukuran L', 'Jual', 'Alat Tulis & Lab', 'Kimia Dasar', 'Baik', 'Sudah dicuci bersih, kancing lengkap. Dipakai hanya untuk praktikum satu semester.', 55000, null, 'Asrama Putra', '6281234567003', 'Tersedia', now() - interval '5 hours'),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', 'Kipas Angin Meja 12 Inch', 'Jual', 'Elektronik', 'Umum', 'Cacat ringan', 'Hembusan masih kencang di tiga kecepatan. Tombol putar kiri-kanan agak seret tapi masih jalan.', 95000, null, 'Kos Melati', '6281234567004', 'Tersedia', now() - interval '8 hours'),
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111105', 'Rak Buku Kayu 3 Susun', 'Jual', 'Perabot Kos', 'Umum', 'Baik', 'Kokoh untuk buku kuliah tebal. Alasan jual karena mau pindah kos ke luar kota.', 130000, null, 'Area Kampus Barat', '6281234567005', 'Tersedia', now() - interval '12 hours'),
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111106', 'Kasur Lipat Busa 90x190 cm', 'Jual', 'Perabot Kos', 'Umum', 'Baik', 'Ketebalan 8 cm, sarung sudah dicuci dan bisa dilepas pakai resleting.', 175000, null, 'Asrama Putri', '6281234567006', 'Tersedia', now() - interval '1 day'),
  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', 'Buku Algoritma dan Pemrograman Dasar', 'Tukar', 'Buku Kuliah', 'Sistem Informasi', 'Baik', 'Isi rapi dan lengkap. Ingin ditukar dengan buku basis data atau jaringan komputer.', null, 'Buku Sistem Basis Data atau Jaringan Komputer', 'Area Kampus Timur', '6281234567001', 'Tersedia', now() - interval '1 day 2 hours'),
  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111102', 'Meja Belajar Lipat Portable', 'Jual', 'Perabot Kos', 'Umum', 'Seperti baru', 'Ada lubang tempat kabel dan slot tablet. Ukuran cukup untuk laptop 15 inch plus buku catatan.', 48000, null, 'Kos Sekitar Gerbang Utama', '6281234567002', 'Tersedia', now() - interval '1 day 5 hours'),
  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111103', 'Lampu Meja Belajar LED Jepit', 'Jual', 'Elektronik', 'Umum', 'Baik', 'Tiga mode warna cahaya, kabel USB masih normal tanpa sambungan.', 40000, null, 'Asrama Putra', '6281234567003', 'Tersedia', now() - interval '2 days'),
  ('22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111104', 'Rice Cooker Mini 0.8 Liter', 'Jual', 'Elektronik', 'Umum', 'Baik', 'Pas untuk anak kos 1-2 orang. Panci ada sedikit bekas sendok nasi tapi tidak lengket.', 115000, null, 'Kos Melati', '6281234567004', 'Tersedia', now() - interval '2 days 4 hours'),
  ('22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111105', 'Kemeja Putih Lengan Panjang Size M', 'Tukar', 'Pakaian & Perlengkapan', 'PKKMB / Sidang', 'Seperti baru', 'Dipakai dua kali waktu acara kampus. Mau tukar dengan ukuran L atau buku catatan tebal.', null, 'Kemeja putih ukuran L', 'Area Kampus Barat', '6281234567005', 'Tersedia', now() - interval '2 days 8 hours'),
  ('22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111106', 'Buku Akuntansi Pengantar 1', 'Jual', 'Buku Kuliah', 'Akuntansi / Ekonomi', 'Baik', 'Stabilo tipis di beberapa definisi penting. Sampul sudah dilapisi plastik bening.', 65000, null, 'Asrama Putri', '6281234567006', 'Tersedia', now() - interval '3 days'),
  ('22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111101', 'Mouse Wireless Logitech M185', 'Jual', 'Elektronik', 'Umum', 'Baik', 'Receiver USB masih ada, scroll normal dan responsif.', 80000, null, 'Area Kampus Timur', '6281234567001', 'Tersedia', now() - interval '3 days 6 hours'),
  ('22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111102', 'Kacamata Safety Laboratorium Bening', 'Tukar', 'Alat Tulis & Lab', 'Kimia / Biologi', 'Seperti baru', 'Bebas gores. Tukar dengan penggaris besi 30 cm plus buku catatan A5.', null, 'Penggaris besi 30 cm + buku catatan', 'Kos Sekitar Gerbang Utama', '6281234567002', 'Tersedia', now() - interval '4 days'),
  ('22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111103', 'Helm Half Face SNI Warna Hitam Doff', 'Jual', 'Transportasi & Harian', 'Umum', 'Cacat ringan', 'Ada lecet kecil di sisi samping, kaca visor bening baru diganti bulan lalu.', 120000, null, 'Asrama Putra', '6281234567003', 'Tersedia', now() - interval '4 days 10 hours'),
  ('22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111104', 'Gantungan Baju Standing Besi', 'Jual', 'Perabot Kos', 'Umum', 'Baik', 'Bisa dibongkar pasang, kuat untuk jaket dan kemeja kuliah. Baut lengkap.', 70000, null, 'Kos Melati', '6281234567004', 'Tersedia', now() - interval '5 days'),
  ('22222222-2222-4222-8222-222222222217', '11111111-1111-4111-8111-111111111105', 'Buku Manajemen Proyek Sistem Informasi', 'Jual', 'Buku Kuliah', 'Manajemen Proyek / SI', 'Seperti baru', 'Kondisi mulus tanpa coretan. Cocok untuk referensi tugas kelompok dan ujian.', 90000, null, 'Area Kampus Barat', '6281234567005', 'Tersedia', now() - interval '5 days 12 hours'),
  ('22222222-2222-4222-8222-222222222218', '11111111-1111-4111-8111-111111111106', 'Setrika Listrik Philips Klasik', 'Jual', 'Elektronik', 'Umum', 'Baik', 'Panas merata, kabel tidak terkelupas. Dijual karena kamar kos sudah disediakan fasilitas.', 105000, null, 'Asrama Putri', '6281234567006', 'Tersedia', now() - interval '6 days'),
  ('22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111101', 'Tas Ransel Laptop 15.6 Inch Abu-abu', 'Jual', 'Pakaian & Perlengkapan', 'Umum', 'Baik', 'Resleting lancar, busa punggung masih tebal. Muat laptop, charger, dan 3 buku tebal.', 95000, null, 'Area Kampus Timur', '6281234567001', 'Tersedia', now() - interval '6 days 18 hours'),
  ('22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111102', 'Stand Laptop Aluminium Lipat', 'Jual', 'Elektronik', 'Umum', 'Seperti baru', 'Ringan dan mudah dibawa ke perpustakaan. Lengkap dengan sarung kain.', 60000, null, 'Kos Sekitar Gerbang Utama', '6281234567002', 'Tersedia', now() - interval '7 days'),
  ('22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111103', 'Papan Klip A4 dan Set Spidol Papan Tulis', 'Tukar', 'Alat Tulis & Lab', 'Umum', 'Baik', 'Papan klip kayu kokoh dan 3 spidol masih penuh tinta. Tukar dengan binder B5.', null, 'Binder B5 bekas layak pakai', 'Asrama Putra', '6281234567003', 'Tersedia', now() - interval '8 days'),
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111104', 'Kamus Istilah Ekonomi dan Bisnis', 'Jual', 'Buku Kuliah', 'Manajemen / Ekonomi', 'Cacat berat', 'Sampul depan ada bekas lipatan dalam dan tepi kertas agak menguning, tetapi seluruh teks masih terbaca jelas.', 25000, null, 'Kos Melati', '6281234567004', 'Tersedia', now() - interval '9 days'),
  ('22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111105', 'Dispenser Galon Meja Non-Pemanas', 'Jual', 'Perabot Kos', 'Umum', 'Baik', 'Keran tidak bocor, mudah dibersihkan. Praktis untuk kamar kos sempit.', 35000, null, 'Area Kampus Barat', '6281234567005', 'Terjual', now() - interval '10 days'),
  ('22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', 'Buku Statistika Terapan untuk Penelitian', 'Jual', 'Buku Kuliah', 'Metodologi Penelitian', 'Seperti baru', 'Sudah terjual ke mahasiswa tingkat akhir. Contoh barang berstatus terjual untuk uji ulasan.', 75000, null, 'Asrama Putri', '6281234567006', 'Terjual', now() - interval '12 days')
on conflict (id) do nothing;

insert into public.foto_barang (id, barang_id, url_foto, urutan) values
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', '/contoh/01-buku-kalkulus.jpg', 1),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202', '/contoh/02-kalkulator-casio.jpg', 1),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222203', '/contoh/03-jas-laboratorium.jpg', 1),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222204', '/contoh/04-kipas-angin.jpg', 1),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205', '/contoh/05-rak-buku.jpg', 1),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222206', '/contoh/06-kasur-lipat.jpg', 1),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222207', '/contoh/07-buku-algoritma.jpg', 1),
  ('33333333-3333-4333-8333-333333333308', '22222222-2222-4222-8222-222222222208', '/contoh/08-meja-lipat.jpg', 1),
  ('33333333-3333-4333-8333-333333333309', '22222222-2222-4222-8222-222222222209', '/contoh/09-lampu-belajar.jpg', 1),
  ('33333333-3333-4333-8333-333333333310', '22222222-2222-4222-8222-222222222210', '/contoh/10-rice-cooker.jpg', 1),
  ('33333333-3333-4333-8333-333333333311', '22222222-2222-4222-8222-222222222211', '/contoh/11-kemeja-putih.jpg', 1),
  ('33333333-3333-4333-8333-333333333312', '22222222-2222-4222-8222-222222222212', '/contoh/12-buku-akuntansi.jpg', 1),
  ('33333333-3333-4333-8333-333333333313', '22222222-2222-4222-8222-222222222213', '/contoh/13-mouse-wireless.jpg', 1),
  ('33333333-3333-4333-8333-333333333314', '22222222-2222-4222-8222-222222222214', '/contoh/14-kacamata-safety.jpg', 1),
  ('33333333-3333-4333-8333-333333333315', '22222222-2222-4222-8222-222222222215', '/contoh/15-helm-hitam.jpg', 1),
  ('33333333-3333-4333-8333-333333333316', '22222222-2222-4222-8222-222222222216', '/contoh/16-gantungan-baju.jpg', 1),
  ('33333333-3333-4333-8333-333333333317', '22222222-2222-4222-8222-222222222217', '/contoh/17-buku-manajemen-proyek.jpg', 1),
  ('33333333-3333-4333-8333-333333333318', '22222222-2222-4222-8222-222222222218', '/contoh/18-setrika-listrik.jpg', 1),
  ('33333333-3333-4333-8333-333333333319', '22222222-2222-4222-8222-222222222219', '/contoh/19-tas-ransel.jpg', 1),
  ('33333333-3333-4333-8333-333333333320', '22222222-2222-4222-8222-222222222220', '/contoh/20-stand-laptop.jpg', 1),
  ('33333333-3333-4333-8333-333333333321', '22222222-2222-4222-8222-222222222221', '/contoh/21-papan-klip.jpg', 1),
  ('33333333-3333-4333-8333-333333333322', '22222222-2222-4222-8222-222222222222', '/contoh/22-kamus-ekonomi.jpg', 1),
  ('33333333-3333-4333-8333-333333333323', '22222222-2222-4222-8222-222222222223', '/contoh/23-dispenser-galon.jpg', 1),
  ('33333333-3333-4333-8333-333333333324', '22222222-2222-4222-8222-222222222224', '/contoh/24-buku-statistika.jpg', 1)
on conflict (id) do nothing;

-- Contoh ulasan untuk barang yang sudah terjual
insert into public.ulasan (id, barang_id, penjual_id, pembeli_id, rating, komentar) values
  ('44444444-4444-4444-8444-444444444401', '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111105', '11111111-1111-4111-8111-111111111101', 5, 'Ketemu tepat waktu di depan perpustakaan, kondisi dispenser sesuai deskripsi.'),
  ('44444444-4444-4444-8444-444444444402', '22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', '11111111-1111-4111-8111-111111111102', 4, 'Buku bersih dan cepat dibalas lewat WhatsApp.')
on conflict (id) do nothing;

-- Contoh papan "Dicari"
insert into public.permintaan_dicari (id, pengguna_id, judul, kategori, deskripsi, anggaran_maks, area) values
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Dicari Jas Laboratorium Ukuran XL', 'Alat Tulis & Lab', 'Butuh untuk praktikum minggu depan, tidak apa-apa bekas asal masih bersih.', 60000, 'Area Kampus Timur'),
  ('55555555-5555-4555-8555-555555555502', '11111111-1111-4111-8111-111111111104', 'Dicari Buku Sistem Basis Data', 'Buku Kuliah', 'Untuk mata kuliah semester 3. Boleh beli atau tukar dengan buku pengantar manajemen.', 75000, 'Kos Melati')
on conflict (id) do nothing;

insert into public.tanggapan_dicari (id, permintaan_id, pengguna_id, pesan, kontak_wa) values
  ('66666666-6666-4666-8666-666666666601', '55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111103', 'Saya punya ukuran L yang potongannya agak longgar, bisa dicek dulu di lobi gedung.', '6281234567003')
on conflict (id) do nothing;
