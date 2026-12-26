// Fungsi bantuan format tampilan dan teks.

export function formatRupiah(angka) {
  if (angka === null || angka === undefined || Number.isNaN(Number(angka))) {
    return "Tukar barang";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka));
}

export function formatTanggal(isoString) {
  if (!isoString) return "-";
  const tanggal = new Date(isoString);
  if (Number.isNaN(tanggal.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(tanggal);
}

export function bersihkanNomorWhatsApp(nomor) {
  if (!nomor) return "";
  const hanyaAngka = String(nomor).replace(/\D/g, "");
  if (hanyaAngka.startsWith("0")) {
    return "62" + hanyaAngka.slice(1);
  }
  return hanyaAngka;
}

export function buatTautanWhatsApp(nomor, pesan) {
  const nomorBersih = bersihkanNomorWhatsApp(nomor);
  if (!nomorBersih) return "";
  const teksTerenkode = encodeURIComponent(pesan || "");
  return `https://wa.me/${nomorBersih}?text=${teksTerenkode}`;
}

export function hitungRataRating(daftarUlasan) {
  if (!Array.isArray(daftarUlasan) || daftarUlasan.length === 0) {
    return { rata: null, jumlah: 0 };
  }
  const total = daftarUlasan.reduce((jumlah, item) => jumlah + Number(item.rating || 0), 0);
  const rata = Math.round((total / daftarUlasan.length) * 10) / 10;
  return { rata, jumlah: daftarUlasan.length };
}

export function amankanSelCsv(nilai) {
  const teks = nilai === null || nilai === undefined ? "" : String(nilai);
  const amanRumus = /^[=+\-@\t\r]/.test(teks) ? "'" + teks : teks;
  const dikutip = amanRumus.replace(/"/g, '""');
  return `"${dikutip}"`;
}
