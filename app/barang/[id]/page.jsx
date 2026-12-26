import Link from "next/link";
import { notFound } from "next/navigation";
import { ambilDetailBarang } from "@/lib/dataBarang";
import { buatTautanWhatsApp, formatRupiah, formatTanggal } from "@/lib/format";
import { TITIK_TEMU_AMAN } from "@/lib/konstanta";
import { ambilSesiPengguna } from "@/lib/sesi";
import { apakahSupabaseTerkonfigurasi } from "@/lib/supabaseServer";
import GaleriFotoBarang from "./GaleriFotoBarang";
import FormTawarTukar from "./FormTawarTukar";
import FormUlasan from "./FormUlasan";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function HalamanDetailBarang({ params }) {
  if (!apakahSupabaseTerkonfigurasi()) {
    return (
      <div className="pesan-error" role="alert">
        Koneksi database belum diatur di environment variable server.
      </div>
    );
  }

  const { id } = await params;
  const [barang, sesi] = await Promise.all([
    ambilDetailBarang(id),
    ambilSesiPengguna(),
  ]);

  if (!barang) {
    notFound();
  }

  const terjual = barang.status === "Terjual";
  const apakahPemilik = Boolean(sesi && sesi.id === barang.penjual_id);
  const nomorWa = barang.whatsapp_kontak || barang.penjual?.whatsapp || "";
  const pesanWa = `Halo ${barang.penjual?.nama || "Kak"}, saya tertarik dengan "${barang.judul}" di JualLagi. Apakah masih tersedia?`;
  const tautanWa = buatTautanWhatsApp(nomorWa, pesanWa);

  return (
    <div>
      <p style={{ marginTop: 0 }}>
        <Link href="/katalog" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
          ← Kembali ke katalog
        </Link>
      </p>

      <div className={styles.gridDetail}>
        <div className="panel-kertas">
          <GaleriFotoBarang daftarFoto={barang.foto_barang} judul={barang.judul} />
        </div>

        <div className="panel-kertas">
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginBottom: "0.45rem" }}>
            <span className="label-harga" style={{ fontSize: "1.25rem" }}>
              {barang.jenis === "Tukar" ? "Tukar Barang" : formatRupiah(barang.harga)}
            </span>
            {terjual ? (
              <span className="lencana lencana-merah">TERJUAL</span>
            ) : (
              <span className="lencana lencana-hijau">Tersedia</span>
            )}
          </div>

          <h1 className={styles.judul}>{barang.judul}</h1>

          <div className={styles.metaBaris}>
            <span className="lencana">{barang.kategori}</span>
            <span className="lencana">Kondisi: {barang.kondisi}</span>
            <span className="lencana">{barang.area}</span>
            {barang.mata_kuliah_jurusan && (
              <span className="lencana">{barang.mata_kuliah_jurusan}</span>
            )}
          </div>

          {barang.jenis === "Tukar" && barang.dicari_tukar && (
            <div className="pesan-info">
              <strong>Barang yang dicari untuk tukar:</strong> {barang.dicari_tukar}
            </div>
          )}

          <div>
            <strong>Deskripsi</strong>
            <p className={styles.deskripsi}>{barang.deskripsi}</p>
            <p className="teks-redup" style={{ fontSize: "0.85rem", marginBottom: 0 }}>
              Dipasang pada {formatTanggal(barang.dibuat_pada)}
            </p>
          </div>

          <div className={styles.tombolAksi}>
            {tautanWa && !terjual ? (
              <a
                href={tautanWa}
                target="_blank"
                rel="noopener noreferrer"
                className="tombol tombol-utama"
              >
                Hubungi via WhatsApp
              </a>
            ) : !terjual ? (
              <span className="lencana">Nomor WhatsApp tidak dicantumkan</span>
            ) : null}

            <Link
              href={`/lapor?jenis=Barang&targetId=${encodeURIComponent(
                barang.id
              )}&namaTarget=${encodeURIComponent(barang.judul)}`}
              className="tombol tombol-teks-merah"
            >
              Lapor Barang
            </Link>
          </div>

          <FormTawarTukar
            barangId={barang.id}
            sudahMasuk={Boolean(sesi)}
            apakahPemilik={apakahPemilik}
            terjual={terjual}
          />
        </div>
      </div>

      <div className={styles.gridDetail} style={{ marginTop: "1.25rem" }}>
        <div className="panel-kertas">
          <h2 className="judul-bagian">Profil Penjual</h2>
          <p style={{ margin: "0 0 0.35rem 0", fontSize: "1.1rem" }}>
            <strong>{barang.penjual?.nama || "Mahasiswa"}</strong>{" "}
            {barang.penjual?.terverifikasi_simulasi && (
              <span className="lencana lencana-hijau">terverifikasi (simulasi)</span>
            )}
          </p>
          <p style={{ margin: "0 0 0.65rem 0" }} className="teks-redup">
            Rating penjual:{" "}
            {barang.statistik_rating.rata !== null
              ? `${barang.statistik_rating.rata} / 5 (${barang.statistik_rating.jumlah} ulasan)`
              : "Belum ada ulasan"}
          </p>
          <Link
            href={`/lapor?jenis=Pengguna&targetId=${encodeURIComponent(
              barang.penjual_id
            )}&namaTarget=${encodeURIComponent(barang.penjual?.nama || "Penjual")}`}
            className="tombol tombol-teks-merah"
            style={{ fontSize: "0.88rem", padding: "0.35rem 0.65rem" }}
          >
            Lapor Penjual
          </Link>
        </div>

        <div className="panel-kertas">
          <h2 className="judul-bagian">Saran Titik Temu Aman</h2>
          <ul className={styles.daftarPolos}>
            {TITIK_TEMU_AMAN.map((titik) => (
              <li key={titik}>{titik}</li>
            ))}
          </ul>
          <p className="teks-redup" style={{ fontSize: "0.85rem", marginBottom: 0 }}>
            Periksa kondisi barang sebelum membayar dan hindari transfer uang muka kepada orang
            yang belum dikenal.
          </p>
        </div>
      </div>

      {barang.tawaran_tukar && barang.tawaran_tukar.length > 0 && (
        <section className="panel-kertas jarak-atas">
          <h2 className="judul-bagian">
            Tawaran Tukar Masuk ({barang.tawaran_tukar.length})
          </h2>
          {barang.tawaran_tukar.map((tawaran) => (
            <div key={tawaran.id} className={styles.kartuKecil}>
              <p style={{ margin: "0 0 0.2rem 0" }}>
                <strong>{tawaran.penawar?.nama || "Mahasiswa"}</strong>{" "}
                {tawaran.penawar?.terverifikasi_simulasi && (
                  <span className="lencana lencana-hijau">terverifikasi (simulasi)</span>
                )}{" "}
                menawarkan: <strong>{tawaran.barang_ditawarkan}</strong>
              </p>
              <p style={{ margin: "0 0 0.2rem 0" }}>{tawaran.pesan}</p>
              <span className="teks-redup" style={{ fontSize: "0.82rem" }}>
                {formatTanggal(tawaran.dibuat_pada)}
              </span>
            </div>
          ))}
        </section>
      )}

      <section className="jarak-atas">
        <h2 className="judul-bagian">Ulasan Transaksi Barang Ini</h2>
        {barang.ulasan_barang && barang.ulasan_barang.length > 0 ? (
          <div className="panel-kertas">
            {barang.ulasan_barang.map((u) => (
              <div key={u.id} className={styles.kartuKecil}>
                <strong>Rating: {u.rating} / 5</strong>
                <p style={{ margin: "0.2rem 0" }}>{u.komentar}</p>
                <span className="teks-redup" style={{ fontSize: "0.82rem" }}>
                  {formatTanggal(u.dibuat_pada)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="pesan-kosong">Belum ada ulasan untuk barang ini.</div>
        )}

        {terjual && (
          <FormUlasan
            barangId={barang.id}
            sudahMasuk={Boolean(sesi)}
            apakahPemilik={apakahPemilik}
          />
        )}
      </section>
    </div>
  );
}
