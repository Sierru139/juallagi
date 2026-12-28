import { NextResponse } from "next/server";
import { hapusCookieAdmin, tetapkanCookieAdmin, verifikasiKunciAdmin } from "@/lib/admin";

// Pembatas percobaan salah kunci admin sederhana di memori server.
// Maksimal 5 percobaan gagal per 10 menit per alamat IP.
const BATAS_GAGAL = 5;
const JENDELA_MS = 10 * 60 * 1000;
const catatanGagal = new Map();

function ambilIpKlien(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "lokal";
}

function cekApakahDibatasi(ip) {
  const data = catatanGagal.get(ip);
  if (!data) return false;
  if (Date.now() > data.berakhirPada) {
    catatanGagal.delete(ip);
    return false;
  }
  return data.jumlah >= BATAS_GAGAL;
}

function catatKegagalan(ip) {
  const sekarang = Date.now();
  const data = catatanGagal.get(ip);
  if (!data || sekarang > data.berakhirPada) {
    catatanGagal.set(ip, { jumlah: 1, berakhirPada: sekarang + JENDELA_MS });
    return;
  }
  data.jumlah += 1;
}

export async function POST(request) {
  try {
    if (!process.env.ADMIN_KEY) {
      return NextResponse.json(
        { pesan: "ADMIN_KEY belum diatur di environment variable server." },
        { status: 500 }
      );
    }

    const ip = ambilIpKlien(request);
    if (cekApakahDibatasi(ip)) {
      return NextResponse.json(
        { pesan: "Terlalu banyak percobaan gagal. Silakan tunggu 10 menit sebelum mencoba lagi." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const kunci = body?.admin_key || "";

    if (!verifikasiKunciAdmin(kunci)) {
      catatKegagalan(ip);
      return NextResponse.json({ pesan: "Kunci admin tidak valid." }, { status: 401 });
    }

    catatanGagal.delete(ip);
    await tetapkanCookieAdmin();
    return NextResponse.json({ pesan: "Berhasil masuk sebagai admin." });
  } catch {
    return NextResponse.json({ pesan: "Gagal memverifikasi kunci admin." }, { status: 500 });
  }
}

export async function DELETE() {
  await hapusCookieAdmin();
  return NextResponse.json({ pesan: "Berhasil keluar dari halaman admin." });
}
