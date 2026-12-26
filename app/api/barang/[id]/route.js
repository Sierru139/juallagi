import { NextResponse } from "next/server";
import { ambilDetailBarang } from "@/lib/dataBarang";
import { ambilSesiPengguna } from "@/lib/sesi";
import { ambilNamaBucketFoto, buatKlienSupabaseServer } from "@/lib/supabaseServer";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const barang = await ambilDetailBarang(id);
    if (!barang) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ barang });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Gagal memuat detail barang." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json({ pesan: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }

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
    const { data: barangLama, error: errCari } = await supabase
      .from("barang")
      .select("id, penjual_id")
      .eq("id", id)
      .maybeSingle();

    if (errCari || !barangLama) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }

    if (barangLama.penjual_id !== sesi.id) {
      return NextResponse.json(
        { pesan: "Anda bukan pemilik barang ini." },
        { status: 403 }
      );
    }

    const { error: errUbah } = await supabase
      .from("barang")
      .update({ status: statusBaru })
      .eq("id", id);

    if (errUbah) {
      return NextResponse.json({ pesan: "Gagal memperbarui status barang." }, { status: 500 });
    }

    return NextResponse.json({ pesan: `Status diubah menjadi ${statusBaru}.`, status: statusBaru });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mengubah status." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json({ pesan: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const supabase = buatKlienSupabaseServer();

    const { data: barangLama, error: errCari } = await supabase
      .from("barang")
      .select("id, penjual_id, foto_barang (path_storage)")
      .eq("id", id)
      .maybeSingle();

    if (errCari || !barangLama) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }

    if (barangLama.penjual_id !== sesi.id) {
      return NextResponse.json(
        { pesan: "Anda bukan pemilik barang ini." },
        { status: 403 }
      );
    }

    // Hapus berkas di Supabase Storage jika ada.
    const daftarPath = (barangLama.foto_barang || [])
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
      { pesan: err.message || "Terjadi kesalahan saat menghapus barang." },
      { status: 500 }
    );
  }
}
