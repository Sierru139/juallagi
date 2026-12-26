import { NextResponse } from "next/server";
import { hapusCookieAdmin, tetapkanCookieAdmin, verifikasiKunciAdmin } from "@/lib/admin";

export async function POST(request) {
  try {
    if (!process.env.ADMIN_KEY) {
      return NextResponse.json(
        { pesan: "ADMIN_KEY belum diatur di environment variable server." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const kunci = body?.admin_key || "";

    if (!verifikasiKunciAdmin(kunci)) {
      return NextResponse.json({ pesan: "Kunci admin tidak valid." }, { status: 401 });
    }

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
