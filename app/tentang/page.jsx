import {
  DAFTAR_BARANG_TERLARANG,
  NAMA_MEREK,
  SLOGAN,
  TITIK_TEMU_AMAN,
} from "@/lib/konstanta";

export default function HalamanTentang() {
  return (
    <div style={{ maxWidth: "780px", display: "flex", flexDirection: "column", gap: "1rem" }}>
      <section className="panel-kertas">
        <h1 className="judul-bagian">Tentang {NAMA_MEREK}</h1>
        <p style={{ marginTop: 0 }}>
          <strong>Slogan:</strong> {SLOGAN}
        </p>
        <p>
          <strong>{NAMA_MEREK}</strong> adalah <strong>prototipe website</strong> untuk tugas akhir
          Manajemen Proyek (Project Venture Challenge, tema Student Startup) oleh mahasiswa Sistem
          Informasi ([ISI nama tim dan kampus]). Website ini dibuat untuk validasi ide dan bukan
          produk produksi.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Masalah utama yang dijawab (dari wawancara R1–R10):</strong>{" "}
          [ISI tiga masalah teratas dari wawancara R1 sampai R10].
        </p>
      </section>

      <section className="panel-kertas">
        <h2 className="judul-bagian">Cara Kerja</h2>
        <ol style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.6 }}>
          <li>Masuk menggunakan akun simulasi tanpa kata sandi dengan nama dan email kampus.</li>
          <li>Pasang barang bekas yang ingin dijual atau ditukar lengkap dengan foto dan kondisi jujur.</li>
          <li>Cari barang lewat katalog, filter mata kuliah/area, atau papan &quot;Dicari&quot;.</li>
          <li>Hubungi penjual lewat tombol WhatsApp atau ajukan tawar tukar barang.</li>
          <li>Lakukan pertemuan langsung di titik aman kampus, lalu tandai terjual dan beri ulasan simulasi.</li>
        </ol>
      </section>

      <section className="panel-kertas">
        <h2 className="judul-bagian">Tips Aman Bertransaksi</h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.6 }}>
          <li>Utamakan bertemu langsung (COD) di area ramai kampus pada siang hari.</li>
          <li>Periksa fungsi dan kelengkapan barang sebelum menyerahkan uang atau barang tukar.</li>
          <li>Hindari mengirim uang muka (DP) kepada penjual yang belum Anda kenal.</li>
          <li>Gunakan tombol Lapor jika menemukan barang terlarang atau aktivitas mencurigakan.</li>
        </ul>
        <p style={{ margin: "0.75rem 0 0.25rem 0" }}>
          <strong>Saran titik temu aman:</strong>
        </p>
        <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
          {TITIK_TEMU_AMAN.map((titik) => (
            <li key={titik}>{titik}</li>
          ))}
        </ul>
      </section>

      <section className="panel-kertas">
        <h2 className="judul-bagian">Daftar Barang Terlarang</h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.6 }}>
          {DAFTAR_BARANG_TERLARANG.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="panel-kertas">
        <h2 className="judul-bagian">Catatan Privasi &amp; Data</h2>
        <p style={{ marginTop: 0 }}>
          Prototipe ini menyimpan data yang Anda kirimkan (daftar tunggu, data barang, foto barang,
          tawaran tukar, papan Dicari, ulasan, dan laporan) di <strong>server database</strong>{" "}
          (Supabase Postgres dan Storage).
        </p>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.6 }}>
          <li>Akun bersifat simulasi dan <strong>tidak menyimpan kata sandi</strong> apa pun.</li>
          <li>Data pribadi yang diminta seminimal mungkin: nama, email kampus, dan WhatsApp opsional.</li>
          <li>Website ini tidak memasang pelacak pihak ketiga maupun analitik.</li>
          <li>Semua akses database dilakukan lewat server dengan Row Level Security (RLS) aktif.</li>
        </ul>
      </section>
    </div>
  );
}
