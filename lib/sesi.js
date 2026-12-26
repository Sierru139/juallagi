import crypto from "crypto";
import { cookies } from "next/headers";
import { NAMA_COOKIE_SESI } from "./konstanta";

// Sesi simulasi disimpan dalam cookie httpOnly yang ditandatangani HMAC-SHA256.
// Tidak ada kata sandi yang disimpan di server maupun di database.

const MASA_BERLAKU_DETIK = 60 * 60 * 24 * 7; // 7 hari

function ambilKunciRahasiaSesi() {
  const rahasia = process.env.SESSION_SECRET;
  if (rahasia && rahasia.length >= 16) {
    return rahasia;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET belum diatur atau terlalu pendek (minimal 16 karakter).");
  }
  // Hanya untuk pengembangan lokal jika .env.local belum dilengkapi.
  return "rahasia-lokal-sementara-juallagi-jangan-dipakai-produksi";
}

function buatTandaTangan(dataBase64) {
  return crypto
    .createHmac("sha256", ambilKunciRahasiaSesi())
    .update(dataBase64)
    .digest("base64url");
}

export function buatTokenSesi(pengguna) {
  const muatan = {
    id: pengguna.id,
    nama: pengguna.nama,
    email_kampus: pengguna.email_kampus,
    whatsapp: pengguna.whatsapp || "",
    terverifikasi_simulasi: Boolean(pengguna.terverifikasi_simulasi),
    exp: Math.floor(Date.now() / 1000) + MASA_BERLAKU_DETIK,
  };
  const dataBase64 = Buffer.from(JSON.stringify(muatan), "utf8").toString("base64url");
  const tandaTangan = buatTandaTangan(dataBase64);
  return `${dataBase64}.${tandaTangan}`;
}

export function bacaTokenSesi(token) {
  if (!token || typeof token !== "string") return null;
  const bagian = token.split(".");
  if (bagian.length !== 2) return null;

  const [dataBase64, tandaTanganDiterima] = bagian;
  const tandaTanganBenar = buatTandaTangan(dataBase64);

  const bufA = Buffer.from(tandaTanganDiterima, "utf8");
  const bufB = Buffer.from(tandaTanganBenar, "utf8");
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const muatan = JSON.parse(Buffer.from(dataBase64, "base64url").toString("utf8"));
    if (!muatan || !muatan.id || !muatan.exp) return null;
    if (muatan.exp < Math.floor(Date.now() / 1000)) return null;
    return muatan;
  } catch {
    return null;
  }
}

export async function ambilSesiPengguna() {
  const penyimpananCookie = await cookies();
  const token = penyimpananCookie.get(NAMA_COOKIE_SESI)?.value;
  return bacaTokenSesi(token);
}

export async function tetapkanCookieSesi(pengguna) {
  const penyimpananCookie = await cookies();
  const token = buatTokenSesi(pengguna);
  penyimpananCookie.set(NAMA_COOKIE_SESI, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MASA_BERLAKU_DETIK,
  });
}

export async function hapusCookieSesi() {
  const penyimpananCookie = await cookies();
  penyimpananCookie.set(NAMA_COOKIE_SESI, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
