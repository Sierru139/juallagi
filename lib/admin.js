import crypto from "crypto";
import { cookies } from "next/headers";
import { NAMA_COOKIE_ADMIN } from "./konstanta";

// Pemeriksaan akses halaman /admin dan API admin di sisi server menggunakan ADMIN_KEY.

function bandingkanAman(teksA, teksB) {
  if (typeof teksA !== "string" || typeof teksB !== "string") return false;
  const hashA = crypto.createHash("sha256").update(teksA).digest();
  const hashB = crypto.createHash("sha256").update(teksB).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function buatNilaiCookieAdmin() {
  const kunciAdmin = process.env.ADMIN_KEY;
  if (!kunciAdmin) return "";
  return crypto.createHash("sha256").update(`juallagi-admin:${kunciAdmin}`).digest("hex");
}

export function verifikasiKunciAdmin(masukanKunci) {
  const kunciBenar = process.env.ADMIN_KEY;
  if (!kunciBenar || !masukanKunci) return false;
  return bandingkanAman(masukanKunci.trim(), kunciBenar.trim());
}

export async function apakahAdminSudahMasuk() {
  if (!process.env.ADMIN_KEY) return false;
  const penyimpananCookie = await cookies();
  const nilaiCookie = penyimpananCookie.get(NAMA_COOKIE_ADMIN)?.value || "";
  const nilaiBenar = buatNilaiCookieAdmin();
  if (!nilaiCookie || !nilaiBenar) return false;
  return bandingkanAman(nilaiCookie, nilaiBenar);
}

export async function tetapkanCookieAdmin() {
  const nilaiBenar = buatNilaiCookieAdmin();
  const penyimpananCookie = await cookies();
  penyimpananCookie.set(NAMA_COOKIE_ADMIN, nilaiBenar, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 4, // 4 jam
  });
}

export async function hapusCookieAdmin() {
  const penyimpananCookie = await cookies();
  penyimpananCookie.set(NAMA_COOKIE_ADMIN, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
