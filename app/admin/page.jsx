import { apakahAdminSudahMasuk } from "@/lib/admin";
import { formatTanggal } from "@/lib/format";
import { apakahSupabaseTerkonfigurasi, buatKlienSupabaseServer } from "@/lib/supabaseServer";
import FormMasukAdmin from "./FormMasukAdmin";
import { PilihStatusLaporan, TombolKeluarAdmin } from "./PanelAksiAdmin";

export const dynamic = "force-dynamic";

export default async function HalamanAdmin() {
  const sudahMasuk = await apakahAdminSudahMasuk();

  if (!sudahMasuk) {
    return (
      <div>
        <h1 className="judul-bagian">Halaman Admin &amp; Moderasi</h1>
        <p className="teks-redup" style={{ marginTop: 0 }}>
          Akses halaman ini dilindungi <code>ADMIN_KEY</code> yang diperiksa di server.
        </p>
        <FormMasukAdmin />
      </div>
    );
  }

  let jumlahDaftarTunggu = 0;
  let daftarLaporan = [];
  let pesanError = "";

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError = "Koneksi database belum diatur di environment variable server.";
  } else {
    try {
      const supabase = buatKlienSupabaseServer();
      const [hasilDt, hasilLaporan] = await Promise.all([
        supabase
          .from("daftar_tunggu")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("laporan")
          .select("*")
          .order("dibuat_pada", { ascending: false }),
      ]);

      jumlahDaftarTunggu = hasilDt.count || 0;
      daftarLaporan = hasilLaporan.data || [];
    } catch (err) {
      pesanError = err.message || "Gagal memuat data admin.";
    }
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem",
          borderBottom: "2px solid var(--teks)",
          paddingBottom: "0.45rem",
          marginBottom: "1rem",
        }}
      >
        <h1 style={{ fontSize: "1.6rem", textTransform: "uppercase", margin: 0 }}>
          Admin &amp; Moderasi
        </h1>
        <TombolKeluarAdmin />
      </div>

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <section className="panel-kertas jarak-bawah">
        <h2 style={{ fontSize: "1.25rem", marginBottom: "0.35rem" }}>Daftar Tunggu Validasi</h2>
        <p style={{ fontSize: "1.6rem", fontWeight: 700, margin: "0 0 0.75rem 0" }}>
          {jumlahDaftarTunggu} pendaftar
        </p>
        <a href="/api/admin/daftar-tunggu/csv" className="tombol tombol-utama">
          Unduh CSV Daftar Tunggu
        </a>
      </section>

      <section className="jarak-atas">
        <h2 className="judul-bagian">Daftar Laporan Masuk ({daftarLaporan.length})</h2>
        {daftarLaporan.length === 0 ? (
          <div className="pesan-kosong">Belum ada laporan barang atau pengguna.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {daftarLaporan.map((lap) => (
              <article key={lap.id} className="panel-kertas">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    alignItems: "center",
                    marginBottom: "0.35rem",
                  }}
                >
                  <div>
                    <span className="lencana lencana-merah" style={{ marginRight: "0.4rem" }}>
                      {lap.jenis_target}
                    </span>
                    <strong>{lap.nama_target}</strong>
                  </div>
                  <PilihStatusLaporan laporanId={lap.id} statusAwal={lap.status} />
                </div>

                <p style={{ margin: "0.25rem 0" }}>
                  <strong>Alasan:</strong> {lap.alasan}
                </p>
                <p style={{ margin: "0.25rem 0" }}>{lap.keterangan}</p>
                <p className="teks-redup" style={{ fontSize: "0.84rem", margin: 0 }}>
                  Pelapor: {lap.pelapor_nama} ({lap.pelapor_email}) ·{" "}
                  {formatTanggal(lap.dibuat_pada)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
