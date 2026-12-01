/**
 * Türkçe metin araçları.
 *
 * JavaScript'in varsayılan `toUpperCase` / `toLowerCase` fonksiyonları
 * Türkçe'deki i/İ ve ı/I harflerini yanlış çevirir:
 *   "istanbul".toUpperCase()  -> "ISTANBUL"  (yanlış, doğrusu "İSTANBUL")
 *   "IŞIK".toLowerCase()      -> "işik"      (yanlış, doğrusu "ışık")
 * Bu modül, ortamın ICU/locale desteğinden bağımsız olarak doğru sonuç verir.
 */

const ALFABE = "abcçdefgğhıijklmnoöprsştuüvyz";

const ASCII_HARITA: Record<string, string> = {
  ç: "c", Ç: "C",
  ğ: "g", Ğ: "G",
  ı: "i", I: "I",
  İ: "I", i: "i",
  ö: "o", Ö: "O",
  ş: "s", Ş: "S",
  ü: "u", Ü: "U",
  â: "a", Â: "A",
  î: "i", Î: "I",
  û: "u", Û: "U",
};

/** Türkçe kurallarına göre büyük harfe çevirir. `"istanbul"` -> `"İSTANBUL"` */
export function buyukHarf(metin: string): string {
  return metin.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
}

/** Türkçe kurallarına göre küçük harfe çevirir. `"IŞIK"` -> `"ışık"` */
export function kucukHarf(metin: string): string {
  return metin.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
}

/** Her kelimenin ilk harfini büyük, kalanını küçük yapar. `"iSTANBUL ılık"` -> `"İstanbul Ilık"` */
export function baslikHarf(metin: string): string {
  return metin
    .split(/(\s+)/)
    .map((parca) =>
      parca.length === 0 || /^\s+$/.test(parca)
        ? parca
        : buyukHarf(parca.charAt(0)) + kucukHarf(parca.slice(1)),
    )
    .join("");
}

/** Türkçe karakterleri ASCII karşılıklarına çevirir, büyük/küçük harfi korur. `"Çağrı"` -> `"Cagri"` */
export function asciiye(metin: string): string {
  let sonuc = "";
  for (const harf of metin) sonuc += ASCII_HARITA[harf] ?? harf;
  return sonuc;
}

export interface SlugSecenekleri {
  /** Kelimeler arası ayraç. Varsayılan: `"-"` */
  ayrac?: string;
  /** Azami uzunluk (kelime ortasından kesmez). Varsayılan: sınırsız */
  azamiUzunluk?: number;
}

/** URL dostu slug üretir. `"Bucak'ta Güneşli Bir Gün!"` -> `"bucakta-gunesli-bir-gun"` */
export function slug(metin: string, secenekler: SlugSecenekleri = {}): string {
  const ayrac = secenekler.ayrac ?? "-";
  let s = asciiye(kucukHarf(metin))
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .join(ayrac);

  const azami = secenekler.azamiUzunluk;
  if (azami !== undefined && s.length > azami) {
    const kesik = s.slice(0, azami);
    const son = kesik.lastIndexOf(ayrac);
    s = s.charAt(azami) === ayrac || son <= 0 ? kesik : kesik.slice(0, son);
  }
  return s;
}

function harfSirasi(harf: string): number {
  const i = ALFABE.indexOf(harf);
  // Alfabede olmayan karakterler (rakam, boşluk, noktalama) harflerden önce,
  // diğer harfler (q, w, x, aksanlılar) alfabeden sonra gelir.
  if (i >= 0) return 1000 + i;
  if (/[a-z]/.test(harf)) return 1000 + ALFABE.length + harf.charCodeAt(0);
  return harf.codePointAt(0) ?? 0;
}

/**
 * Türk alfabesi sırasına göre iki metni karşılaştırır (`Array.prototype.sort` ile uyumlu).
 * Büyük/küçük harf duyarsızdır.
 */
export function karsilastir(a: string, b: string): number {
  const x = Array.from(kucukHarf(a));
  const y = Array.from(kucukHarf(b));
  const n = Math.min(x.length, y.length);
  for (let i = 0; i < n; i++) {
    const fark = harfSirasi(x[i]!) - harfSirasi(y[i]!);
    if (fark !== 0) return fark < 0 ? -1 : 1;
  }
  return x.length === y.length ? 0 : x.length < y.length ? -1 : 1;
}

/** Diziyi Türk alfabesi sırasına göre sıralar (yeni dizi döner). */
export function sirala(liste: readonly string[]): string[] {
  return [...liste].sort(karsilastir);
}
