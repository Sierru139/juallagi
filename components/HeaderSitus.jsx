import Link from "next/link";
import { ambilSesiPengguna } from "@/lib/sesi";
import { NAMA_MEREK } from "@/lib/konstanta";
import styles from "./HeaderSitus.module.css";

export default async function HeaderSitus() {
  const sesi = await ambilSesiPengguna();

  return (
    <header className={styles.header}>
      <div className={`wadah ${styles.isi}`}>
        <Link href="/" className={styles.merek}>
          {NAMA_MEREK}
          <span className={styles.penandaProto}>Prototipe</span>
        </Link>

        <nav aria-label="Navigasi utama" className={styles.navigasi}>
          <Link href="/katalog" className={styles.tautan}>
            Katalog
          </Link>
          <Link href="/dicari" className={styles.tautan}>
            Dicari
          </Link>
          <Link href="/tentang" className={styles.tautan}>
            Tentang
          </Link>
          <Link href="/unggah" className={styles.tautanUnggah}>
            + Pasang Barang
          </Link>
          {sesi ? (
            <Link href="/profil" className={styles.tautan}>
              Profil ({sesi.nama.split(" ")[0]})
            </Link>
          ) : (
            <Link href="/masuk" className={styles.tautan}>
              Masuk
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
