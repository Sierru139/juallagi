import { NextResponse } from "next/server";
import { apakahAdminSudahMasuk } from "@/lib/admin";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";

export async function DELETE(_request, { params }) {
  const diizinkan = await apakahAdminSudahMasuk();
  if (!diizinkan) {
    return NextResponse.json({ pesan: "Akses admin diperlukan." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const supabase = buatKlienSupabaseServer();
    const { error } = await supabase.from("permintaan_dicari").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal menghapus permintaan." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Permintaan berhasil dihapus." });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
