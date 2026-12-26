"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TombolKelolaBarang({ barangId, statusSaatIni }) {
  const router = useRouter();
  const [sedangProses, setSedangProses] = useState(false);
  const [pesanError, setPesanError] = useState("");

  async function ubahStatus() {
    const statusBaru = statusSaatIni === "Terjual" ? "Tersedia" : "Terjual";
    setSedangProses(true);
    setPesanError("");
    try {
      const respons = await fetch(`/api/barang/${barangId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusBaru }),
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal mengubah status.");
        return;
      }
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal.");
    } finally {
      setSedangProses(false);
    }
  }

  async function hapusBarang() {
    const yakin = window.confirm("Yakin ingin menghapus barang ini beserta fotonya?");
    if (!yakin) return;

    setSedangProses(true);
    setPesanError("");
    try {
      const respons = await fetch(`/api/barang/${barangId}`, {
        method: "DELETE",
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        setPesanError(hasil.pesan || "Gagal menghapus barang.");
        return;
      }
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal.");
    } finally {
      setSedangProses(false);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.5rem" }}>
        <button
          type="button"
          className="tombol"
          onClick={ubahStatus}
          disabled={sedangProses}
          style={{ padding: "0.35rem 0.65rem", fontSize: "0.88rem" }}
        >
          {statusSaatIni === "Terjual" ? "Tandai Tersedia" : "Tandai Terjual"}
        </button>

        <button
          type="button"
          className="tombol tombol-teks-merah"
          onClick={hapusBarang}
          disabled={sedangProses}
          style={{ padding: "0.35rem 0.65rem", fontSize: "0.88rem" }}
        >
          Hapus
        </button>
      </div>
      {pesanError && (
        <p className="pesan-error" style={{ marginBottom: 0, padding: "0.4rem 0.6rem" }}>
          {pesanError}
        </p>
      )}
    </div>
  );
}
