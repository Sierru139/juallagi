import { redirect } from "next/navigation";
import { ambilSesiPengguna } from "@/lib/sesi";
import FormMasukSimulasi from "./FormMasukSimulasi";

export const dynamic = "force-dynamic";

export default async function HalamanMasuk() {
  const sesi = await ambilSesiPengguna();
  if (sesi) {
    redirect("/profil");
  }

  return (
    <div style={{ maxWidth: "560px" }}>
      <h1 className="judul-bagian">Masuk Akun Mahasiswa</h1>

      <div className="pesan-info">
        Masuk menggunakan nama dan email kampus Anda tanpa kata sandi. Sesi disimpan secara aman
        dalam cookie <code>httpOnly</code> yang ditandatangani server.
      </div>

      <FormMasukSimulasi />
    </div>
  );
}
