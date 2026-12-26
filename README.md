# JualLagi — Prototipe Website Jual-Beli & Tukar Barang Bekas Mahasiswa

Prototipe website untuk tugas akhir **Manajemen Proyek (Project Venture Challenge, tema Student Startup)**.
**Slogan:** [ISI SLOGAN]
**Masalah yang dijawab (R1–R10):** [ISI tiga masalah teratas dari wawancara R1 sampai R10]

> Website ini adalah **prototipe validasi ide**, bukan produk produksi. Semua data disimpan di server Supabase dan akun bersifat **simulasi tanpa kata sandi**.

## Pustaka yang Digunakan (Minimal)

| Pustaka | Alasan |
| --- | --- |
| `next` | Framework React dengan App Router, Server Components, API routes, dan `next/font`. |
| `react` / `react-dom` | Pustaka antarmuka dasar yang dibutuhkan Next.js. |
| `@supabase/supabase-js` | Klien server untuk mengakses database Postgres dan Storage Supabase (tanpa Supabase Auth). |

Fitur lain (kompresi gambar 800 px, cookie sesi bertanda tangan HMAC-SHA256, perbandingan aman `ADMIN_KEY`, CSV export, dan CSS Modules) dibuat memakai API bawaan browser dan Node.js tanpa pustaka tambahan.

## 1. Langkah Persiapan Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor**, jalankan seluruh isi berkas `supabase/schema.sql`.
   - Semua tabel mengaktifkan **Row Level Security (RLS)** tanpa kebijakan publik.
   - Semua akses dilakukan lewat server Next.js memakai `SUPABASE_SERVICE_ROLE_KEY`.
3. Jalankan seluruh isi berkas `supabase/seed.sql` di **SQL Editor** untuk mengisi 24 barang contoh dari 6 penjual fiktif, 2 ulasan, dan 2 permintaan papan "Dicari".
4. Buka menu **Storage**, buat bucket baru bernama **`foto-barang`** dan aktifkan opsi **Public bucket** (hanya untuk membaca URL gambar; unggah dan hapus tetap dikendalikan oleh server).
5. Buka **Project Settings → API**, salin:
   - `Project URL` → untuk `SUPABASE_URL`
   - `service_role` secret key → untuk `SUPABASE_SERVICE_ROLE_KEY` (jangan pernah ditaruh di kode atau browser!)

## 2. Environment Variable

Salin berkas `.env.example` menjadi `.env.local` dan isi nilainya:

```env
SUPABASE_URL=https://proyek-anda.supabase.co
SUPABASE_SERVICE_ROLE_KEY=kunci-service-role-rahasia-anda
SUPABASE_BUCKET_FOTO=foto-barang
SESSION_SECRET=string-acak-minimal-32-karakter
ADMIN_KEY=kunci-admin-rahasia-anda
```

## 3. Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

Untuk memastikan build produksi aman:

```bash
npm run build
npm run start
```

## 4. Deploy ke Vercel

1. Unggah proyek ke repositori GitHub (pastikan `.env.local` tidak ikut terunggah karena sudah ada di `.gitignore`).
2. Masuk ke [Vercel](https://vercel.com) → **Add New Project** → pilih repositori JualLagi.
3. Di bagian **Environment Variables**, tambahkan kelima variabel yang sama seperti `.env.local`.
4. Klik **Deploy**.

## 5. Daftar Berkas Foto Contoh di `public/contoh/`

Letakkan foto asli di folder `public/contoh/` dengan nama berkas berikut. Jika foto belum ada, website otomatis menampilkan kotak polos bertulisan nama barang.

1. `01-buku-kalkulus.jpg`
2. `02-kalkulator-casio.jpg`
3. `03-jas-laboratorium.jpg`
4. `04-kipas-angin.jpg`
5. `05-rak-buku.jpg`
6. `06-kasur-lipat.jpg`
7. `07-buku-algoritma.jpg`
8. `08-meja-lipat.jpg`
9. `09-lampu-belajar.jpg`
10. `10-rice-cooker.jpg`
11. `11-kemeja-putih.jpg`
12. `12-buku-akuntansi.jpg`
13. `13-mouse-wireless.jpg`
14. `14-kacamata-safety.jpg`
15. `15-helm-hitam.jpg`
16. `16-gantungan-baju.jpg`
17. `17-buku-manajemen-proyek.jpg`
18. `18-setrika-listrik.jpg`
19. `19-tas-ransel.jpg`
20. `20-stand-laptop.jpg`
21. `21-papan-klip.jpg`
22. `22-kamus-ekonomi.jpg`
23. `23-dispenser-galon.jpg`
24. `24-buku-statistika.jpg`
