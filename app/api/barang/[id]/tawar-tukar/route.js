import { NextResponse } from "next/server";
import { ambilSesiPengguna } from "@/lib/sesi";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiTawaranTukar } from "@/lib/validasi";

export async function POST(request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json(
        { pesan: "Silakan masuk ke akun simulasi untuk mengajukan tawar tukar." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const hasilValidasi = validasiTawaranTukar(body);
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
    if (barang.status === "Terjual") {
      return NextResponse.json(
        { pesan: "Barang ini sudah terjual sehingga tidak dapat ditawar." },
        { status: 400 }
      );
    }
    if (barang.penjual_id === sesi.id) {
      return NextResponse.json(
        { pesan: "Anda tidak bisa mengajukan tukar pada barang sendiri." },
        { status: 400 }
      );
    }

    const { data: tawaran, error } = await supabase
      .from("tawaran_tukar")
      .insert({
        barang_id: id,
        penawar_id: sesi.id,
        ...hasilValidasi.data,
      })
      .select("id, barang_ditawarkan, pesan, dibuat_pada")
      .single();

    if (error) {
      return NextResponse.json({ pesan: "Gagal mengirim tawaran tukar." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Tawaran tukar berhasil dikirim.", tawaran }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mengirim tawaran tukar." },
      { status: 500 }
    );
  }
}
