import Link from "next/link";
import { redirect } from "next/navigation";
import TombolKeluar from "@/components/TombolKeluar";
import { formatRupiah, formatTanggal, hitungRataRating } from "@/lib/format";
import { ambilSesiPengguna } from "@/lib/sesi";
import { apakahSupabaseTerkonfigurasi, buatKlienSupabaseServer } from "@/lib/supabaseServer";
import TombolKelolaBarang from "./TombolKelolaBarang";

export const dynamic = "force-dynamic";

export default async function HalamanProfil() {
  const sesi = await ambilSesiPengguna();
  if (!sesi) {
    redirect("/masuk");
  }

  let barangSaya = [];
  let ulasanDiterima = [];
  let pesanError = "";

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError = "Koneksi database belum diatur di environment variable server.";
  } else {
    try {
      const supabase = buatKlienSupabaseServer();
      const [hasilBarang, hasilUlasan] = await Promise.all([
        supabase
          .from("barang")
          .select("id, judul, jenis, harga, status, kondisi, area, dibuat_pada")
          .eq("penjual_id", sesi.id)
          .order("dibuat_pada", { ascending: false }),
        supabase
          .from("ulasan")
          .select(
            `
            id,
            rating,
            komentar,
            dibuat_pada,
            barang:barang!ulasan_barang_id_fkey (id, judul),
            pembeli:pengguna!ulasan_pembeli_id_fkey (nama)
          `
          )
          .eq("penjual_id", sesi.id)
          .order("dibuat_pada", { ascending: false }),
      ]);

      barangSaya = hasilBarang.data || [];
      ulasanDiterima = hasilUlasan.data || [];
    } catch (err) {
      pesanError = err.message || "Gagal memuat data profil dari server.";
    }
  }

  const statistikRating = hitungRataRating(ulasanDiterima);

  return (
    <div>
      <div className="panel-kertas jarak-bawah">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.9rem", marginBottom: "0.25rem" }}>{sesi.nama}</h1>
            <p style={{ margin: "0 0 0.4rem 0" }} className="teks-redup">
              {sesi.email_kampus}
              {sesi.whatsapp ? ` · WA: ${sesi.whatsapp}` : ""}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {sesi.terverifikasi_simulasi ? (
                <span className="lencana lencana-hijau">terverifikasi (simulasi)</span>
              ) : (
                <span className="lencana">belum .ac.id</span>
              )}
              <span className="lencana">
                Rating:{" "}
                {statistikRating.rata !== null
                  ? `${statistikRating.rata} / 5 (${statistikRating.jumlah} ulasan)`
                  : "Belum ada ulasan"}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link href="/unggah" className="tombol tombol-utama">
              + Pasang Barang
            </Link>
            <TombolKeluar />
          </div>
        </div>
      </div>

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <section className="jarak-atas">
        <h2 className="judul-bagian">Barang Saya ({barangSaya.length})</h2>
        {barangSaya.length === 0 ? (
          <div className="pesan-kosong">
            Anda belum memasang barang.{" "}
            <Link href="/unggah" style={{ color: "var(--hijau-utama)", fontWeight: 700 }}>
              Pasang barang pertama Anda →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {barangSaya.map((item) => (
              <div key={item.id} className="panel-kertas">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <Link
                      href={`/barang/${item.id}`}
                      style={{
                        fontFamily: "var(--font-judul), system-ui, sans-serif",
                        fontSize: "1.2rem",
                        fontWeight: 700,
                      }}
                    >
                      {item.judul}
                    </Link>
                    <p className="teks-redup" style={{ margin: "0.15rem 0 0 0", fontSize: "0.9rem" }}>
                      {item.jenis === "Tukar" ? "Tukar Barang" : formatRupiah(item.harga)} ·{" "}
                      {item.kondisi} · {item.area} · {formatTanggal(item.dibuat_pada)}
                    </p>
                  </div>

                  {item.status === "Terjual" ? (
                    <span className="lencana lencana-merah">TERJUAL</span>
                  ) : (
                    <span className="lencana lencana-hijau">Tersedia</span>
                  )}
                </div>

                <TombolKelolaBarang barangId={item.id} statusSaatIni={item.status} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="jarak-atas">
        <h2 className="judul-bagian">Ulasan yang Diterima ({ulasanDiterima.length})</h2>
        {ulasanDiterima.length === 0 ? (
          <div className="pesan-kosong">
            Belum ada ulasan masuk. Ulasan muncul setelah barang ditandai Terjual dan diulas
            pembeli simulasi.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {ulasanDiterima.map((ul) => (
              <div key={ul.id} className="panel-kertas">
                <p style={{ margin: "0 0 0.2rem 0" }}>
                  <strong>Rating {ul.rating} / 5</strong> oleh{" "}
                  <strong>{ul.pembeli?.nama || "Pembeli"}</strong>
                  {ul.barang?.judul ? ` untuk "${ul.barang.judul}"` : ""}
                </p>
                <p style={{ margin: "0 0 0.2rem 0" }}>{ul.komentar}</p>
                <span className="teks-redup" style={{ fontSize: "0.82rem" }}>
                  {formatTanggal(ul.dibuat_pada)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
