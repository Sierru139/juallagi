import {
  BATAS_FOTO_MAKS,
  DAFTAR_AREA,
  DAFTAR_JENIS,
  DAFTAR_KATEGORI,
  DAFTAR_KONDISI,
  DAFTAR_MINAT,
  TIPE_FOTO_DIIZINKAN,
  UKURAN_FOTO_MAKS_BYTE,
} from "./konstanta";
import { bersihkanNomorWhatsApp } from "./format";

// Kumpulan fungsi validasi server. Satu fungsi memeriksa satu jenis masukan.

function rapikanTeks(nilai) {
  if (typeof nilai !== "string") return "";
  return nilai.trim();
}

export function validasiEmail(email) {
  const bersih = rapikanTeks(email).toLowerCase();
  const pola = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pola.test(bersih) && bersih.length >= 5 && bersih.length <= 120;
}

export function validasiMasukSimulasi(data) {
  const nama = rapikanTeks(data?.nama);
  const email = rapikanTeks(data?.email_kampus).toLowerCase();
  const whatsappRaw = rapikanTeks(data?.whatsapp);
  const whatsapp = whatsappRaw ? bersihkanNomorWhatsApp(whatsappRaw) : null;

  if (nama.length < 2 || nama.length > 80) {
    return { valid: false, pesan: "Nama harus berisi 2 sampai 80 karakter." };
  }
  if (!validasiEmail(email)) {
    return { valid: false, pesan: "Format email kampus tidak valid." };
  }
  if (whatsapp && (whatsapp.length < 8 || whatsapp.length > 20)) {
    return { valid: false, pesan: "Nomor WhatsApp harus berisi 8 sampai 20 digit angka." };
  }

  return {
    valid: true,
    data: {
      nama,
      email_kampus: email,
      whatsapp,
      terverifikasi_simulasi: email.endsWith(".ac.id"),
    },
  };
}

export function validasiDaftarTunggu(data) {
  const nama = rapikanTeks(data?.nama);
  const email = rapikanTeks(data?.email_kampus).toLowerCase();
  const fakultas = rapikanTeks(data?.fakultas);
  const minat = rapikanTeks(data?.minat);

  if (nama.length < 2 || nama.length > 80) {
    return { valid: false, pesan: "Nama harus berisi 2 sampai 80 karakter." };
  }
  if (!validasiEmail(email)) {
    return { valid: false, pesan: "Format email kampus tidak valid." };
  }
  if (fakultas.length < 2 || fakultas.length > 80) {
    return { valid: false, pesan: "Fakultas harus berisi 2 sampai 80 karakter." };
  }
  if (!DAFTAR_MINAT.includes(minat)) {
    return { valid: false, pesan: "Pilih minat yang tersedia." };
  }

  return {
    valid: true,
    data: { nama, email_kampus: email, fakultas, minat },
  };
}

export function validasiBarang(data) {
  const judul = rapikanTeks(data?.judul);
  const jenis = rapikanTeks(data?.jenis);
  const kategori = rapikanTeks(data?.kategori);
  const mataKuliah = rapikanTeks(data?.mata_kuliah_jurusan);
  const kondisi = rapikanTeks(data?.kondisi);
  const deskripsi = rapikanTeks(data?.deskripsi);
  const area = rapikanTeks(data?.area);
  const dicariTukar = rapikanTeks(data?.dicari_tukar);
  const whatsappRaw = rapikanTeks(data?.whatsapp_kontak);
  const whatsappKontak = whatsappRaw ? bersihkanNomorWhatsApp(whatsappRaw) : null;

  if (judul.length < 3 || judul.length > 100) {
    return { valid: false, pesan: "Judul barang harus 3 sampai 100 karakter." };
  }
  if (!DAFTAR_JENIS.includes(jenis)) {
    return { valid: false, pesan: "Jenis harus Jual atau Tukar." };
  }
  if (!DAFTAR_KATEGORI.includes(kategori)) {
    return { valid: false, pesan: "Kategori barang tidak valid." };
  }
  if (mataKuliah.length > 100) {
    return { valid: false, pesan: "Mata kuliah atau jurusan maksimal 100 karakter." };
  }
  if (!DAFTAR_KONDISI.includes(kondisi)) {
    return { valid: false, pesan: "Pilih kondisi barang yang tersedia." };
  }
  if (deskripsi.length < 10 || deskripsi.length > 1500) {
    return { valid: false, pesan: "Deskripsi harus 10 sampai 1500 karakter." };
  }
  if (!DAFTAR_AREA.includes(area)) {
    return { valid: false, pesan: "Pilih area kampus atau kos yang tersedia." };
  }
  if (whatsappKontak && (whatsappKontak.length < 8 || whatsappKontak.length > 20)) {
    return { valid: false, pesan: "Nomor WhatsApp harus berisi 8 sampai 20 digit angka." };
  }

  let harga = null;
  if (jenis === "Jual") {
    const nilaiHarga = Number(data?.harga);
    if (
      data?.harga === "" ||
      data?.harga === null ||
      data?.harga === undefined ||
      Number.isNaN(nilaiHarga) ||
      !Number.isInteger(nilaiHarga) ||
      nilaiHarga < 0
    ) {
      return { valid: false, pesan: "Harga harus berupa bilangan bulat dan tidak boleh negatif." };
    }
    if (nilaiHarga > 100000000) {
      return { valid: false, pesan: "Harga terlalu besar untuk barang mahasiswa." };
    }
    harga = nilaiHarga;
  } else {
    if (dicariTukar.length < 3 || dicariTukar.length > 200) {
      return {
        valid: false,
        pesan: "Tuliskan barang yang dicari untuk tukar (3 sampai 200 karakter).",
      };
    }
  }

  return {
    valid: true,
    data: {
      judul,
      jenis,
      kategori,
      mata_kuliah_jurusan: mataKuliah,
      kondisi,
      deskripsi,
      harga,
      dicari_tukar: jenis === "Tukar" ? dicariTukar : null,
      area,
      whatsapp_kontak: whatsappKontak,
    },
  };
}

export function validasiFileFoto(file, urutan) {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { valid: false, pesan: "Berkas foto tidak ditemukan." };
  }
  if (!TIPE_FOTO_DIIZINKAN.includes(file.type)) {
    return { valid: false, pesan: "Format foto harus JPG, PNG, atau WebP." };
  }
  if (file.size <= 0 || file.size > UKURAN_FOTO_MAKS_BYTE) {
    return { valid: false, pesan: "Ukuran foto maksimal 2 MB setelah dikompres." };
  }
  const angkaUrutan = Number(urutan);
  if (!Number.isInteger(angkaUrutan) || angkaUrutan < 1 || angkaUrutan > BATAS_FOTO_MAKS) {
    return { valid: false, pesan: `Nomor urut foto harus antara 1 dan ${BATAS_FOTO_MAKS}.` };
  }
  return { valid: true, urutan: angkaUrutan };
}

export function validasiPermintaanDicari(data) {
  const judul = rapikanTeks(data?.judul);
  const kategori = rapikanTeks(data?.kategori);
  const deskripsi = rapikanTeks(data?.deskripsi);
  const area = rapikanTeks(data?.area);
  const anggaranRaw = data?.anggaran_maks;

  if (judul.length < 3 || judul.length > 100) {
    return { valid: false, pesan: "Judul permintaan harus 3 sampai 100 karakter." };
  }
  if (!DAFTAR_KATEGORI.includes(kategori)) {
    return { valid: false, pesan: "Kategori tidak valid." };
  }
  if (deskripsi.length < 5 || deskripsi.length > 800) {
    return { valid: false, pesan: "Deskripsi harus 5 sampai 800 karakter." };
  }
  if (!DAFTAR_AREA.includes(area)) {
    return { valid: false, pesan: "Area tidak valid." };
  }

  let anggaranMaks = null;
  if (anggaranRaw !== "" && anggaranRaw !== null && anggaranRaw !== undefined) {
    const angka = Number(anggaranRaw);
    if (Number.isNaN(angka) || !Number.isInteger(angka) || angka < 0) {
      return { valid: false, pesan: "Anggaran maksimal tidak boleh negatif." };
    }
    anggaranMaks = angka;
  }

  return {
    valid: true,
    data: { judul, kategori, deskripsi, anggaran_maks: anggaranMaks, area },
  };
}

export function validasiTanggapanDicari(data) {
  const pesan = rapikanTeks(data?.pesan);
  const waRaw = rapikanTeks(data?.kontak_wa);
  const kontakWa = waRaw ? bersihkanNomorWhatsApp(waRaw) : null;

  if (pesan.length < 3 || pesan.length > 600) {
    return { valid: false, pesan: "Tanggapan harus 3 sampai 600 karakter." };
  }
  if (kontakWa && (kontakWa.length < 8 || kontakWa.length > 20)) {
    return { valid: false, pesan: "Nomor WhatsApp harus berisi 8 sampai 20 digit angka." };
  }
  return { valid: true, data: { pesan, kontak_wa: kontakWa } };
}

export function validasiTawaranTukar(data) {
  const barangDitawarkan = rapikanTeks(data?.barang_ditawarkan);
  const pesan = rapikanTeks(data?.pesan);

  if (barangDitawarkan.length < 3 || barangDitawarkan.length > 200) {
    return { valid: false, pesan: "Nama barang yang ditawarkan harus 3 sampai 200 karakter." };
  }
  if (pesan.length < 3 || pesan.length > 600) {
    return { valid: false, pesan: "Pesan penawaran harus 3 sampai 600 karakter." };
  }
  return { valid: true, data: { barang_ditawarkan: barangDitawarkan, pesan } };
}

export function validasiUlasan(data) {
  const rating = Number(data?.rating);
  const komentar = rapikanTeks(data?.komentar);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { valid: false, pesan: "Rating harus berupa angka bulat 1 sampai 5." };
  }
  if (komentar.length < 3 || komentar.length > 400) {
    return { valid: false, pesan: "Ulasan singkat harus 3 sampai 400 karakter." };
  }
  return { valid: true, data: { rating, komentar } };
}

export function validasiLaporan(data) {
  const jenisTarget = rapikanTeks(data?.jenis_target);
  const targetId = rapikanTeks(data?.target_id);
  const namaTarget = rapikanTeks(data?.nama_target);
  const pelaporNama = rapikanTeks(data?.pelapor_nama);
  const pelaporEmail = rapikanTeks(data?.pelapor_email).toLowerCase();
  const alasan = rapikanTeks(data?.alasan);
  const keterangan = rapikanTeks(data?.keterangan);

  if (!["Barang", "Pengguna"].includes(jenisTarget)) {
    return { valid: false, pesan: "Jenis laporan harus Barang atau Pengguna." };
  }
  if (targetId.length < 1 || targetId.length > 120) {
    return { valid: false, pesan: "Identitas target laporan tidak valid." };
  }
  if (namaTarget.length < 1 || namaTarget.length > 120) {
    return { valid: false, pesan: "Nama target laporan wajib diisi." };
  }
  if (pelaporNama.length < 2 || pelaporNama.length > 80) {
    return { valid: false, pesan: "Nama pelapor harus 2 sampai 80 karakter." };
  }
  if (!validasiEmail(pelaporEmail)) {
    return { valid: false, pesan: "Format email pelapor tidak valid." };
  }
  if (alasan.length < 3 || alasan.length > 100) {
    return { valid: false, pesan: "Pilih atau isi alasan laporan." };
  }
  if (keterangan.length < 5 || keterangan.length > 800) {
    return { valid: false, pesan: "Keterangan laporan harus 5 sampai 800 karakter." };
  }

  return {
    valid: true,
    data: {
      jenis_target: jenisTarget,
      target_id: targetId,
      nama_target: namaTarget,
      pelapor_nama: pelaporNama,
      pelapor_email: pelaporEmail,
      alasan,
      keterangan,
    },
  };
}
