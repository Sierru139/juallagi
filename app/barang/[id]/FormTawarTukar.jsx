"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function FormTawarTukar({ barangId, sudahMasuk, apakahPemilik, terjual }) {
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [barangDitawarkan, setBarangDitawarkan] = useState("");
  const [pesan, setPesan] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  if (terjual || apakahPemilik) return null;

  async function kirimTawaran(event) {
    event.preventDefault();
    setPesanSukses("");
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch(`/api/barang/${barangId}/tawar-tukar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barang_ditawarkan: barangDitawarkan,
          pesan,
        }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengirim tawaran tukar.");
        return;
      }
      setPesanSukses(hasil.pesan);
      setBarangDitawarkan("");
      setPesan("");
      setTerbuka(false);
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <div style={{ marginTop: "0.75rem" }}>
      <button
        type="button"
        className="tombol"
        onClick={() => setTerbuka((v) => !v)}
      >
        {terbuka ? "Tutup Form Tawar Tukar" : "Tawar Tukar Barang"}
      </button>

      {pesanSukses && (
        <div className="pesan-info" role="status">
          {pesanSukses}
        </div>
      )}

      {terbuka && (
        <div className="panel-kertas" style={{ marginTop: "0.65rem" }}>
          {!sudahMasuk ? (
            <p style={{ margin: 0 }}>
              Silakan{" "}
              <Link href="/masuk" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
                masuk ke akun simulasi
              </Link>{" "}
              terlebih dahulu untuk mengajukan tawar tukar.
            </p>
          ) : (
            <form onSubmit={kirimTawaran}>
              <div className="bidang-form">
                <label htmlFor="tt-barang">Barang yang Anda tawarkan</label>
                <input
                  id="tt-barang"
                  type="text"
                  className="input"
                  value={barangDitawarkan}
                  onChange={(e) => setBarangDitawarkan(e.target.value)}
                  placeholder="Contoh: Buku Jaringan Komputer Edisi 5"
                  required
                  minLength={3}
                  maxLength={200}
                />
              </div>

              <div className="bidang-form">
                <label htmlFor="tt-pesan">Pesan singkat</label>
                <textarea
                  id="tt-pesan"
                  className="textarea"
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Jelaskan kondisi barang dan waktu ketemuan yang cocok."
                  required
                  minLength={3}
                  maxLength={600}
                />
              </div>

              {pesanError && (
                <div className="pesan-error" role="alert">
                  {pesanError}
                </div>
              )}

              <button
                type="submit"
                className="tombol tombol-utama"
                disabled={sedangMengirim}
              >
                {sedangMengirim ? "Mengirim..." : "Kirim Tawaran Tukar"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
