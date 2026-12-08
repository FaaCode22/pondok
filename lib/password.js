import { randomInt } from "crypto";

// Tanpa karakter yang mirip (0/O, 1/l/I) agar mudah dibaca saat disampaikan
const HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

export function passwordAcak(panjang = 10) {
  let s = "";
  for (let i = 0; i < panjang; i++) s += HURUF[randomInt(HURUF.length)];
  return s;
}
