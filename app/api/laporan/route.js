import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiLaporan } from "@/lib/validasi";

export async function POST(request) {
  try {
    const body = await request.json();
    const hasilValidasi = validasiLaporan(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { data, error } = await supabase
      .from("laporan")
      .insert({
        ...hasilValidasi.data,
        status: "Baru",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ pesan: "Gagal mengirim laporan ke server." }, { status: 500 });
    }

    return NextResponse.json(
      { pesan: "Laporan telah diterima dan akan tampil di halaman moderasi admin.", id: data.id },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mengirim laporan." },
      { status: 500 }
    );
  }
}
