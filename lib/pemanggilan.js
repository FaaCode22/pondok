import { POIN_KELUAR, NAMA_PONDOK } from "./rules";
import { waLink } from "./time";

// Pesan WhatsApp pemberitahuan pemanggilan orang tua (poin >= 50)
export function waPemanggilan(santri, wali) {
  const teks = santri.poin >= POIN_KELUAR
    ? `Assalamu'alaikum Bapak/Ibu ${wali.nama}. Dari petugas keamanan ${NAMA_PONDOK}. Poin pelanggaran ananda ${santri.nama} telah mencapai ${santri.poin} (batas ${POIN_KELUAR}), sehingga sesuai tata tertib ananda dapat dikeluarkan dari pondok. Bapak/Ibu akan mendapatkan surat pemanggilan orang tua. Mohon kesediaan untuk hadir. Terima kasih.`
    : `Assalamu'alaikum Bapak/Ibu ${wali.nama}. Dari petugas keamanan ${NAMA_PONDOK}. Poin pelanggaran ananda ${santri.nama} telah mencapai ${santri.poin}. Sesuai tata tertib, Bapak/Ibu akan mendapatkan surat pemanggilan orang tua untuk hadir ke pondok. Mohon kesediaannya. Terima kasih.`;
  return waLink(wali.phone, teks);
}

// Pesan WhatsApp alasan penolakan izin pulang oleh pengasuh
export function waPenolakan(izin, santri, wali) {
  const teks = `Assalamu'alaikum Bapak/Ibu ${wali.nama}. Mohon maaf, pengajuan izin pulang ananda ${santri.nama} (${izin.jadwal}) belum dapat disetujui oleh pengasuh. Alasan: ${izin.alasan}. Untuk informasi lebih lanjut silakan menghubungi petugas keamanan. Terima kasih.`;
  return waLink(wali.phone, teks);
}
