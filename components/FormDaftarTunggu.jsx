"use client";

import { useState } from "react";
import { DAFTAR_MINAT } from "@/lib/konstanta";

export default function FormDaftarTunggu() {
  const [nama, setNama] = useState("");
  const [emailKampus, setEmailKampus] = useState("");
  const [fakultas, setFakultas] = useState("");
  const [minat, setMinat] = useState(DAFTAR_MINAT[0]);
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  async function kirimFormulir(event) {
    event.preventDefault();
    setPesanSukses("");
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch("/api/daftar-tunggu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email_kampus: emailKampus,
          fakultas,
          minat,
        }),
      });
      const hasil = await respons.json();

      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mendaftar ke daftar tunggu.");
        return;
      }

      setPesanSukses(hasil.pesan);
      setNama("");
      setEmailKampus("");
      setFakultas("");
      setMinat(DAFTAR_MINAT[0]);
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={kirimFormulir} className="panel-kertas">
      <div className="bidang-form">
        <label htmlFor="dt-nama">Nama lengkap</label>
        <input
          id="dt-nama"
          type="text"
          className="input"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Contoh: Budi Santoso"
          required
          minLength={2}
          maxLength={80}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="dt-email">Email kampus</label>
        <input
          id="dt-email"
          type="email"
          className="input"
          value={emailKampus}
          onChange={(e) => setEmailKampus(e.target.value)}
          placeholder="nama@kampus.ac.id"
          required
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="dt-fakultas">Fakultas</label>
        <input
          id="dt-fakultas"
          type="text"
          className="input"
          value={fakultas}
          onChange={(e) => setFakultas(e.target.value)}
          placeholder="Contoh: Fakultas Ilmu Komputer"
          required
          minLength={2}
          maxLength={80}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="dt-minat">Minat utama</label>
        <select
          id="dt-minat"
          className="select"
          value={minat}
          onChange={(e) => setMinat(e.target.value)}
        >
          {DAFTAR_MINAT.map((pilihan) => (
            <option key={pilihan} value={pilihan}>
              {pilihan}
            </option>
          ))}
        </select>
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
        {sedangMengirim ? "Mengirim..." : "Gabung Daftar Tunggu"}
      </button>
    </form>
  );
}
