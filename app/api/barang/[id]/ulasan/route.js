import { NextResponse } from "next/server";
import { ambilSesiPengguna } from "@/lib/sesi";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiUlasan } from "@/lib/validasi";

export async function POST(request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json(
        { pesan: "Silakan masuk ke akun simulasi untuk memberi ulasan." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const hasilValidasi = validasiUlasan(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { data: barang } = await supabase
      .from("barang")
      .select("id, penjual_id, status")
      .eq("id", id)
      .maybeSingle();

    if (!barang) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }
    if (barang.status !== "Terjual") {
      return NextResponse.json(
        { pesan: "Ulasan hanya bisa dikirim setelah barang ditandai Terjual." },
        { status: 400 }
      );
    }
    if (barang.penjual_id === sesi.id) {
      return NextResponse.json(
        { pesan: "Penjual tidak dapat mengulas barang miliknya sendiri." },
        { status: 400 }
      );
    }

    const { data: ulasan, error } = await supabase
      .from("ulasan")
      .insert({
        barang_id: id,
        penjual_id: barang.penjual_id,
        pembeli_id: sesi.id,
        ...hasilValidasi.data,
      })
      .select("id, rating, komentar, dibuat_pada")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { pesan: "Anda sudah pernah memberi ulasan untuk barang ini." },
          { status: 409 }
        );
      }
      return NextResponse.json({ pesan: "Gagal menyimpan ulasan." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Ulasan simulasi berhasil disimpan.", ulasan }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat menyimpan ulasan." },
      { status: 500 }
    );
  }
}
