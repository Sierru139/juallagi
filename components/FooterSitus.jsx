import Link from "next/link";
import { NAMA_MEREK } from "@/lib/konstanta";
import styles from "./FooterSitus.module.css";

export default function FooterSitus() {
  return (
    <footer className={styles.footer}>
      <div className={`wadah ${styles.isi}`}>
        <div>
          <strong>{NAMA_MEREK}</strong> — Prototipe validasi ide mahasiswa ([ISI nama tim]).
          <p className={styles.catatan}>
            Website ini adalah PROTOTIPE tugas akhir Manajemen Proyek, bukan produk produksi.
            Data yang Anda kirim (termasuk daftar tunggu, barang, dan akun simulasi tanpa kata
            sandi) disimpan di server database. Jangan memasukkan data pribadi sensitif.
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
