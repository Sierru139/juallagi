import { buatKlienSupabaseServer } from "./supabaseServer";
import { hitungRataRating } from "./format";

// Fungsi kueri data barang di sisi server.

export async function ambilDaftarBarang(filter = {}) {
  const supabase = buatKlienSupabaseServer();

  let kueri = supabase
    .from("barang")
    .select(
      `
      id,
      judul,
      jenis,
      kategori,
      mata_kuliah_jurusan,
      kondisi,
      harga,
      dicari_tukar,
      area,
      status,
      dibuat_pada,
      penjual:pengguna!barang_penjual_id_fkey (id, nama, terverifikasi_simulasi),
      foto_barang (id, url_foto, urutan)
    `
    );

  if (filter.q) {
    const kata = filter.q.trim().replace(/[,%()]/g, " ");
    if (kata) {
      kueri = kueri.or(
        `judul.ilike.%${kata}%,deskripsi.ilike.%${kata}%,mata_kuliah_jurusan.ilike.%${kata}%`
      );
    }
  }
  if (filter.kategori) kueri = kueri.eq("kategori", filter.kategori);
  if (filter.kondisi) kueri = kueri.eq("kondisi", filter.kondisi);
  if (filter.jenis) kueri = kueri.eq("jenis", filter.jenis);
  if (filter.area) kueri = kueri.eq("area", filter.area);
  if (filter.matkul) {
    const matkulBersih = filter.matkul.trim().replace(/[,%()]/g, " ");
    if (matkulBersih) kueri = kueri.ilike("mata_kuliah_jurusan", `%${matkulBersih}%`);
  }
  if (filter.hargaMin !== undefined && filter.hargaMin !== "") {
    const min = Number(filter.hargaMin);
    if (!Number.isNaN(min) && min >= 0) kueri = kueri.gte("harga", min);
  }
  if (filter.hargaMaks !== undefined && filter.hargaMaks !== "") {
    const maks = Number(filter.hargaMaks);
    if (!Number.isNaN(maks) && maks >= 0) kueri = kueri.lte("harga", maks);
  }
  if (filter.hanyaTersedia) {
    kueri = kueri.eq("status", "Tersedia");
  }

  if (filter.urut === "harga_terendah") {
    kueri = kueri.order("harga", { ascending: true, nullsFirst: false });
  } else {
    kueri = kueri.order("dibuat_pada", { ascending: false });
  }

  if (filter.batas) {
    kueri = kueri.limit(filter.batas);
  }

  const { data, error } = await kueri;
  if (error) {
    throw new Error("Gagal memuat daftar barang dari server.");
  }

  return (data || []).map((item) => {
    const fotoTerurut = [...(item.foto_barang || [])].sort((a, b) => a.urutan - b.urutan);
    return {
      ...item,
      foto_utama: fotoTerurut[0]?.url_foto || null,
      foto_barang: fotoTerurut,
    };
  });
}

export async function ambilDetailBarang(id) {
  const supabase = buatKlienSupabaseServer();

  const { data: barang, error } = await supabase
    .from("barang")
    .select(
      `
      id,
      penjual_id,
      judul,
      jenis,
      kategori,
      mata_kuliah_jurusan,
      kondisi,
      deskripsi,
      harga,
      dicari_tukar,
      area,
      whatsapp_kontak,
      status,
      dibuat_pada,
      penjual:pengguna!barang_penjual_id_fkey (id, nama, email_kampus, whatsapp, terverifikasi_simulasi),
      foto_barang (id, url_foto, urutan)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail barang dari server.");
  }
  if (!barang) return null;

  const [hasilUlasanPenjual, hasilTawaran] = await Promise.all([
    supabase
      .from("ulasan")
      .select("id, barang_id, pembeli_id, rating, komentar, dibuat_pada")
      .eq("penjual_id", barang.penjual_id)
      .order("dibuat_pada", { ascending: false }),
    supabase
      .from("tawaran_tukar")
      .select(
        `
        id,
        barang_ditawarkan,
        pesan,
        dibuat_pada,
        penawar:pengguna!tawaran_tukar_penawar_id_fkey (id, nama, terverifikasi_simulasi)
      `
      )
      .eq("barang_id", barang.id)
      .order("dibuat_pada", { ascending: false }),
  ]);

  const ulasanPenjual = hasilUlasanPenjual.data || [];
  const statistikRating = hitungRataRating(ulasanPenjual);
  const fotoTerurut = [...(barang.foto_barang || [])].sort((a, b) => a.urutan - b.urutan);

  return {
    ...barang,
    foto_barang: fotoTerurut,
    statistik_rating: statistikRating,
    ulasan_barang: ulasanPenjual.filter((u) => u.barang_id === barang.id),
    tawaran_tukar: hasilTawaran.data || [],
  };
}
