"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TombolKeluarAdmin() {
  const router = useRouter();
  async function keluar() {
    await fetch("/api/admin/masuk", { method: "DELETE" });
    router.refresh();
  }
  return (
    <button type="button" className="tombol" onClick={keluar}>
      Keluar Admin
    </button>
  );
}

export function PilihStatusLaporan({ laporanId, statusAwal }) {
  const router = useRouter();
  const [status, setStatus] = useState(statusAwal);
  const [sedangSimpan, setSedangSimpan] = useState(false);

  async function ubahStatus(nilaiBaru) {
    setStatus(nilaiBaru);
    setSedangSimpan(true);
    try {
      await fetch(`/api/admin/laporan/${laporanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nilaiBaru }),
      });
      router.refresh();
    } finally {
      setSedangSimpan(false);
    }
  }

  return (
    <select
      aria-label="Ubah status laporan"
      className="select"
      style={{ width: "auto", padding: "0.3rem 0.5rem" }}
      value={status}
      disabled={sedangSimpan}
      onChange={(e) => ubahStatus(e.target.value)}
    >
      <option value="Baru">Baru</option>
      <option value="Ditinjau">Ditinjau</option>
      <option value="Selesai">Selesai</option>
    </select>
  );
}
