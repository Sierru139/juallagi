"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function FormTanggapanDicari({ permintaanId, sudahMasuk }) {
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState("");
  const [kontakWa, setKontakWa] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanError, setPesanError] = useState("");

  async function kirimTanggapan(event) {
    event.preventDefault();
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch(`/api/dicari/${permintaanId}/tanggapan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pesan, kontak_wa: kontakWa }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengirim tanggapan.");
        return;
      }
      setPesan("");
      setKontakWa("");
      setTerbuka(false);
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <div style={{ marginTop: "0.6rem" }}>
      <button
        type="button"
        className="tombol"
        onClick={() => setTerbuka((v) => !v)}
        style={{ padding: "0.3rem 0.65rem", fontSize: "0.88rem" }}
      >
        {terbuka ? "Tutup Tanggapan" : "Saya Punya Barang Ini / Tanggapi"}
      </button>

      {terbuka && (
        <div
          style={{
            marginTop: "0.5rem",
            padding: "0.75rem",
            backgroundColor: "var(--latar-mading)",
            border: "1px solid var(--garis-gelap)",
            borderRadius: "var(--sudut)",
          }}
        >
          {!sudahMasuk ? (
            <p style={{ margin: 0 }}>
              <Link href="/masuk" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
                Masuk ke akun simulasi
              </Link>{" "}
              untuk menanggapi permintaan ini.
            </p>
          ) : (
            <form onSubmit={kirimTanggapan}>
              <div className="bidang-form">
                <label htmlFor={`tg-pesan-${permintaanId}`}>Pesan tanggapan</label>
                <textarea
                  id={`tg-pesan-${permintaanId}`}
                  className="textarea"
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Jelaskan barang yang Anda miliki, kondisi, dan harga/tukar."
                  required
                  minLength={3}
                  maxLength={600}
                />
              </div>

              <div className="bidang-form">
                <label htmlFor={`tg-wa-${permintaanId}`}>Nomor WhatsApp (opsional)</label>
                <input
                  id={`tg-wa-${permintaanId}`}
                  type="tel"
                  className="input"
                  value={kontakWa}
                  onChange={(e) => setKontakWa(e.target.value)}
                  placeholder="081234567890"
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
                {sedangMengirim ? "Mengirim..." : "Kirim Tanggapan"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
