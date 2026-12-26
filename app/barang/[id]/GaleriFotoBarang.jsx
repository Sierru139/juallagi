"use client";

import { useState } from "react";
import GambarBarang from "@/components/GambarBarang";

export default function GaleriFotoBarang({ daftarFoto, judul }) {
  const [indeksAktif, setIndeksAktif] = useState(0);
  const fotoAktif = daftarFoto?.[indeksAktif]?.url_foto || null;

  return (
    <div>
      <GambarBarang src={fotoAktif} alt={judul} />
      {daftarFoto && daftarFoto.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "0.45rem",
            marginTop: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          {daftarFoto.map((foto, idx) => (
            <button
              key={foto.id}
              type="button"
              onClick={() => setIndeksAktif(idx)}
              className={`tombol ${idx === indeksAktif ? "tombol-utama" : ""}`}
              style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem" }}
            >
              Foto {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
