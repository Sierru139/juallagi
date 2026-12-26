import { ambilSesiPengguna } from "@/lib/sesi";
import FormLapor from "./FormLapor";

export const dynamic = "force-dynamic";

export default async function HalamanLapor({ searchParams }) {
  const [params, sesi] = await Promise.all([searchParams, ambilSesiPengguna()]);

  return (
    <div style={{ maxWidth: "620px" }}>
      <h1 className="judul-bagian">Lapor Barang atau Pengguna</h1>
      <p className="teks-redup" style={{ marginTop: 0 }}>
        Laporan Anda akan masuk ke daftar moderasi di halaman admin prototipe untuk ditinjau tim.
      </p>

      <FormLapor
        jenisAwal={params?.jenis || "Barang"}
        targetIdAwal={params?.targetId || ""}
        namaTargetAwal={params?.namaTarget || ""}
        namaPelaporAwal={sesi?.nama || ""}
        emailPelaporAwal={sesi?.email_kampus || ""}
      />
    </div>
  );
}
