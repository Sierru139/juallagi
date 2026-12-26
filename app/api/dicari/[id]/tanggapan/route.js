import { NextResponse } from "next/server";
import { ambilSesiPengguna } from "@/lib/sesi";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiTanggapanDicari } from "@/lib/validasi";

export async function POST(request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json(
        { pesan: "Silakan masuk ke akun simulasi untuk menanggapi." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const hasilValidasi = validasiTanggapanDicari(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { data: permintaan } = await supabase
      .from("permintaan_dicari")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (!permintaan) {
      return NextResponse.json({ pesan: "Permintaan tidak ditemukan." }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("tanggapan_dicari")
      .insert({
        permintaan_id: id,
        pengguna_id: sesi.id,
        ...hasilValidasi.data,
      })
      .select("id, pesan, kontak_wa, dibuat_pada")
      .single();

    if (error) {
      return NextResponse.json({ pesan: "Gagal mengirim tanggapan." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Tanggapan berhasil dikirim.", tanggapan: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mengirim tanggapan." },
      { status: 500 }
    );
  }
}
