import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { tetapkanCookieSesi } from "@/lib/sesi";
import { validasiMasukSimulasi } from "@/lib/validasi";

export async function POST(request) {
  try {
    const body = await request.json();
    const hasilValidasi = validasiMasukSimulasi(body);

    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const { nama, email_kampus, whatsapp, terverifikasi_simulasi } = hasilValidasi.data;
    const supabase = buatKlienSupabaseServer();

    const { data: pengguna, error } = await supabase
      .from("pengguna")
      .upsert(
        {
          nama,
          email_kampus,
          whatsapp,
          terverifikasi_simulasi,
        },
        { onConflict: "email_kampus" }
      )
      .select("id, nama, email_kampus, whatsapp, terverifikasi_simulasi")
      .single();

    if (error || !pengguna) {
      return NextResponse.json(
        { pesan: "Gagal menyimpan akun simulasi di server." },
        { status: 500 }
      );
    }

    await tetapkanCookieSesi(pengguna);

    return NextResponse.json({
      pesan: "Berhasil masuk ke akun simulasi.",
      pengguna,
    });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat masuk." },
      { status: 500 }
    );
  }
}
