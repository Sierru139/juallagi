import { createClient } from "@supabase/supabase-js";

// Klien Supabase khusus server menggunakan Service Role Key.
// JANGAN pernah mengimpor berkas ini dari komponen klien ("use client").
export function buatKlienSupabaseServer() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Koneksi database belum dikonfigurasi. Pastikan SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah diisi di environment variable server."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function ambilNamaBucketFoto() {
  return process.env.SUPABASE_BUCKET_FOTO || "foto-barang";
}

export function apakahSupabaseTerkonfigurasi() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
