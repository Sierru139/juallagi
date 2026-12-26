"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function FormUlasan({ barangId, sudahMasuk, apakahPemilik }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  if (apakahPemilik) return null;

  if (!sudahMasuk) {
    return (
      <div className="pesan-info">
        Barang ini sudah berstatus Terjual.{" "}
        <Link href="/masuk" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
          Masuk sebagai pembeli (simulasi)
        </Link>{" "}
        untuk memberi rating 1–5 dan ulasan singkat.
      </div>
    );
  }

  async function kirimUlasan(event) {
    event.preventDefault();
    setPesanSukses("");
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch(`/api/barang/${barangId}/ulasan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: Number(rating), komentar }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengirim ulasan.");
        return;
      }
      setPesanSukses(hasil.pesan);
      setKomentar("");
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={kirimUlasan} className="panel-kertas" style={{ marginTop: "0.75rem" }}>
      <h3 style={{ marginBottom: "0.5rem" }}>Beri Ulasan Penjual (Pembeli Simulasi)</h3>

      <div className="bidang-form">
        <label htmlFor="ul-rating">Rating (1 sampai 5)</label>
        <select
          id="ul-rating"
          className="select"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
        >
          <option value={5}>5 — Sangat sesuai &amp; tepat waktu</option>
          <option value={4}>4 — Baik</option>
          <option value={3}>3 — Cukup</option>
          <option value={2}>2 — Kurang sesuai</option>
          <option value={1}>1 — Bermasalah</option>
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="ul-komentar">Ulasan singkat</label>
        <textarea
          id="ul-komentar"
          className="textarea"
          value={komentar}
          onChange={(e) => setKomentar(e.target.value)}
          placeholder="Ceritakan pengalaman transaksi Anda secara singkat."
          required
          minLength={3}
          maxLength={400}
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
        {sedangMengirim ? "Menyimpan..." : "Kirim Ulasan"}
      </button>
    </form>
  );
}
