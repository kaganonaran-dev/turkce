/**
 * Sayıları Türkçe yazıya çevirme (fatura, çek, senet için).
 */

const BIRLER = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const ONLAR = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const BASAMAKLAR = ["", "bin", "milyon", "milyar", "trilyon", "katrilyon", "kentilyon"];

function ucluYaz(n: number): string[] {
  const yuzler = Math.floor(n / 100);
  const onlar = Math.floor((n % 100) / 10);
  const birler = n % 10;
  const kelimeler: string[] = [];
  if (yuzler === 1) kelimeler.push("yüz");
  else if (yuzler > 1) kelimeler.push(BIRLER[yuzler]!, "yüz");
  if (onlar > 0) kelimeler.push(ONLAR[onlar]!);
  if (birler > 0) kelimeler.push(BIRLER[birler]!);
  return kelimeler;
}

export interface YaziSecenekleri {
  /** Kelimeleri bitişik yazar: `"yüzaltmışbeş"`. Varsayılan: `false` */
  bitisik?: boolean;
}

function tamsayiyaDonustur(sayi: number | bigint): bigint {
  if (typeof sayi === "bigint") return sayi;
  if (!Number.isFinite(sayi) || !Number.isInteger(sayi)) {
    throw new TypeError(`Tam sayı bekleniyordu: ${sayi}`);
  }
  if (!Number.isSafeInteger(sayi)) {
    throw new RangeError(`Sayı güvenli aralığın dışında, bigint kullanın: ${sayi}`);
  }
  return BigInt(sayi);
}

/**
 * Tam sayıyı Türkçe yazıya çevirir.
 * `165` -> `"yüz altmış beş"`, `1000` -> `"bin"`, `-12` -> `"eksi on iki"`
 */
export function sayiyiYaziyaCevir(sayi: number | bigint, secenekler: YaziSecenekleri = {}): string {
  let n = tamsayiyaDonustur(sayi);
  const ayrac = secenekler.bitisik ? "" : " ";
  if (n === 0n) return "sıfır";

  const eksi = n < 0n;
  if (eksi) n = -n;

  const gruplar: number[] = [];
  while (n > 0n) {
    gruplar.push(Number(n % 1000n));
    n /= 1000n;
  }
  if (gruplar.length > BASAMAKLAR.length) {
    throw new RangeError("Sayı desteklenen en büyük basamağı (kentilyon) aşıyor");
  }

  const kelimeler: string[] = [];
  for (let i = gruplar.length - 1; i >= 0; i--) {
    const g = gruplar[i]!;
    if (g === 0) continue;
    // "bir bin" değil "bin" denir.
    if (!(i === 1 && g === 1)) kelimeler.push(...ucluYaz(g));
    if (BASAMAKLAR[i]) kelimeler.push(BASAMAKLAR[i]!);
  }
  if (eksi) kelimeler.unshift("eksi");
  return kelimeler.join(ayrac);
}

export interface ParaSecenekleri extends YaziSecenekleri {
  /** Para birimi adı. Varsayılan: `"Türk lirası"` */
  birim?: string;
  /** Alt birim adı. Varsayılan: `"kuruş"` */
  altBirim?: string;
  /** Sonucu büyük harfe çevirir (Türkçe kurallarıyla). */
  buyukHarf?: boolean;
  /** Başına "yalnız" ekler (fatura/çek usulü). */
  yalniz?: boolean;
}

function kurusaCevir(tutar: number | string | bigint): bigint {
  if (typeof tutar === "bigint") return tutar * 100n;
  const metin = typeof tutar === "number" ? tutar.toFixed(2) : tutar.trim().replace(",", ".");
  const m = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(metin);
  if (!m) throw new TypeError(`Geçersiz tutar: ${tutar}`);
  const kurus = BigInt(m[2]!) * 100n + BigInt((m[3] ?? "0").padEnd(2, "0"));
  return m[1] ? -kurus : kurus;
}

/**
 * Para tutarını yazıya çevirir.
 * `165.4` -> `"yüz altmış beş Türk lirası kırk kuruş"`
 *
 * Kayan nokta hatalarından kaçınmak için tutarı string olarak da verebilirsiniz: `"165,40"`.
 */
export function paraYaziyla(tutar: number | string | bigint, secenekler: ParaSecenekleri = {}): string {
  const birim = secenekler.birim ?? "Türk lirası";
  const altBirim = secenekler.altBirim ?? "kuruş";
  const ayrac = secenekler.bitisik ? "" : " ";

  let kurus = kurusaCevir(tutar);
  const eksi = kurus < 0n;
  if (eksi) kurus = -kurus;
  const lira = kurus / 100n;
  const kalan = kurus % 100n;

  const parcalar: string[] = [];
  if (secenekler.yalniz) parcalar.push("yalnız");
  if (eksi) parcalar.push("eksi");
  if (lira > 0n || kalan === 0n) {
    parcalar.push(sayiyiYaziyaCevir(lira, secenekler), birim.split(" ").join(ayrac));
  }
  if (kalan > 0n) parcalar.push(sayiyiYaziyaCevir(kalan, secenekler), altBirim);

  let sonuc = parcalar.join(ayrac);
  if (secenekler.buyukHarf) {
    sonuc = sonuc.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
  }
  return sonuc;
}
