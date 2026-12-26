import { NextResponse } from "next/server";
import { hapusCookieSesi } from "@/lib/sesi";

export async function POST() {
  await hapusCookieSesi();
  return NextResponse.json({ pesan: "Berhasil keluar dari akun simulasi." });
}
