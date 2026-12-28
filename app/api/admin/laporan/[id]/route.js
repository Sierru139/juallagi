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
    const statusBaru = body?.status;

    if (!["Baru", "Ditinjau", "Selesai"].includes(statusBaru)) {
      return NextResponse.json({ pesan: "Status laporan tidak valid." }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const { error } = await supabase
      .from("laporan")
      .update({ status: statusBaru })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal memperbarui status laporan." }, { status: 500 });
    }

    return NextResponse.json({ pesan: `Status laporan diubah menjadi ${statusBaru}.` });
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
    const { error } = await supabase.from("laporan").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal menghapus laporan." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Laporan berhasil dihapus." });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
