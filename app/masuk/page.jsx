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
      <h1 className="judul-bagian">Masuk Akun Simulasi</h1>

      <div className="pesan-info">
        <strong>Catatan Penting:</strong> Ini adalah <strong>akun simulasi tanpa kata sandi</strong>{" "}
        khusus untuk validasi prototipe tugas kuliah. Kami tidak meminta maupun menyimpan kata sandi
        apa pun, dan tidak mengirim email verifikasi sungguhan. Sesi disimpan dalam cookie{" "}
        <code>httpOnly</code> yang ditandatangani server.
      </div>

      <FormMasukSimulasi />
    </div>
  );
}
