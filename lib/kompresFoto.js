import { LEBAR_FOTO_MAKS_PIKSEL } from "./konstanta";

// Mengompres gambar di browser menggunakan Canvas sebelum dikirim ke server.
// Sisi terpanjang dibatasi maksimum 800 piksel.
export async function kompresFotoDiBrowser(berkasAsli) {
  return new Promise((resolve, reject) => {
    const pembaca = new FileReader();

    pembaca.onerror = () => reject(new Error("Gagal membaca berkas gambar."));

    pembaca.onload = (event) => {
      const gambar = new Image();
      gambar.onerror = () => reject(new Error("Berkas yang dipilih bukan gambar yang valid."));

      gambar.onload = () => {
        let lebar = gambar.width;
        let tinggi = gambar.height;

        if (lebar > LEBAR_FOTO_MAKS_PIKSEL || tinggi > LEBAR_FOTO_MAKS_PIKSEL) {
          if (lebar >= tinggi) {
            tinggi = Math.round((tinggi * LEBAR_FOTO_MAKS_PIKSEL) / lebar);
            lebar = LEBAR_FOTO_MAKS_PIKSEL;
          } else {
            lebar = Math.round((lebar * LEBAR_FOTO_MAKS_PIKSEL) / tinggi);
            tinggi = LEBAR_FOTO_MAKS_PIKSEL;
          }
        }

        const kanvas = document.createElement("canvas");
        kanvas.width = lebar;
        kanvas.height = tinggi;

        const konteks = kanvas.getContext("2d");
        if (!konteks) {
          reject(new Error("Browser tidak mendukung kompresi gambar."));
          return;
        }

        konteks.fillStyle = "#ffffff";
        konteks.fillRect(0, 0, lebar, tinggi);
        konteks.drawImage(gambar, 0, 0, lebar, tinggi);

        kanvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengompres gambar."));
              return;
            }
            const namaBaru = berkasAsli.name.replace(/\.[^.]+$/, "") + ".jpg";
            const berkasHasil = new File([blob], namaBaru, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(berkasHasil);
          },
          "image/jpeg",
          0.78
        );
      };

      gambar.src = event.target.result;
    };

    pembaca.readAsDataURL(berkasAsli);
  });
}
