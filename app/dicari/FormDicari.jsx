"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DAFTAR_AREA, DAFTAR_KATEGORI } from "@/lib/konstanta";

export default function FormDicari({ sudahMasuk }) {
  const router = useRouter();
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(DAFTAR_KATEGORI[0]);
  const [area, setArea] = useState(DAFTAR_AREA[0]);
  const [anggaranMaks, setAnggaranMaks] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  if (!sudahMasuk) {
    return (
      <div className="panel-kertas">
        <p style={{ marginTop: 0 }}>
          Masuk ke akun simulasi untuk menempelkan barang yang sedang Anda cari.
        </p>
        <Link href="/masuk" className="tombol tombol-utama">
          Masuk Akun Simulasi
        </Link>
      </div>
    );
  }

  async function kirimPermintaan(event) {
    event.preventDefault();
    setPesanSukses("");
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch("/api/dicari", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          kategori,
          area,
          anggaran_maks: anggaranMaks === "" ? null : Number(anggaranMaks),
          deskripsi,
        }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengirim permintaan.");
        return;
      }

      setPesanSukses(hasil.pesan);
      setJudul("");
      setAnggaranMaks("");
      setDeskripsi("");
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={kirimPermintaan} className="panel-kertas">
      <div className="bidang-form">
        <label htmlFor="dc-judul">Barang yang dicari</label>
        <input
          id="dc-judul"
          type="text"
          className="input"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Contoh: Dicari Kalkulator Ilmiah Casio"
          required
          minLength={3}
          maxLength={100}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="dc-kategori">Kategori</label>
        <select
          id="dc-kategori"
          className="select"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
        >
          {DAFTAR_KATEGORI.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="dc-area">Area</label>
        <select
          id="dc-area"
          className="select"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        >
          {DAFTAR_AREA.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="dc-anggaran">Anggaran maksimal (opsional, Rp)</label>
        <input
          id="dc-anggaran"
          type="number"
          className="input"
          value={anggaranMaks}
          onChange={(e) => setAnggaranMaks(e.target.value)}
          min="0"
          step="1000"
          placeholder="Contoh: 100000"
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="dc-deskripsi">Keterangan tambahan</label>
        <textarea
          id="dc-deskripsi"
          className="textarea"
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="Sebutkan ukuran, edisi buku, atau tawaran tukar jika ada."
          required
          minLength={5}
          maxLength={800}
        />
      </div>

      {pesanSukses && (
        <div className="pesan-info" role="status">
          {pesanSukses}
        </div>
      )}
      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <button type="submit" className="tombol tombol-utama" disabled={sedangMengirim}>
        {sedangMengirim ? "Mengirim..." : "Tempel Permintaan"}
      </button>
    </form>
  );
}
