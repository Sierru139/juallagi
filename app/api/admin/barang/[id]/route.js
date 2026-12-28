import { NextResponse } from "next/server";
import { apakahAdminSudahMasuk } from "@/lib/admin";
import { ambilNamaBucketFoto, buatKlienSupabaseServer } from "@/lib/supabaseServer";

export async function PATCH(request, { params }) {
  const diizinkan = await apakahAdminSudahMasuk();
  if (!diizinkan) {
    return NextResponse.json({ pesan: "Akses admin diperlukan." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const statusBaru = body?.status;

    if (!["Tersedia", "Terjual"].includes(statusBaru)) {
      return NextResponse.json(
        { pesan: "Status barang hanya boleh Tersedia atau Terjual." },
        { status: 400 }
      );
    }

    const supabase = buatKlienSupabaseServer();
    const { error } = await supabase
      .from("barang")
      .update({ status: statusBaru })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ pesan: "Gagal mengubah status barang." }, { status: 500 });
    }

    return NextResponse.json({ pesan: `Status barang diubah menjadi ${statusBaru}.` });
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

    const { data: barang, error: errCari } = await supabase
      .from("barang")
      .select("id, foto_barang (path_storage)")
      .eq("id", id)
      .maybeSingle();

    if (errCari || !barang) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }

    // Hapus berkas foto di Supabase Storage jika ada.
    const daftarPath = (barang.foto_barang || [])
      .map((f) => f.path_storage)
      .filter(Boolean);

    if (daftarPath.length > 0) {
      await supabase.storage.from(ambilNamaBucketFoto()).remove(daftarPath);
    }

    const { error: errHapus } = await supabase.from("barang").delete().eq("id", id);
    if (errHapus) {
      return NextResponse.json({ pesan: "Gagal menghapus barang." }, { status: 500 });
    }

    return NextResponse.json({ pesan: "Barang berhasil dihapus." });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
