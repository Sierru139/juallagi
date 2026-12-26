import Link from "next/link";
import KartuBarang from "@/components/KartuBarang";
import { ambilDaftarBarang } from "@/lib/dataBarang";
import {
  DAFTAR_AREA,
  DAFTAR_JENIS,
  DAFTAR_KATEGORI,
  DAFTAR_KONDISI,
} from "@/lib/konstanta";
import { apakahSupabaseTerkonfigurasi } from "@/lib/supabaseServer";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function HalamanKatalog({ searchParams }) {
  const params = await searchParams;
  const filter = {
    q: params?.q || "",
    kategori: params?.kategori || "",
    kondisi: params?.kondisi || "",
    jenis: params?.jenis || "",
    area: params?.area || "",
    matkul: params?.matkul || "",
    hargaMin: params?.hargaMin || "",
    hargaMaks: params?.hargaMaks || "",
    urut: params?.urut || "terbaru",
  };

  let daftarBarang = [];
  let pesanError = "";

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError = "Koneksi database belum diatur di environment variable server.";
  } else {
    try {
      daftarBarang = await ambilDaftarBarang(filter);
    } catch (err) {
      pesanError = err.message || "Gagal memuat katalog barang.";
    }
  }

  return (
    <div>
      <h1 className="judul-bagian">Katalog Barang Mahasiswa</h1>

      <div className={styles.tataLetak}>
        <aside className="panel-kertas" aria-label="Filter katalog">
          <form method="GET" action="/katalog">
            <div className="bidang-form">
              <label htmlFor="f-q">Kata kunci</label>
              <input
                id="f-q"
                name="q"
                type="search"
                defaultValue={filter.q}
                className="input"
                placeholder="Judul atau deskripsi..."
              />
            </div>

            <div className="bidang-form">
              <label htmlFor="f-kategori">Kategori</label>
              <select
                id="f-kategori"
                name="kategori"
                defaultValue={filter.kategori}
                className="select"
              >
                <option value="">Semua kategori</option>
                {DAFTAR_KATEGORI.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="bidang-form">
              <label htmlFor="f-jenis">Jenis</label>
              <select
                id="f-jenis"
                name="jenis"
                defaultValue={filter.jenis}
                className="select"
              >
                <option value="">Jual &amp; Tukar</option>
                {DAFTAR_JENIS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>

            <div className="bidang-form">
              <label htmlFor="f-kondisi">Kondisi</label>
              <select
                id="f-kondisi"
                name="kondisi"
                defaultValue={filter.kondisi}
                className="select"
              >
                <option value="">Semua kondisi</option>
                {DAFTAR_KONDISI.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="bidang-form">
              <label htmlFor="f-matkul">Mata kuliah / jurusan</label>
              <input
                id="f-matkul"
                name="matkul"
                type="text"
                defaultValue={filter.matkul}
                className="input"
                placeholder="Misal: Kalkulus, SI..."
              />
            </div>

            <div className="bidang-form">
              <label htmlFor="f-area">Area kos atau kampus</label>
              <select
                id="f-area"
                name="area"
                defaultValue={filter.area}
                className="select"
              >
                <option value="">Semua area</option>
                {DAFTAR_AREA.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="bidang-form">
              <label htmlFor="f-min">Harga minimum (Rp)</label>
              <input
                id="f-min"
                name="hargaMin"
                type="number"
                min="0"
                step="1000"
                defaultValue={filter.hargaMin}
                className="input"
                placeholder="0"
              />
            </div>

            <div className="bidang-form">
              <label htmlFor="f-maks">Harga maksimum (Rp)</label>
              <input
                id="f-maks"
                name="hargaMaks"
                type="number"
                min="0"
                step="1000"
                defaultValue={filter.hargaMaks}
                className="input"
                placeholder="250000"
              />
            </div>

            <div className="bidang-form">
              <label htmlFor="f-urut">Urutkan</label>
              <select
                id="f-urut"
                name="urut"
                defaultValue={filter.urut}
                className="select"
              >
                <option value="terbaru">Terbaru</option>
                <option value="harga_terendah">Harga terendah</option>
              </select>
            </div>

            <div className={styles.tombolGrup}>
              <button type="submit" className="tombol tombol-utama">
                Terapkan Filter
              </button>
              <Link href="/katalog" className="tombol">
                Reset
              </Link>
            </div>
          </form>
        </aside>

        <section>
          {pesanError ? (
            <div className="pesan-error" role="alert">
              {pesanError}
            </div>
          ) : (
            <>
              <p className={styles.infoJumlah}>
                Menampilkan <strong>{daftarBarang.length}</strong> barang.
              </p>

              {daftarBarang.length === 0 ? (
                <div className="pesan-kosong">
                  Tidak ada barang yang cocok dengan filter tersebut. Coba ubah kata kunci atau
                  reset filter.
                </div>
              ) : (
                <div className="grid-barang">
                  {daftarBarang.map((barang) => (
                    <KartuBarang key={barang.id} barang={barang} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
