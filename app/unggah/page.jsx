import Link from "next/link";
import { ambilSesiPengguna } from "@/lib/sesi";
import FormUnggahBarang from "./FormUnggahBarang";

export const dynamic = "force-dynamic";

export default async function HalamanUnggah() {
  const sesi = await ambilSesiPengguna();

  return (
    <div style={{ maxWidth: "700px" }}>
      <h1 className="judul-bagian">Pasang Barang Baru</h1>
      <p className="teks-redup" style={{ marginTop: 0 }}>
        Tempelkan barang bekas yang ingin Anda jual atau tukar kepada sesama mahasiswa.
      </p>

      {!sesi ? (
        <div className="panel-kertas">
          <p style={{ marginTop: 0 }}>
            Untuk memasang barang, Anda perlu masuk menggunakan akun simulasi terlebih dahulu.
          </p>
          <Link href="/masuk" className="tombol tombol-utama">
            Masuk ke Akun Simulasi
          </Link>
        </div>
      ) : (
        <FormUnggahBarang whatsappAwal={sesi.whatsapp || ""} />
      )}
    </div>
  );
}
