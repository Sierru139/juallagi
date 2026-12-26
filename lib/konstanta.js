// Konstanta aplikasi JualLagi yang dipakai bersama oleh server dan klien.

export const NAMA_MEREK = "JualLagi";
export const SLOGAN = "[ISI SLOGAN]";

export const DAFTAR_KATEGORI = [
  "Buku Kuliah",
  "Alat Tulis & Lab",
  "Elektronik",
  "Perabot Kos",
  "Pakaian & Perlengkapan",
  "Transportasi & Harian",
];

export const DAFTAR_KONDISI = [
  "Seperti baru",
  "Baik",
  "Cacat ringan",
  "Cacat berat",
];

export const DAFTAR_JENIS = ["Jual", "Tukar"];

export const DAFTAR_AREA = [
  "Area Kampus Timur",
  "Area Kampus Barat",
  "Kos Sekitar Gerbang Utama",
  "Asrama Putra",
  "Asrama Putri",
  "Kos Melati",
  "Area Lainnya",
];

export const DAFTAR_MINAT = ["Membeli", "Menjual", "Tukar barang", "Semua"];

export const DAFTAR_ALASAN_LAPOR = [
  "Barang terlarang",
  "Dugaan penipuan",
  "Foto atau deskripsi tidak sesuai",
  "Harga atau informasi menyesatkan",
  "Perilaku tidak sopan",
  "Lainnya",
];

export const TITIK_TEMU_AMAN = [
  "Lobi perpustakaan pusat saat jam operasional",
  "Halaman depan gedung rektorat atau pos satpam utama",
  "Kantin kampus saat jam ramai",
  "[ISI nama titik temu aman spesifik kampus Anda]",
];

export const DAFTAR_BARANG_TERLARANG = [
  "Senjata tajam, bahan peledak, atau benda berbahaya",
  "Obat-obatan terlarang, rokok, vape, dan minuman beralkohol",
  "Akun digital bajakan, kunci jawaban ujian, atau jasa joki tugas",
  "Barang hasil curian atau barang yang tidak jelas kepemilikannya",
  "Hewan hidup dan makanan cepat basi tanpa izin",
];

export const BATAS_FOTO_MIN = 1;
export const BATAS_FOTO_MAKS = 4;
export const UKURAN_FOTO_MAKS_BYTE = 2 * 1024 * 1024; // 2 MB setelah kompresi
export const LEBAR_FOTO_MAKS_PIKSEL = 800;
export const TIPE_FOTO_DIIZINKAN = ["image/jpeg", "image/png", "image/webp"];

export const NAMA_COOKIE_SESI = "juallagi_sesi";
export const NAMA_COOKIE_ADMIN = "juallagi_admin";
