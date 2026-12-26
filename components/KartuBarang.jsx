import Link from "next/link";
import GambarBarang from "./GambarBarang";
import { formatRupiah } from "@/lib/format";
import styles from "./KartuBarang.module.css";

export default function KartuBarang({ barang }) {
  const terjual = barang.status === "Terjual";
  const labelHarga =
    barang.jenis === "Tukar" ? "Tukar" : formatRupiah(barang.harga);

  return (
    <Link href={`/barang/${barang.id}`} className={styles.kartu}>
      <div className={styles.areaFoto}>
        <GambarBarang src={barang.foto_utama} alt={barang.judul} />
        {terjual && <span className={styles.labelTerjual}>Terjual</span>}
      </div>

      <div className={styles.isi}>
        <div className={styles.barisHarga}>
          <span className="label-harga">{labelHarga}</span>
        </div>

        <h3 className={styles.judul}>{barang.judul}</h3>
        <p className={styles.areaTeks}>{barang.area}</p>

        <div className={styles.meta}>
          <span className="lencana">{barang.kondisi}</span>
          <span className="lencana">{barang.kategori}</span>
        </div>
      </div>
    </Link>
  );
}
