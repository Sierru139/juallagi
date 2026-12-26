"use client";

import { useState } from "react";
import styles from "./GambarBarang.module.css";

// Menampilkan foto barang; jika berkas belum ada atau gagal dimuat,
// otomatis menampilkan kotak polos bertulisan nama barang.
export default function GambarBarang({ src, alt, className = "" }) {
  const [gagalMuat, setGagalMuat] = useState(false);

  if (!src || gagalMuat) {
    return (
      <div className={`${styles.bungkus} ${className}`}>
        <div className={styles.kotakKosong} role="img" aria-label={alt}>
          <span className={styles.teksJudul}>{alt}</span>
          <span className={styles.teksKecil}>Foto belum tersedia</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.bungkus} ${className}`}>
      <img
        src={src}
        alt={alt}
        className={styles.gambar}
        loading="lazy"
        onError={() => setGagalMuat(true)}
      />
    </div>
  );
}
