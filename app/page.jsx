import Link from "next/link";
import KartuBarang from "@/components/KartuBarang";
import FormDaftarTunggu from "@/components/FormDaftarTunggu";
import { ambilDaftarBarang } from "@/lib/dataBarang";
import { DAFTAR_KATEGORI, NAMA_MEREK, SLOGAN } from "@/lib/konstanta";
import { apakahSupabaseTerkonfigurasi } from "@/lib/supabaseServer";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function HalamanBeranda() {
  let barangTerbaru = [];
  let pesanError = "";

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError =
      "Koneksi database belum diatur. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local lalu muat ulang halaman.";
  } else {
    try {
      barangTerbaru = await ambilDaftarBarang({ batas: 8, urut: "terbaru" });
    } catch (err) {
      pesanError = err.message || "Gagal memuat barang terbaru dari server.";
    }
  }

  return (
    <div>
      <section className={styles.barAtas} aria-label="Pencarian dan kategori">
        <h1 className={styles.judulUtama}>{NAMA_MEREK}</h1>
        <p className={styles.slogan}>
          {SLOGAN} — Jual buku semester lalu, perabot kos, atau tukar alat praktikum sesama mahasiswa.
        </p>

        <form action="/katalog" method="GET" className={styles.formCari}>
          <label htmlFor="cari-beranda" className="sr-only">
            Cari barang
          </label>
          <input
            id="cari-beranda"
            name="q"
            type="search"
            className={`input ${styles.inputCari}`}
            placeholder="Cari buku kalkulus, kipas angin, jas lab..."
          />
          <button type="submit" className="tombol tombol-utama">
            Cari Barang
          </button>
        </form>

        <div className={styles.barisKategori} aria-label="Kategori barang">
          {DAFTAR_KATEGORI.map((kategori) => (
            <Link
              key={kategori}
              href={`/katalog?kategori=${encodeURIComponent(kategori)}`}
              className={styles.pilKategori}
            >
              {kategori}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Barang terbaru">
        <div className={styles.barisKepalaBagian}>
          <h2 className={styles.judulBagianTanpaGaris}>Tempelan Terbaru</h2>
          <Link href="/katalog" className={styles.tautanLihatSemua}>
            Lihat semua katalog →
          </Link>
        </div>

        {pesanError ? (
          <div className="pesan-error" role="alert">
            {pesanError}
          </div>
        ) : barangTerbaru.length === 0 ? (
          <div className="pesan-kosong">
            Belum ada barang yang dipasang. Jadilah mahasiswa pertama yang menempel barang.
          </div>
        ) : (
          <div className="grid-barang">
            {barangTerbaru.map((barang) => (
              <KartuBarang key={barang.id} barang={barang} />
            ))}
          </div>
        )}
      </section>

      <section className={styles.gridBawah}>
        <div className="panel-kertas">
          <h2 className="judul-bagian">Cara Kerja 3 Langkah</h2>
          <ol className={styles.daftarLangkah}>
            <li>
              <strong>Tempel atau cari barang.</strong> Pasang barang bekas dengan foto dan kondisi
              jujur, atau saring berdasarkan mata kuliah dan area kos.
            </li>
            <li>
              <strong>Hubungi lewat WhatsApp atau tawar tukar.</strong> Sepakati harga maupun
              barang tukar langsung bersama sesama mahasiswa.
            </li>
            <li>
              <strong>Ketemuan di titik aman kampus.</strong> Cek barang secara langsung di lobi
              perpustakaan atau area ramai, lalu tandai terjual dan beri ulasan simulasi.
            </li>
          </ol>
          <p className="teks-redup" style={{ marginTop: "0.9rem", marginBottom: 0 }}>
            Tidak menemukan barang yang dicari?{" "}
            <Link href="/dicari" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
              Tulis di papan Dicari →
            </Link>
          </p>
        </div>

        <div id="daftar-tunggu">
          <h2 className="judul-bagian">Daftar Tunggu Validasi</h2>
          <p className="teks-redup" style={{ marginTop: 0 }}>
            Daftarkan email kampus Anda untuk ikut uji coba dan validasi prototipe JualLagi.
          </p>
          <FormDaftarTunggu />
        </div>
      </section>
    </div>
  );
}
