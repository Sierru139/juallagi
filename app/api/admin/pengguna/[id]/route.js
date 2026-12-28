import { NextResponse } from "next/server";
import { apakahAdminSudahMasuk } from "@/lib/admin";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";

export async function PATCH(request, { params }) {
  const diizinkan = await apakahAdminSudahMasuk();
  if (!diizinkan) {
    return NextResponse.json({ pesan: "Akses admin diperlukan." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const statusBaru = Boolean(body?.terverifikasi_simulasi);

    const supabase = buatKlienSupabaseServer();
    const { error } = await supabase
      .from("pengguna")
      .update({ terverifikasi_simulasi: statusBaru })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal memperbarui status pengguna." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Status pengguna berhasil diperbarui." });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const diizinkan = await apakahAdminSudahMasuk();
  if (!diizinkan) {
    return NextResponse.json({ pesan: "Akses admin diperlukan." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const supabase = buatKlienSupabaseServer();
    const { error } = await supabase.from("pengguna").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal menghapus pengguna." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Pengguna dan data terkait berhasil dihapus." });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
