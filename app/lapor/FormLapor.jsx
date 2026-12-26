"use client";

import { useState } from "react";
import { DAFTAR_ALASAN_LAPOR } from "@/lib/konstanta";

export default function FormLapor({
  jenisAwal = "Barang",
  targetIdAwal = "",
  namaTargetAwal = "",
  namaPelaporAwal = "",
  emailPelaporAwal = "",
}) {
  const [jenisTarget, setJenisTarget] = useState(
    jenisAwal === "Pengguna" ? "Pengguna" : "Barang"
  );
  const [targetId, setTargetId] = useState(targetIdAwal || "umum");
  const [namaTarget, setNamaTarget] = useState(namaTargetAwal);
  const [pelaporNama, setPelaporNama] = useState(namaPelaporAwal);
  const [pelaporEmail, setPelaporEmail] = useState(emailPelaporAwal);
  const [alasan, setAlasan] = useState(DAFTAR_ALASAN_LAPOR[0]);
  const [keterangan, setKeterangan] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  async function kirimLaporan(event) {
    event.preventDefault();
    setPesanSukses("");
    setPesanError("");
    setSedangMengirim(true);

    try {
      const respons = await fetch("/api/laporan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis_target: jenisTarget,
          target_id: targetId || namaTarget,
          nama_target: namaTarget,
          pelapor_nama: pelaporNama,
          pelapor_email: pelaporEmail,
          alasan,
          keterangan,
        }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengirim laporan.");
        return;
      }

      setPesanSukses(hasil.pesan);
      setKeterangan("");
    } catch {
      setPesanError("Koneksi ke server gagal. Silakan coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={kirimLaporan} className="panel-kertas">
      <div className="bidang-form">
        <label htmlFor="lp-jenis">Yang dilaporkan</label>
        <select
          id="lp-jenis"
          className="select"
          value={jenisTarget}
          onChange={(e) => setJenisTarget(e.target.value)}
        >
          <option value="Barang">Barang</option>
          <option value="Pengguna">Pengguna / Penjual</option>
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="lp-nama-target">Nama barang atau pengguna</label>
        <input
          id="lp-nama-target"
          type="text"
          className="input"
          value={namaTarget}
          onChange={(e) => setNamaTarget(e.target.value)}
          placeholder="Contoh: Kipas Angin Meja 12 Inch"
          required
          maxLength={120}
        />
      </div>

      <input type="hidden" value={targetId} onChange={(e) => setTargetId(e.target.value)} />

      <div className="bidang-form">
        <label htmlFor="lp-alasan">Alasan laporan</label>
        <select
          id="lp-alasan"
          className="select"
          value={alasan}
          onChange={(e) => setAlasan(e.target.value)}
        >
          {DAFTAR_ALASAN_LAPOR.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="lp-keterangan">Keterangan singkat</label>
        <textarea
          id="lp-keterangan"
          className="textarea"
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          placeholder="Jelaskan masalah yang ditemukan."
          required
          minLength={5}
          maxLength={800}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="lp-pelapor-nama">Nama pelapor</label>
        <input
          id="lp-pelapor-nama"
          type="text"
          className="input"
          value={pelaporNama}
          onChange={(e) => setPelaporNama(e.target.value)}
          required
          minLength={2}
          maxLength={80}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="lp-pelapor-email">Email pelapor</label>
        <input
          id="lp-pelapor-email"
          type="email"
          className="input"
          value={pelaporEmail}
          onChange={(e) => setPelaporEmail(e.target.value)}
          required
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

      <button type="submit" className="tombol tombol-merah" disabled={sedangMengirim}>
        {sedangMengirim ? "Mengirim Laporan..." : "Kirim Laporan"}
      </button>
    </form>
  );
}
