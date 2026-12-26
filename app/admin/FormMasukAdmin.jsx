"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormMasukAdmin() {
  const router = useRouter();
  const [adminKey, setAdminKey] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanError, setPesanError] = useState("");

  async function prosesMasukAdmin(event) {
    event.preventDefault();
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch("/api/admin/masuk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_key: adminKey }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Kunci admin tidak sesuai.");
        return;
      }
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={prosesMasukAdmin} className="panel-kertas" style={{ maxWidth: "460px" }}>
      <div className="bidang-form">
        <label htmlFor="adm-key">ADMIN_KEY</label>
        <input
          id="adm-key"
          type="password"
          className="input"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          placeholder="Masukkan ADMIN_KEY dari server"
          required
        />
      </div>

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <button type="submit" className="tombol tombol-utama" disabled={sedangMengirim}>
        {sedangMengirim ? "Memeriksa..." : "Buka Halaman Admin"}
      </button>
    </form>
  );
}
