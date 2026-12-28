import Link from "next/link";
import { apakahAdminSudahMasuk } from "@/lib/admin";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { apakahSupabaseTerkonfigurasi, buatKlienSupabaseServer } from "@/lib/supabaseServer";
import FormMasukAdmin from "./FormMasukAdmin";
import {
  PilihStatusLaporan,
  TombolHapusAdmin,
  TombolKeluarAdmin,
  TombolStatusBarangAdmin,
  TombolToggleVerifikasiAdmin,
} from "./PanelAksiAdmin";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const DAFTAR_TAB = [
  { id: "ringkasan", label: "Ringkasan & Daftar Tunggu" },
  { id: "laporan", label: "Laporan" },
  { id: "barang", label: "Kelola Barang" },
  { id: "pengguna", label: "Pengguna" },
  { id: "dicari", label: "Papan Dicari" },
];

export default async function HalamanAdmin({ searchParams }) {
  const sudahMasuk = await apakahAdminSudahMasuk();

  if (!sudahMasuk) {
    return (
      <div>
        <h1 className="judul-bagian">Dashboard Admin &amp; Moderasi</h1>
        <p className="teks-redup" style={{ marginTop: 0 }}>
          Akses halaman ini dilindungi <code>ADMIN_KEY</code> yang diperiksa di server.
        </p>
        <FormMasukAdmin />
      </div>
    );
  }

  const params = await searchParams;
  const tabAktif = DAFTAR_TAB.some((t) => t.id === params?.tab) ? params.tab : "ringkasan";
  const kataCari = (params?.q || "").trim();
  const filterStatus = (params?.status || "").trim();

  let pesanError = "";
  let statistik = {
    totalBarang: 0,
    barangTersedia: 0,
    barangTerjual: 0,
    totalPengguna: 0,
    penggunaAcId: 0,
    totalDaftarTunggu: 0,
    totalLaporanBaru: 0,
    totalLaporan: 0,
    totalDicari: 0,
    totalUlasan: 0,
  };
  let daftarTunggu = [];
  let daftarLaporan = [];
  let daftarBarang = [];
  let daftarPengguna = [];
  let jumlahBarangPerPengguna = {};
  let daftarDicari = [];

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError = "Koneksi database belum diatur di environment variable server.";
  } else {
    try {
      const supabase = buatKlienSupabaseServer();

      // Hitung statistik utama secara paralel agar cepat.
      const [
        resBarangTotal,
        resBarangTersedia,
        resBarangTerjual,
        resPenggunaTotal,
        resPenggunaAcId,
        resDtTotal,
        resLapBaru,
        resLapTotal,
        resDicariTotal,
        resUlasanTotal,
      ] = await Promise.all([
        supabase.from("barang").select("id", { count: "exact", head: true }),
        supabase
          .from("barang")
          .select("id", { count: "exact", head: true })
          .eq("status", "Tersedia"),
        supabase
          .from("barang")
          .select("id", { count: "exact", head: true })
          .eq("status", "Terjual"),
        supabase.from("pengguna").select("id", { count: "exact", head: true }),
        supabase
          .from("pengguna")
          .select("id", { count: "exact", head: true })
          .eq("terverifikasi_simulasi", true),
        supabase.from("daftar_tunggu").select("id", { count: "exact", head: true }),
        supabase
          .from("laporan")
          .select("id", { count: "exact", head: true })
          .eq("status", "Baru"),
        supabase.from("laporan").select("id", { count: "exact", head: true }),
        supabase.from("permintaan_dicari").select("id", { count: "exact", head: true }),
        supabase.from("ulasan").select("id", { count: "exact", head: true }),
      ]);

      statistik = {
        totalBarang: resBarangTotal.count || 0,
        barangTersedia: resBarangTersedia.count || 0,
        barangTerjual: resBarangTerjual.count || 0,
        totalPengguna: resPenggunaTotal.count || 0,
        penggunaAcId: resPenggunaAcId.count || 0,
        totalDaftarTunggu: resDtTotal.count || 0,
        totalLaporanBaru: resLapBaru.count || 0,
        totalLaporan: resLapTotal.count || 0,
        totalDicari: resDicariTotal.count || 0,
        totalUlasan: resUlasanTotal.count || 0,
      };

      if (tabAktif === "ringkasan") {
        const { data } = await supabase
          .from("daftar_tunggu")
          .select("id, nama, email_kampus, fakultas, minat, dibuat_pada")
          .order("dibuat_pada", { ascending: false })
          .limit(50);
        daftarTunggu = data || [];
      }

      if (tabAktif === "laporan") {
        let kueri = supabase
          .from("laporan")
          .select("*")
          .order("dibuat_pada", { ascending: false });
        if (["Baru", "Ditinjau", "Selesai"].includes(filterStatus)) {
          kueri = kueri.eq("status", filterStatus);
        }
        const { data } = await kueri;
        daftarLaporan = data || [];
      }

      if (tabAktif === "barang") {
        let kueri = supabase
          .from("barang")
          .select(
            `
            id,
            judul,
            jenis,
            kategori,
            harga,
            area,
            status,
            dibuat_pada,
            penjual:pengguna!barang_penjual_id_fkey (nama, email_kampus)
          `
          )
          .order("dibuat_pada", { ascending: false });

        if (["Tersedia", "Terjual"].includes(filterStatus)) {
          kueri = kueri.eq("status", filterStatus);
        }
        if (kataCari) {
          const bersih = kataCari.replace(/[,%()]/g, " ");
          kueri = kueri.or(`judul.ilike.%${bersih}%,area.ilike.%${bersih}%,kategori.ilike.%${bersih}%`);
        }

        const { data } = await kueri;
        daftarBarang = data || [];
      }

      if (tabAktif === "pengguna") {
        let kueri = supabase
          .from("pengguna")
          .select("id, nama, email_kampus, whatsapp, terverifikasi_simulasi, dibuat_pada")
          .order("dibuat_pada", { ascending: false });

        if (kataCari) {
          const bersih = kataCari.replace(/[,%()]/g, " ");
          kueri = kueri.or(`nama.ilike.%${bersih}%,email_kampus.ilike.%${bersih}%`);
        }

        const [resPengguna, resBarangPemilik] = await Promise.all([
          kueri,
          supabase.from("barang").select("penjual_id"),
        ]);

        daftarPengguna = resPengguna.data || [];
        (resBarangPemilik.data || []).forEach((b) => {
          jumlahBarangPerPengguna[b.penjual_id] =
            (jumlahBarangPerPengguna[b.penjual_id] || 0) + 1;
        });
      }

      if (tabAktif === "dicari") {
        const { data } = await supabase
          .from("permintaan_dicari")
          .select(
            `
            id,
            judul,
            kategori,
            deskripsi,
            anggaran_maks,
            area,
            dibuat_pada,
            pengguna:pengguna!permintaan_dicari_pengguna_id_fkey (nama, email_kampus),
            tanggapan_dicari (id)
          `
          )
          .order("dibuat_pada", { ascending: false });
        daftarDicari = data || [];
      }
    } catch (err) {
      pesanError = err.message || "Gagal memuat data dashboard admin.";
    }
  }

  return (
    <div>
      <div className={styles.kepala}>
        <h1 className={styles.judulHalaman}>Dashboard Admin</h1>
        <TombolKeluarAdmin />
      </div>

      <nav className={styles.navTab} aria-label="Menu admin">
        {DAFTAR_TAB.map((tab) => {
          const aktif = tab.id === tabAktif;
          return (
            <Link
              key={tab.id}
              href={`/admin?tab=${tab.id}`}
              className={`${styles.tab} ${aktif ? styles.tabAktif : ""}`}
            >
              {tab.label}
              {tab.id === "laporan" && statistik.totalLaporanBaru > 0 && (
                <span className="lencana lencana-merah">{statistik.totalLaporanBaru}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      {tabAktif === "ringkasan" && (
        <>
          <section className={styles.gridStatistik} aria-label="Ringkasan statistik">
            <div className={styles.kartuStatistik}>
              <p className={styles.labelStat}>Total Barang</p>
              <p className={styles.angkaStat}>{statistik.totalBarang}</p>
              <p className={styles.subStat}>
                {statistik.barangTersedia} tersedia · {statistik.barangTerjual} terjual
              </p>
            </div>

            <div className={styles.kartuStatistik}>
              <p className={styles.labelStat}>Pengguna Terdaftar</p>
              <p className={styles.angkaStat}>{statistik.totalPengguna}</p>
              <p className={styles.subStat}>{statistik.penggunaAcId} memakai email .ac.id</p>
            </div>

            <div className={styles.kartuStatistik}>
              <p className={styles.labelStat}>Daftar Tunggu</p>
              <p className={styles.angkaStat}>{statistik.totalDaftarTunggu}</p>
              <p className={styles.subStat}>Total pendaftar masuk</p>
            </div>

            <div
              className={`${styles.kartuStatistik} ${
                statistik.totalLaporanBaru > 0 ? styles.kartuStatistikMerah : ""
              }`}
            >
              <p className={styles.labelStat}>Laporan Baru</p>
              <p className={styles.angkaStat}>{statistik.totalLaporanBaru}</p>
              <p className={styles.subStat}>Dari {statistik.totalLaporan} total laporan</p>
            </div>

            <div className={styles.kartuStatistik}>
              <p className={styles.labelStat}>Papan Dicari</p>
              <p className={styles.angkaStat}>{statistik.totalDicari}</p>
              <p className={styles.subStat}>Permintaan barang aktif</p>
            </div>

            <div className={styles.kartuStatistik}>
              <p className={styles.labelStat}>Total Ulasan</p>
              <p className={styles.angkaStat}>{statistik.totalUlasan}</p>
              <p className={styles.subStat}>Rating transaksi masuk</p>
            </div>
          </section>

          <section>
            <div className={styles.barisAtasKartu}>
              <h2 className="judul-bagian" style={{ borderBottom: "none", margin: 0 }}>
                Daftar Tunggu ({statistik.totalDaftarTunggu})
              </h2>
              <a href="/api/admin/daftar-tunggu/csv" className="tombol tombol-utama">
                Unduh CSV Daftar Tunggu
              </a>
            </div>

            {daftarTunggu.length === 0 ? (
              <div className="pesan-kosong">Belum ada pendaftar daftar tunggu.</div>
            ) : (
              <div className={styles.bungkusTabel}>
                <table className={styles.tabel}>
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Email Kampus</th>
                      <th>Fakultas</th>
                      <th>Minat</th>
                      <th>Tanggal</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarTunggu.map((dt) => (
                      <tr key={dt.id}>
                        <td>
                          <strong>{dt.nama}</strong>
                        </td>
                        <td>{dt.email_kampus}</td>
                        <td>{dt.fakultas}</td>
                        <td>
                          <span className="lencana">{dt.minat}</span>
                        </td>
                        <td>{formatTanggal(dt.dibuat_pada)}</td>
                        <td>
                          <TombolHapusAdmin
                            url={`/api/admin/daftar-tunggu/${dt.id}`}
                            pesanKonfirmasi={`Hapus "${dt.nama}" dari daftar tunggu?`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {tabAktif === "laporan" && (
        <section>
          <div className={styles.barFilter}>
            <Link
              href="/admin?tab=laporan"
              className={`tombol ${styles.tombolKecil} ${
                !filterStatus ? "tombol-utama" : ""
              }`}
            >
              Semua ({statistik.totalLaporan})
            </Link>
            {["Baru", "Ditinjau", "Selesai"].map((st) => (
              <Link
                key={st}
                href={`/admin?tab=laporan&status=${st}`}
                className={`tombol ${styles.tombolKecil} ${
                  filterStatus === st ? "tombol-utama" : ""
                }`}
              >
                {st}
              </Link>
            ))}
          </div>

          {daftarLaporan.length === 0 ? (
            <div className="pesan-kosong">Tidak ada laporan untuk filter ini.</div>
          ) : (
            <div className={styles.daftarKartu}>
              {daftarLaporan.map((lap) => (
                <article key={lap.id} className="panel-kertas">
                  <div className={styles.barisAtasKartu}>
                    <div>
                      <span className="lencana lencana-merah" style={{ marginRight: "0.4rem" }}>
                        {lap.jenis_target}
                      </span>
                      <strong>{lap.nama_target}</strong>
                    </div>

                    <div className={styles.barisAksi}>
                      <PilihStatusLaporan laporanId={lap.id} statusAwal={lap.status} />
                      <TombolHapusAdmin
                        url={`/api/admin/laporan/${lap.id}`}
                        pesanKonfirmasi="Yakin ingin menghapus laporan ini?"
                      />
                    </div>
                  </div>

                  <p style={{ margin: "0.25rem 0" }}>
                    <strong>Alasan:</strong> {lap.alasan}
                  </p>
                  <p style={{ margin: "0.25rem 0" }}>{lap.keterangan}</p>
                  <p className="teks-redup" style={{ fontSize: "0.84rem", margin: 0 }}>
                    Pelapor: {lap.pelapor_nama} ({lap.pelapor_email}) ·{" "}
                    {formatTanggal(lap.dibuat_pada)}
                    {lap.jenis_target === "Barang" && lap.target_id && lap.target_id !== "umum" && (
                      <>
                        {" "}
                        ·{" "}
                        <Link
                          href={`/barang/${lap.target_id}`}
                          className={styles.tautanHijau}
                        >
                          Lihat barang →
                        </Link>
                      </>
                    )}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tabAktif === "barang" && (
        <section>
          <form method="GET" action="/admin" className={styles.barFilter}>
            <input type="hidden" name="tab" value="barang" />
            <input
              type="search"
              name="q"
              defaultValue={kataCari}
              className={`input ${styles.inputFilter}`}
              placeholder="Cari judul, kategori, atau area..."
            />
            <select
              name="status"
              defaultValue={filterStatus}
              className="select"
              style={{ width: "auto" }}
            >
              <option value="">Semua status</option>
              <option value="Tersedia">Tersedia</option>
              <option value="Terjual">Terjual</option>
            </select>
            <button type="submit" className="tombol tombol-utama">
              Filter
            </button>
            {(kataCari || filterStatus) && (
              <Link href="/admin?tab=barang" className="tombol">
                Reset
              </Link>
            )}
          </form>

          {daftarBarang.length === 0 ? (
            <div className="pesan-kosong">Tidak ada barang yang cocok.</div>
          ) : (
            <div className={styles.bungkusTabel}>
              <table className={styles.tabel}>
                <thead>
                  <tr>
                    <th>Barang</th>
                    <th>Harga / Jenis</th>
                    <th>Penjual</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarBarang.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          href={`/barang/${item.id}`}
                          className={styles.tautanHijau}
                        >
                          {item.judul}
                        </Link>
                        <div className="teks-redup" style={{ fontSize: "0.82rem" }}>
                          {item.kategori} · {item.area} · {formatTanggal(item.dibuat_pada)}
                        </div>
                      </td>
                      <td>
                        {item.jenis === "Tukar" ? (
                          <span className="lencana">Tukar</span>
                        ) : (
                          <strong>{formatRupiah(item.harga)}</strong>
                        )}
                      </td>
                      <td>
                        <div>{item.penjual?.nama || "-"}</div>
                        <div className="teks-redup" style={{ fontSize: "0.8rem" }}>
                          {item.penjual?.email_kampus || ""}
                        </div>
                      </td>
                      <td>
                        {item.status === "Terjual" ? (
                          <span className="lencana lencana-merah">Terjual</span>
                        ) : (
                          <span className="lencana lencana-hijau">Tersedia</span>
                        )}
                      </td>
                      <td>
                        <div className={styles.barisAksi}>
                          <TombolStatusBarangAdmin
                            barangId={item.id}
                            statusSaatIni={item.status}
                          />
                          <TombolHapusAdmin
                            url={`/api/admin/barang/${item.id}`}
                            pesanKonfirmasi={`Hapus barang "${item.judul}" beserta fotonya?`}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tabAktif === "pengguna" && (
        <section>
          <form method="GET" action="/admin" className={styles.barFilter}>
            <input type="hidden" name="tab" value="pengguna" />
            <input
              type="search"
              name="q"
              defaultValue={kataCari}
              className={`input ${styles.inputFilter}`}
              placeholder="Cari nama atau email kampus..."
            />
            <button type="submit" className="tombol tombol-utama">
              Cari
            </button>
            {kataCari && (
              <Link href="/admin?tab=pengguna" className="tombol">
                Reset
              </Link>
            )}
          </form>

          {daftarPengguna.length === 0 ? (
            <div className="pesan-kosong">Tidak ada pengguna ditemukan.</div>
          ) : (
            <div className={styles.bungkusTabel}>
              <table className={styles.tabel}>
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Email Kampus</th>
                    <th>Status</th>
                    <th>Barang</th>
                    <th>Terdaftar</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarPengguna.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.nama}</strong>
                        {p.whatsapp && (
                          <div className="teks-redup" style={{ fontSize: "0.8rem" }}>
                            WA: {p.whatsapp}
                          </div>
                        )}
                      </td>
                      <td>{p.email_kampus}</td>
                      <td>
                        {p.terverifikasi_simulasi ? (
                          <span className="lencana lencana-hijau">email .ac.id</span>
                        ) : (
                          <span className="lencana">belum .ac.id</span>
                        )}
                      </td>
                      <td>{jumlahBarangPerPengguna[p.id] || 0}</td>
                      <td>{formatTanggal(p.dibuat_pada)}</td>
                      <td>
                        <div className={styles.barisAksi}>
                          <TombolToggleVerifikasiAdmin
                            penggunaId={p.id}
                            statusSaatIni={Boolean(p.terverifikasi_simulasi)}
                          />
                          <TombolHapusAdmin
                            url={`/api/admin/pengguna/${p.id}`}
                            pesanKonfirmasi={`Hapus pengguna "${p.nama}" beserta semua barang dan datanya?`}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tabAktif === "dicari" && (
        <section>
          {daftarDicari.length === 0 ? (
            <div className="pesan-kosong">Belum ada permintaan di papan Dicari.</div>
          ) : (
            <div className={styles.daftarKartu}>
              {daftarDicari.map((item) => (
                <article key={item.id} className="panel-kertas">
                  <div className={styles.barisAtasKartu}>
                    <div>
                      <strong>{item.judul}</strong>{" "}
                      <span className="lencana">{item.kategori}</span>{" "}
                      <span className="lencana">{item.area}</span>
                    </div>
                    <TombolHapusAdmin
                      url={`/api/admin/dicari/${item.id}`}
                      pesanKonfirmasi={`Hapus permintaan "${item.judul}"?`}
                    />
                  </div>
                  <p style={{ margin: "0.25rem 0" }}>{item.deskripsi}</p>
                  <p className="teks-redup" style={{ fontSize: "0.84rem", margin: 0 }}>
                    Oleh {item.pengguna?.nama || "Mahasiswa"} ({item.pengguna?.email_kampus || "-"})
                    · Anggaran:{" "}
                    {item.anggaran_maks !== null ? formatRupiah(item.anggaran_maks) : "-"} ·{" "}
                    {(item.tanggapan_dicari || []).length} tanggapan ·{" "}
                    {formatTanggal(item.dibuat_pada)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
