"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TombolKeluar() {
  const router = useRouter();
  const [sedangKeluar, setSedangKeluar] = useState(false);

  async function prosesKeluar() {
    setSedangKeluar(true);
    try {
      await fetch("/api/akun/keluar", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setSedangKeluar(false);
    }
  }

  return (
    <button
      type="button"
      className="tombol"
      onClick={prosesKeluar}
      disabled={sedangKeluar}
    >
      {sedangKeluar ? "Keluar..." : "Keluar Akun"}
    </button>
  );
}
