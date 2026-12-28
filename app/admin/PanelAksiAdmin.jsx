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
      const respons = await fetch(`/api/admin/laporan/${laporanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nilaiBaru }),
      });
      if (!respons.ok) {
        setStatus(statusAwal);
        const hasil = await respons.json().catch(() => ({}));
        window.alert(hasil.pesan || "Gagal mengubah status laporan.");
        return;
      }
      router.refresh();
    } finally {
      setSedangSimpan(false);
    }
  }

  return (
    <select
      aria-label="Ubah status laporan"
      className="select"
      style={{ width: "auto", padding: "0.28rem 0.5rem", fontSize: "0.85rem" }}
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

export function TombolStatusBarangAdmin({ barangId, statusSaatIni }) {
  const router = useRouter();
  const [sedangProses, setSedangProses] = useState(false);

  async function ubahStatus() {
    const statusBaru = statusSaatIni === "Terjual" ? "Tersedia" : "Terjual";
    setSedangProses(true);
    try {
      const respons = await fetch(`/api/admin/barang/${barangId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusBaru }),
      });
      if (!respons.ok) {
        const hasil = await respons.json().catch(() => ({}));
        window.alert(hasil.pesan || "Gagal mengubah status barang.");
        return;
      }
      router.refresh();
    } finally {
      setSedangProses(false);
    }
  }

  return (
    <button
      type="button"
      className="tombol"
      style={{ padding: "0.28rem 0.55rem", fontSize: "0.82rem" }}
      disabled={sedangProses}
      onClick={ubahStatus}
    >
      {statusSaatIni === "Terjual" ? "Tandai Tersedia" : "Tandai Terjual"}
    </button>
  );
}

export function TombolToggleVerifikasiAdmin({ penggunaId, statusSaatIni }) {
  const router = useRouter();
  const [sedangProses, setSedangProses] = useState(false);

  async function ubahStatus() {
    setSedangProses(true);
    try {
      const respons = await fetch(`/api/admin/pengguna/${penggunaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terverifikasi_simulasi: !statusSaatIni }),
      });
      if (!respons.ok) {
        const hasil = await respons.json().catch(() => ({}));
        window.alert(hasil.pesan || "Gagal mengubah status pengguna.");
        return;
      }
      router.refresh();
    } finally {
      setSedangProses(false);
    }
  }

  return (
    <button
      type="button"
      className="tombol"
      style={{ padding: "0.28rem 0.55rem", fontSize: "0.82rem" }}
      disabled={sedangProses}
      onClick={ubahStatus}
    >
      {statusSaatIni ? "Cabut .ac.id" : "Tandai .ac.id"}
    </button>
  );
}

export function TombolHapusAdmin({ url, label = "Hapus", pesanKonfirmasi }) {
  const router = useRouter();
  const [sedangHapus, setSedangHapus] = useState(false);

  async function hapusData() {
    if (!window.confirm(pesanKonfirmasi || "Yakin ingin menghapus data ini?")) {
      return;
    }

    setSedangHapus(true);
    try {
      const respons = await fetch(url, { method: "DELETE" });
      if (!respons.ok) {
        const hasil = await respons.json().catch(() => ({}));
        window.alert(hasil.pesan || "Gagal menghapus data.");
        return;
      }
      router.refresh();
    } catch {
      window.alert("Koneksi ke server gagal.");
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <button
      type="button"
      className="tombol tombol-teks-merah"
      style={{ padding: "0.28rem 0.55rem", fontSize: "0.82rem" }}
      disabled={sedangHapus}
      onClick={hapusData}
    >
      {sedangHapus ? "Menghapus..." : label}
    </button>
  );
}
