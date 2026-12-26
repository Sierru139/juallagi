import { NextResponse } from "next/server";
import { apakahAdminSudahMasuk } from "@/lib/admin";
import { amankanSelCsv } from "@/lib/format";
import { buatKlienSupabaseServer } from "@/lib/supabaseServer";

export async function GET() {
  const diizinkan = await apakahAdminSudahMasuk();
  if (!diizinkan) {
    return NextResponse.json({ pesan: "Akses admin diperlukan." }, { status: 401 });
  }

  try {
    const supabase = buatKlienSupabaseServer();
    const { data, error } = await supabase
      .from("daftar_tunggu")
      .select("nama, email_kampus, fakultas, minat, dibuat_pada")
      .order("dibuat_pada", { ascending: false });

    if (error) {
      return NextResponse.json({ pesan: "Gagal membaca data daftar tunggu." }, { status: 500 });
    }

    const barisHeader = ["Nama", "Email Kampus", "Fakultas", "Minat", "Tanggal Daftar"]
      .map(amankanSelCsv)
      .join(",");

    const barisData = (data || []).map((item) =>
      [item.nama, item.email_kampus, item.fakultas, item.minat, item.dibuat_pada]
        .map(amankanSelCsv)
        .join(",")
    );

    const isiCsv = [barisHeader, ...barisData].join("\r\n");

    return new NextResponse(isiCsv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="daftar-tunggu-juallagi.csv"',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { pesan: err.message || "Gagal membuat berkas CSV." },
      { status: 500 }
    );
  }
}
