import Link from "next/link";
import { NAMA_MEREK } from "@/lib/konstanta";
import styles from "./FooterSitus.module.css";

export default function FooterSitus() {
  return (
    <footer className={styles.footer}>
      <div className={`wadah ${styles.isi}`}>
        <div>
          <strong>{NAMA_MEREK}</strong> — Platform jual-beli dan tukar barang bekas mahasiswa.
          <p className={styles.catatan}>
            Data yang Anda kirim (daftar tunggu, barang, foto, dan akun) disimpan di server
            database. Transaksi dilakukan langsung antar mahasiswa di titik temu aman kampus.
          </p>
        </div>
        <div className={styles.tautanGrup}>
          <Link href="/tentang" className={styles.tautan}>
            Tentang & Privasi
          </Link>
          <Link href="/lapor" className={styles.tautan}>
            Lapor
          </Link>
          <Link href="/admin" className={styles.tautan}>
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
