"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormMasukSimulasi() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [emailKampus, setEmailKampus] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanError, setPesanError] = useState("");

  async function prosesMasuk(event) {
    event.preventDefault();
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch("/api/akun/masuk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email_kampus: emailKampus,
          whatsapp,
        }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal masuk ke akun simulasi.");
        return;
      }

      router.push("/profil");
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={prosesMasuk} className="panel-kertas">
      <div className="bidang-form">
        <label htmlFor="mk-nama">Nama lengkap</label>
        <input
          id="mk-nama"
          type="text"
          className="input"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Contoh: Raka Pratama"
          required
          minLength={2}
          maxLength={80}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="mk-email">Email kampus</label>
        <input
          id="mk-email"
          type="email"
          className="input"
          value={emailKampus}
          onChange={(e) => setEmailKampus(e.target.value)}
          placeholder="nama@kampus.ac.id"
          required
        />
        <span className="petunjuk">
          Email berakhiran <strong>.ac.id</strong> otomatis mendapat penanda{" "}
          <strong>terverifikasi (simulasi)</strong> tanpa pengiriman email sungguhan.
        </span>
      </div>

      <div className="bidang-form">
        <label htmlFor="mk-wa">Nomor WhatsApp (opsional)</label>
        <input
          id="mk-wa"
          type="tel"
          className="input"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="Contoh: 081234567890"
        />
      </div>

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <button type="submit" className="tombol tombol-utama" disabled={sedangMengirim}>
        {sedangMengirim ? "Memproses..." : "Masuk Simulasi"}
      </button>
    </form>
  );
}
