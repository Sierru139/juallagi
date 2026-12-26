import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiDaftarTunggu } from "@/lib/validasi";

export async function POST(request) {
  try {
    const body = await request.json();
    const hasilValidasi = validasiDaftarTunggu(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { data, error } = await supabase
      .from("daftar_tunggu")
      .insert(hasilValidasi.data)
      .select("id, nama")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { pesan: "Email kampus ini sudah terdaftar di daftar tunggu." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { pesan: "Gagal menyimpan pendaftaran daftar tunggu." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { pesan: `Terima kasih ${data.nama}, email Anda sudah dicatat di daftar tunggu.`, data },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
