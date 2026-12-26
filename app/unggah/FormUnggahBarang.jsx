"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BATAS_FOTO_MAKS,
  BATAS_FOTO_MIN,
  DAFTAR_AREA,
  DAFTAR_JENIS,
  DAFTAR_KATEGORI,
  DAFTAR_KONDISI,
} from "@/lib/konstanta";
import { kompresFotoDiBrowser } from "@/lib/kompresFoto";

export default function FormUnggahBarang({ whatsappAwal = "" }) {
  const router = useRouter();
  const [judul, setJudul] = useState("");
  const [jenis, setJenis] = useState("Jual");
  const [kategori, setKategori] = useState(DAFTAR_KATEGORI[0]);
  const [mataKuliah, setMataKuliah] = useState("");
  const [kondisi, setKondisi] = useState("Baik");
  const [deskripsi, setDeskripsi] = useState("");
  const [harga, setHarga] = useState("");
  const [dicariTukar, setDicariTukar] = useState("");
  const [area, setArea] = useState(DAFTAR_AREA[0]);
  const [whatsappKontak, setWhatsappKontak] = useState(whatsappAwal);

  const [daftarFoto, setDaftarFoto] = useState([]); // [{ file, previewUrl, ukuranKb }]
  const [sedangKompres, setSedangKompres] = useState(false);
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [statusProgres, setStatusProgres] = useState("");
  const [pesanError, setPesanError] = useState("");

  async function tanganiPilihFoto(event) {
    setPesanError("");
    const berkasDipilih = Array.from(event.target.files || []);
    if (berkasDipilih.length === 0) return;

    const sisaSlot = BATAS_FOTO_MAKS - daftarFoto.length;
    if (berkasDipilih.length > sisaSlot) {
      setPesanError(`Maksimal ${BATAS_FOTO_MAKS} foto. Anda masih bisa menambah ${sisaSlot} foto.`);
      return;
    }

    setSedangKompres(true);
    try {
      const hasilBaru = [];
      for (const berkas of berkasDipilih) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(berkas.type)) {
          throw new Error("Format foto harus JPG, PNG, atau WebP.");
        }
        const terkompres = await kompresFotoDiBrowser(berkas);
        hasilBaru.push({
          file: terkompres,
          previewUrl: URL.createObjectURL(terkompres),
          ukuranKb: Math.round(terkompres.size / 1024),
        });
      }
      setDaftarFoto((lama) => [...lama, ...hasilBaru]);
    } catch (err) {
      setPesanError(err.message || "Gagal memproses foto.");
    } finally {
      setSedangKompres(false);
      event.target.value = "";
    }
  }

  function hapusFoto(indeks) {
    setDaftarFoto((lama) => {
      const target = lama[indeks];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return lama.filter((_, i) => i !== indeks);
    });
  }

  async function kirimBarang(event) {
    event.preventDefault();
    setPesanError("");

    if (daftarFoto.length < BATAS_FOTO_MIN) {
      setPesanError(`Unggah minimal ${BATAS_FOTO_MIN} foto barang.`);
      return;
    }

    setSedangMengirim(true);
    setStatusProgres("Menyimpan informasi barang...");

    try {
      // 1. Buat data barang terlebih dahulu di server.
      const responsBarang = await fetch("/api/barang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          jenis,
          kategori,
          mata_kuliah_jurusan: mataKuliah,
          kondisi,
          deskripsi,
          harga: jenis === "Jual" ? Number(harga) : null,
          dicari_tukar: jenis === "Tukar" ? dicariTukar : null,
          area,
          whatsapp_kontak: whatsappKontak,
        }),
      });
      const hasilBarang = await responsBarang.json();

      if (!responsBarang.ok) {
        setPesanError(hasilBarang.pesan || "Gagal menyimpan data barang.");
        return;
      }

      const barangId = hasilBarang.barang.id;

      // 2. Unggah foto SATU PER SATU ke server.
      for (let i = 0; i < daftarFoto.length; i += 1) {
        setStatusProgres(`Mengunggah foto ${i + 1} dari ${daftarFoto.length}...`);
        const formFoto = new FormData();
        formFoto.append("foto", daftarFoto[i].file);
        formFoto.append("urutan", String(i + 1));

        const responsFoto = await fetch(`/api/barang/${barangId}/foto`, {
          method: "POST",
          body: formFoto,
        });
        const hasilFoto = await responsFoto.json();

        if (!responsFoto.ok) {
          setPesanError(
            hasilFoto.pesan || `Gagal mengunggah foto ke-${i + 1}. Data barang sudah tersimpan.`
          );
          return;
        }
      }

      setStatusProgres("Selesai! Membuka halaman barang...");
      router.push(`/barang/${barangId}`);
      router.refresh();
    } catch {
      setPesanError("Koneksi ke server gagal. Periksa internet Anda lalu coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <form onSubmit={kirimBarang} className="panel-kertas">
      <div className="bidang-form">
        <label htmlFor="ug-judul">Judul barang</label>
        <input
          id="ug-judul"
          type="text"
          className="input"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Contoh: Buku Kalkulus Purcell Edisi 9"
          required
          minLength={3}
          maxLength={100}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-jenis">Jenis penawaran</label>
        <select
          id="ug-jenis"
          className="select"
          value={jenis}
          onChange={(e) => setJenis(e.target.value)}
        >
          {DAFTAR_JENIS.map((j) => (
            <option key={j} value={j}>
              {j}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-kategori">Kategori</label>
        <select
          id="ug-kategori"
          className="select"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
        >
          {DAFTAR_KATEGORI.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-matkul">Mata kuliah atau jurusan (opsional)</label>
        <input
          id="ug-matkul"
          type="text"
          className="input"
          value={mataKuliah}
          onChange={(e) => setMataKuliah(e.target.value)}
          placeholder="Contoh: Sistem Informasi / Basis Data"
          maxLength={100}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-kondisi">Kondisi barang</label>
        <select
          id="ug-kondisi"
          className="select"
          value={kondisi}
          onChange={(e) => setKondisi(e.target.value)}
        >
          {DAFTAR_KONDISI.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      {jenis === "Jual" ? (
        <div className="bidang-form">
          <label htmlFor="ug-harga">Harga (Rp)</label>
          <input
            id="ug-harga"
            type="number"
            className="input"
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
            min="0"
            step="500"
            placeholder="Contoh: 75000"
            required
          />
          <span className="petunjuk">Masukkan angka tanpa titik atau koma. Tidak boleh negatif.</span>
        </div>
      ) : (
        <div className="bidang-form">
          <label htmlFor="ug-tukar">Barang yang dicari untuk tukar</label>
          <input
            id="ug-tukar"
            type="text"
            className="input"
            value={dicariTukar}
            onChange={(e) => setDicariTukar(e.target.value)}
            placeholder="Contoh: Buku Jaringan Komputer atau Binder B5"
            required
            minLength={3}
            maxLength={200}
          />
        </div>
      )}

      <div className="bidang-form">
        <label htmlFor="ug-area">Area kos atau kampus</label>
        <select
          id="ug-area"
          className="select"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        >
          {DAFTAR_AREA.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-wa">Nomor WhatsApp (opsional)</label>
        <input
          id="ug-wa"
          type="tel"
          className="input"
          value={whatsappKontak}
          onChange={(e) => setWhatsappKontak(e.target.value)}
          placeholder="Contoh: 081234567890"
        />
        <span className="petunjuk">
          Dipakai untuk tombol WhatsApp di halaman barang agar pembeli mudah menghubungi.
        </span>
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-deskripsi">Deskripsi kondisi</label>
        <textarea
          id="ug-deskripsi"
          className="textarea"
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="Jelaskan pemakaian, kekurangan jika ada, dan kelengkapan barang."
          required
          minLength={10}
          maxLength={1500}
        />
      </div>

      <div className="bidang-form">
        <label htmlFor="ug-foto">
          Foto barang ({daftarFoto.length} / {BATAS_FOTO_MAKS})
        </label>
        <input
          id="ug-foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={tanganiPilihFoto}
          disabled={sedangKompres || daftarFoto.length >= BATAS_FOTO_MAKS}
        />
        <span className="petunjuk">
          Pilih 1 sampai 4 foto (JPG, PNG, WebP). Foto otomatis dikompres di browser maksimum 800
          piksel sebelum dikirim satu per satu.
        </span>

        {sedangKompres && <p className="pesan-info">Sedang mengompres foto di browser...</p>}

        {daftarFoto.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
              gap: "0.6rem",
              marginTop: "0.65rem",
            }}
          >
            {daftarFoto.map((item, idx) => (
              <div
                key={item.previewUrl}
                style={{
                  border: "1px solid var(--garis-gelap)",
                  borderRadius: "var(--sudut)",
                  padding: "0.35rem",
                  background: "var(--kertas)",
                }}
              >
                <img
                  src={item.previewUrl}
                  alt={`Pratinjau foto ${idx + 1}`}
                  style={{ width: "100%", height: "95px", objectFit: "cover" }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "0.3rem",
                    fontSize: "0.78rem",
                  }}
                >
                  <span>{item.ukuranKb} KB</span>
                  <button
                    type="button"
                    onClick={() => hapusFoto(idx)}
                    className="tombol tombol-teks-merah"
                    style={{ padding: "0.15rem 0.4rem", fontSize: "0.75rem" }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {statusProgres && sedangMengirim && (
        <div className="pesan-info" role="status">
          {statusProgres}
        </div>
      )}

      {pesanError && (
        <div className="pesan-error" role="alert">
          {pesanError}
        </div>
      )}

      <button
        type="submit"
        className="tombol tombol-utama"
        disabled={sedangMengirim || sedangKompres}
      >
        {sedangMengirim ? "Memproses..." : "Pasang Barang Sekarang"}
      </button>
    </form>
  );
}
