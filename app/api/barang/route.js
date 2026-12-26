import { NextResponse } from "next/server";
import { ambilDaftarBarang } from "@/lib/dataBarang";
import { ambilSesiPengguna } from "@/lib/sesi";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";
import { validasiBarang } from "@/lib/validasi";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const barang = await ambilDaftarBarang({
      q: searchParams.get("q") || "",
      kategori: searchParams.get("kategori") || "",
      kondisi: searchParams.get("kondisi") || "",
      jenis: searchParams.get("jenis") || "",
      area: searchParams.get("area") || "",
      matkul: searchParams.get("matkul") || "",
      hargaMin: searchParams.get("hargaMin") || "",
      hargaMaks: searchParams.get("hargaMaks") || "",
      urut: searchParams.get("urut") || "terbaru",
    });

    return NextResponse.json({ barang });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Gagal mengambil daftar barang." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const sesi = await ambilSesiPengguna();
    if (!sesi) {
      return NextResponse.json(
        { pesan: "Silakan masuk ke akun simulasi terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const hasilValidasi = validasiBarang(body);
    if (!hasilValidasi.valid) {
      return NextResponse.json({ pesan: hasilValidasi.pesan }, { status: 400 });
    }

    const supabase = buatKlienSupabaseServer();
    const dataSimpan = {
      ...hasilValidasi.data,
      penjual_id: sesi.id,
      status: "Tersedia",
    };

    const { data: barangBaru, error } = await supabase
      .from("barang")
      .insert(dataSimpan)
      .select("id, judul")
      .single();

    if (error || !barangBaru) {
      return NextResponse.json(
        { pesan: "Gagal menyimpan data barang ke server." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { pesan: "Data barang berhasil dibuat.", barang: barangBaru },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Terjadi kesalahan saat menyimpan barang." },
      { status: 500 }
    );
  }
}
