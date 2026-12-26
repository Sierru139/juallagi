import crypto from "crypto";
import { NextResponse } from "next/server";
import { BATAS_FOTO_MAKS } from "@/lib/konstanta";
import { ambilSesiPengguna } from "@/lib/sesi";
import { ambilNamaBucketFoto, buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiFileFoto } from "@/lib/validasi";

export async function POST(request, { params }) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json({ pesan: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const formData = await request.formData();
    const berkasFoto = formData.get("foto");
    const urutan = formData.get("urutan") || "1";

    const hasilValidasi = validasiFileFoto(berkasFoto, urutan);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();

    // Periksa kepemilikan barang.
    const { data: barang, error: errBarang } = await supabase
      .from("barang")
      .select("id, penjual_id")
      .eq("id", id)
      .maybeSingle();

    if (errBarang || !barang) {
      return NextResponse.json({ pesan: "Barang tidak ditemukan." }, { status: 404 });
    }
    if (barang.penjual_id !== sesi.id) {
      return NextResponse.json(
        { pesan: "Anda tidak berhak mengunggah foto untuk barang ini." },
        { status: 403 }
      );
    }

    // Periksa batas jumlah foto per barang.
    const { count: jumlahSaatIni } = await supabase
      .from("foto_barang")
      .select("id", { count: "exact", head: true })
      .eq("barang_id", id);

    if ((jumlahSaatIni || 0) >= BATAS_FOTO_MAKS) {
      return NextResponse.json(
        { pesan: `Maksimal ${BATAS_FOTO_MAKS} foto untuk setiap barang.` },
        { status: 400 }
      );
    }

    const ekstensi =
      berkasFoto.type === "image/png"
        ? "png"
        : berkasFoto.type === "image/webp"
        ? "webp"
        : "jpg";
    const namaUnik = `${crypto.randomUUID()}.${ekstensi}`;
    const pathStorage = `${id}/${namaUnik}`;
    const bucket = ambilNamaBucketFoto();

    const arrayBuffer = await berkasFoto.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: errUnggah } = await supabase.storage
      .from(bucket)
      .upload(pathStorage, buffer, {
        contentType: berkasFoto.type,
        upsert: false,
      });

    if (errUnggah) {
      return NextResponse.json(
        { pesan: `Gagal mengunggah foto ke penyimpanan (${errUnggah.message}). Pastikan bucket "${bucket}" sudah dibuat di Supabase Storage.` },
        { status: 500 }
      );
    }

    const { data: dataUrl } = supabase.storage.from(bucket).getPublicUrl(pathStorage);

    const { data: fotoBaru, error: errSimpan } = await supabase
      .from("foto_barang")
      .insert({
        barang_id: id,
        url_foto: dataUrl.publicUrl,
        path_storage: pathStorage,
        urutan: hasilValidasi.urutan,
      })
      .select("id, url_foto, urutan")
      .single();

    if (errSimpan) {
      return NextResponse.json(
        { pesan: "Foto terunggah, tetapi gagal menyimpan catatan foto." },
        { status: 500 }
      );
    }

    return NextResponse.json({ pesan: "Foto berhasil diunggah.", foto: fotoBaru }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat mengunggah foto." },
      { status: 500 }
    );
  }
}
