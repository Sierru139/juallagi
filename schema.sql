-- Skema Database JualLagi (Prototipe)
-- Semua tabel mengaktifkan Row Level Security (RLS) TANPA kebijakan akses publik.
-- Semua akses dilakukan lewat server Next.js menggunakan SUPABASE_SERVICE_ROLE_KEY.

create extension if not exists pgcrypto;

-- 1. Pengguna (akun simulasi tanpa kata sandi)
create table if not exists public.pengguna (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 2 and 80),
  email_kampus text not null unique check (char_length(email_kampus) between 5 and 120),
  whatsapp text check (whatsapp is null or char_length(whatsapp) between 8 and 20),
  terverifikasi_simulasi boolean not null default false,
  dibuat_pada timestamptz not null default now()
);

-- 2. Barang jual atau tukar
create table if not exists public.barang (
  id uuid primary key default gen_random_uuid(),
  penjual_id uuid not null references public.pengguna(id) on delete cascade,
  judul text not null check (char_length(judul) between 3 and 100),
  jenis text not null check (jenis in ('Jual', 'Tukar')),
  kategori text not null check (char_length(kategori) between 2 and 50),
  mata_kuliah_jurusan text not null default '' check (char_length(mata_kuliah_jurusan) <= 100),
  kondisi text not null check (kondisi in ('Seperti baru', 'Baik', 'Cacat ringan', 'Cacat berat')),
  deskripsi text not null check (char_length(deskripsi) between 10 and 1500),
  harga integer check (harga is null or harga >= 0),
  dicari_tukar text check (dicari_tukar is null or char_length(dicari_tukar) <= 200),
  area text not null check (char_length(area) between 2 and 80),
  whatsapp_kontak text check (whatsapp_kontak is null or char_length(whatsapp_kontak) between 8 and 20),
  status text not null default 'Tersedia' check (status in ('Tersedia', 'Terjual')),
  dibuat_pada timestamptz not null default now()
);

create index if not exists idx_barang_dibuat_pada on public.barang(dibuat_pada desc);
create index if not exists idx_barang_kategori on public.barang(kategori);
create index if not exists idx_barang_status on public.barang(status);
create index if not exists idx_barang_penjual on public.barang(penjual_id);

-- 3. Foto barang (1 sampai 4 foto per barang)
create table if not exists public.foto_barang (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid not null references public.barang(id) on delete cascade,
  url_foto text not null check (char_length(url_foto) between 3 and 500),
  path_storage text,
  urutan integer not null default 1 check (urutan between 1 and 4),
  dibuat_pada timestamptz not null default now()
);

create index if not exists idx_foto_barang_id on public.foto_barang(barang_id, urutan asc);

-- 4. Daftar tunggu validasi ide
create table if not exists public.daftar_tunggu (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 2 and 80),
  email_kampus text not null unique check (char_length(email_kampus) between 5 and 120),
  fakultas text not null check (char_length(fakultas) between 2 and 80),
  minat text not null check (minat in ('Membeli', 'Menjual', 'Tukar barang', 'Semua')),
  dibuat_pada timestamptz not null default now()
);

-- 5. Papan "Dicari"
create table if not exists public.permintaan_dicari (
  id uuid primary key default gen_random_uuid(),
  pengguna_id uuid not null references public.pengguna(id) on delete cascade,
  judul text not null check (char_length(judul) between 3 and 100),
  kategori text not null check (char_length(kategori) between 2 and 50),
  deskripsi text not null check (char_length(deskripsi) between 5 and 800),
  anggaran_maks integer check (anggaran_maks is null or anggaran_maks >= 0),
  area text not null check (char_length(area) between 2 and 80),
  dibuat_pada timestamptz not null default now()
);

-- 6. Tanggapan pada papan "Dicari"
create table if not exists public.tanggapan_dicari (
  id uuid primary key default gen_random_uuid(),
  permintaan_id uuid not null references public.permintaan_dicari(id) on delete cascade,
  pengguna_id uuid not null references public.pengguna(id) on delete cascade,
  pesan text not null check (char_length(pesan) between 3 and 600),
  kontak_wa text check (kontak_wa is null or char_length(kontak_wa) between 8 and 20),
  dibuat_pada timestamptz not null default now()
);

-- 7. Tawaran tukar untuk barang
create table if not exists public.tawaran_tukar (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid not null references public.barang(id) on delete cascade,
  penawar_id uuid not null references public.pengguna(id) on delete cascade,
  barang_ditawarkan text not null check (char_length(barang_ditawarkan) between 3 and 200),
  pesan text not null check (char_length(pesan) between 3 and 600),
  dibuat_pada timestamptz not null default now()
);

-- 8. Ulasan setelah barang terjual (pembeli simulasi)
create table if not exists public.ulasan (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid not null references public.barang(id) on delete cascade,
  penjual_id uuid not null references public.pengguna(id) on delete cascade,
  pembeli_id uuid not null references public.pengguna(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  komentar text not null check (char_length(komentar) between 3 and 400),
  dibuat_pada timestamptz not null default now(),
  unique (barang_id, pembeli_id)
);

-- 9. Laporan moderasi (barang atau pengguna)
create table if not exists public.laporan (
  id uuid primary key default gen_random_uuid(),
  jenis_target text not null check (jenis_target in ('Barang', 'Pengguna')),
  target_id text not null check (char_length(target_id) between 1 and 120),
  nama_target text not null check (char_length(nama_target) between 1 and 120),
  pelapor_nama text not null check (char_length(pelapor_nama) between 2 and 80),
  pelapor_email text not null check (char_length(pelapor_email) between 5 and 120),
  alasan text not null check (char_length(alasan) between 3 and 100),
  keterangan text not null check (char_length(keterangan) between 5 and 800),
  status text not null default 'Baru' check (status in ('Baru', 'Ditinjau', 'Selesai')),
  dibuat_pada timestamptz not null default now()
);

-- Aktifkan Row Level Security (RLS) di SEMUA tabel
-- Tanpa kebijakan (policy) untuk peran anon maupun authenticated, akses publik otomatis ditolak.
alter table public.pengguna enable row level security;
alter table public.barang enable row level security;
alter table public.foto_barang enable row level security;
alter table public.daftar_tunggu enable row level security;
alter table public.permintaan_dicari enable row level security;
alter table public.tanggapan_dicari enable row level security;
alter table public.tawaran_tukar enable row level security;
alter table public.ulasan enable row level security;
alter table public.laporan enable row level security;

-- Catatan Storage Bucket:
-- Buat bucket publik-baca bernama "foto-barang" di Supabase Storage (atau lewat SQL editor),
-- tanpa policy insert/update/delete untuk anon/authenticated karena unggah foto dilakukan lewat server.
