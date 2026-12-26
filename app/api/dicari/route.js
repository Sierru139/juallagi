import { NextResponse } from "next/server";
import { ambilSesiPengguna } from "@/lib/sesi";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiPermintaanDicari } from "@/lib/validasi";

export async function GET() {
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

    if (error) {
      return NextResponse.json({ pesan: "Gagal memuat papan Dicari." }, { status: 500 });
    }

    return NextResponse.json({ permintaan: data || [] });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Gagal memuat papan Dicari." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json(
        { pesan: "Silakan masuk ke akun simulasi untuk memposting permintaan." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const hasilValidasi = validasiPermintaanDicari(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { data, error } = await supabase
      .from("permintaan_dicari")
      .insert({
        pengguna_id: sesi.id,
        ...hasilValidasi.data,
      })
      .select("id, judul")
      .single();

    if (error) {
      return NextResponse.json({ pesan: "Gagal menyimpan permintaan barang." }, { status: 500 });
    }

    return NextResponse.json(
      { pesan: "Permintaan berhasil ditempel di papan Dicari.", permintaan: data },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat menyimpan permintaan." },
      { status: 500 }
    );
  }
}
