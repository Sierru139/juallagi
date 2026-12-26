import { buatTautanWhatsApp, formatRupiah, formatTanggal } from "@/lib/format";
import { ambilSesiPengguna } from "@/lib/sesi";
import { apakahSupabaseTerkonfigurasi, buatKlienSupabaseServer } from "@/lib/supabaseServer";
import FormDicari from "./FormDicari";
import FormTanggapanDicari from "./FormTanggapanDicari";

export const dynamic = "force-dynamic";

export default async function HalamanDicari() {
  const sesi = await ambilSesiPengguna();
  let daftarPermintaan = [];
  let pesanError = "";

  if (!apakahSupabaseTerkonfigurasi()) {
    pesanError = "Koneksi database belum diatur di environment variable server.";
  } else {
    try {
      const supabase = buatKlienSupabaseServer();
      const { data, error } = await supabase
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
          pengguna:pengguna!permintaan_dicari_pengguna_id_fkey (id, nama, terverifikasi_simulasi),
          tanggapan_dicari (
            id,
            pesan,
            kontak_wa,
            dibuat_pada,
            pengguna:pengguna!tanggapan_dicari_pengguna_id_fkey (id, nama, terverifikasi_simulasi)
          )
        `
        )
        .order("dibuat_pada", { ascending: false });

      if (error) throw new Error("Gagal memuat papan Dicari.");
      daftarPermintaan = data || [];
    } catch (err) {
      pesanError = err.message || "Gagal memuat papan Dicari.";
    }
  }

  return (
    <div>
      <h1 className="judul-bagian">Papan Dicari Mahasiswa</h1>
      <p className="teks-redup" style={{ marginTop: 0 }}>
        Tempelkan barang bekas yang sedang Anda cari. Penjual yang memiliki barang tersebut bisa
        langsung menanggapi.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        <section>
          <h2 style={{ fontSize: "1.25rem", marginBottom: "0.6rem" }}>Tulis Permintaan Baru</h2>
          <FormDicari sudahMasuk={Boolean(sesi)} />
        </section>

        <section>
          <h2 style={{ fontSize: "1.25rem", marginBottom: "0.6rem" }}>
            Daftar Permintaan ({daftarPermintaan.length})
          </h2>

          {pesanError ? (
            <div className="pesan-error" role="alert">
              {pesanError}
            </div>
          ) : daftarPermintaan.length === 0 ? (
            <div className="pesan-kosong">
              Belum ada permintaan barang di papan Dicari.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {daftarPermintaan.map((item) => (
                <article key={item.id} className="panel-kertas">
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.35rem",
                      marginBottom: "0.35rem",
                    }}
                  >
                    <span className="lencana">{item.kategori}</span>
                    <span className="lencana">{item.area}</span>
                    {item.anggaran_maks !== null && (
                      <span className="label-harga" style={{ fontSize: "0.88rem" }}>
                        Maks {formatRupiah(item.anggaran_maks)}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>{item.judul}</h3>
                  <p style={{ margin: "0 0 0.4rem 0" }}>{item.deskripsi}</p>
                  <p className="teks-redup" style={{ fontSize: "0.84rem", margin: 0 }}>
                    Oleh <strong>{item.pengguna?.nama || "Mahasiswa"}</strong>{" "}
                    {item.pengguna?.terverifikasi_simulasi && (
                      <span className="lencana lencana-hijau">terverifikasi (simulasi)</span>
                    )}{" "}
                    · {formatTanggal(item.dibuat_pada)}
                  </p>

                  {item.tanggapan_dicari && item.tanggapan_dicari.length > 0 && (
                    <div
                      style={{
                        borderTop: "1px solid var(--garis)",
                        marginTop: "0.65rem",
                        paddingTop: "0.55rem",
                      }}
                    >
                      <strong style={{ fontSize: "0.9rem" }}>
                        Tanggapan ({item.tanggapan_dicari.length}):
                      </strong>
                      {item.tanggapan_dicari.map((tg) => {
                        const tautanWa = buatTautanWhatsApp(
                          tg.kontak_wa,
                          `Halo ${tg.pengguna?.nama || "Kak"}, terkait tanggapan Anda untuk "${item.judul}" di JualLagi.`
                        );
                        return (
                          <div
                            key={tg.id}
                            style={{
                              marginTop: "0.4rem",
                              paddingLeft: "0.65rem",
                              borderLeft: "3px solid var(--hijau-utama)",
                              fontSize: "0.92rem",
                            }}
                          >
                            <p style={{ margin: "0 0 0.15rem 0" }}>
                              <strong>{tg.pengguna?.nama || "Mahasiswa"}</strong>: {tg.pesan}
                            </p>
                            {tautanWa && (
                              <a
                                href={tautanWa}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  color: "var(--hijau-utama)",
                                  fontWeight: 700,
                                  fontSize: "0.85rem",
                                }}
                              >
                                Hubungi WhatsApp →
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <FormTanggapanDicari permintaanId={item.id} sudahMasuk={Boolean(sesi)} />
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
