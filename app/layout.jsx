import { Archivo_Narrow, Atkinson_Hyperlegible } from "next/font/google";
import HeaderSitus from "@/components/HeaderSitus";
import FooterSitus from "@/components/FooterSitus";
import { NAMA_MEREK, SLOGAN } from "@/lib/konstanta";
import "./globals.css";

const fontJudul = Archivo_Narrow({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-judul",
});

const fontIsi = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-isi",
});

export const metadata = {
  title: `${NAMA_MEREK} — Jual-Beli dan Tukar Barang Bekas Mahasiswa (Prototipe)`,
  description: `Prototipe platform jual-beli dan tukar barang bekas khusus mahasiswa. ${SLOGAN}`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${fontJudul.variable} ${fontIsi.variable}`}>
      <body>
        <HeaderSitus />
        <main className="halaman-utama">
          <div className="wadah">{children}</div>
        </main>
        <FooterSitus />
      </body>
    </html>
  );
}
