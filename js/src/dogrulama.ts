/**
 * Türkiye'ye özgü kimlik ve numara doğrulamaları.
 * Not: Bu fonksiyonlar yalnızca biçim ve kontrol hanesi doğrulaması yapar;
 * numaranın gerçekten birine ait olup olmadığını kontrol etmez.
 */

function rakamlar(metin: string): number[] {
  return Array.from(metin, (c) => c.charCodeAt(0) - 48);
}

/** T.C. Kimlik Numarası kontrol hanelerini doğrular. */
export function tcknGecerliMi(tckn: string | number): boolean {
  const s = String(tckn).trim();
  if (!/^[1-9]\d{10}$/.test(s)) return false;
  const d = rakamlar(s);
  const tekler = d[0]! + d[2]! + d[4]! + d[6]! + d[8]!;
  const ciftler = d[1]! + d[3]! + d[5]! + d[7]!;
  const onuncu = (((tekler * 7 - ciftler) % 10) + 10) % 10;
  if (onuncu !== d[9]) return false;
  const toplam = d.slice(0, 10).reduce((a, b) => a + b, 0);
  return toplam % 10 === d[10];
}

/** Vergi Kimlik Numarası (10 hane) kontrol hanesini doğrular. */
export function vknGecerliMi(vkn: string | number): boolean {
  const s = String(vkn).trim();
  if (!/^\d{10}$/.test(s)) return false;
  const d = rakamlar(s);
  let toplam = 0;
  for (let i = 0; i < 9; i++) {
    const tmp = (d[i]! + 9 - i) % 10;
    toplam += tmp === 9 ? 9 : (tmp * 2 ** (9 - i)) % 9;
  }
  return (10 - (toplam % 10)) % 10 === d[9];
}

/** IBAN'daki boşlukları kaldırıp büyük harfe çevirir. */
export function ibanTemizle(iban: string): string {
  return iban.replace(/[\s-]/g, "").toUpperCase();
}

/** Türk IBAN'ını (TR + 24 hane) MOD-97 ile doğrular. */
export function ibanGecerliMi(iban: string): boolean {
  const s = ibanTemizle(iban);
  if (!/^TR\d{24}$/.test(s)) return false;
  const duzen = s.slice(4) + s.slice(0, 4);
  let kalan = 0;
  for (const c of duzen) {
    const deger = c >= "A" && c <= "Z" ? String(c.charCodeAt(0) - 55) : c;
    for (const r of deger) kalan = (kalan * 10 + (r.charCodeAt(0) - 48)) % 97;
  }
  return kalan === 1;
}

/** IBAN'ı 4'lü gruplar halinde yazar: `"TR33 0006 1005 1978 6457 8413 26"` */
export function ibanFormatla(iban: string): string {
  return ibanTemizle(iban).replace(/(.{4})/g, "$1 ").trim();
}

/**
 * Türk telefon numarasını `+90XXXXXXXXXX` biçimine getirir. Geçersizse `null` döner.
 * Kabul edilen girdiler: `0532 123 45 67`, `+90 (532) 123-4567`, `905321234567`, `5321234567` ...
 */
export function telefonNormalize(telefon: string): string | null {
  let s = telefon.replace(/\D/g, "");
  if (s.startsWith("0090")) s = s.slice(4);
  else if (s.length === 12 && s.startsWith("90")) s = s.slice(2);
  else if (s.length === 11 && s.startsWith("0")) s = s.slice(1);
  if (!/^[2-58]\d{9}$/.test(s)) return null;
  return "+90" + s;
}

/** Numara geçerli bir Türk telefon numarası mı? `{ sadeceMobil: true }` ile yalnızca 5xx kabul edilir. */
export function telefonGecerliMi(telefon: string, secenekler: { sadeceMobil?: boolean } = {}): boolean {
  const n = telefonNormalize(telefon);
  if (n === null) return false;
  return secenekler.sadeceMobil ? n.charAt(3) === "5" : true;
}

/** Telefonu okunur biçimde yazar: `"0532 123 45 67"`. Geçersizse `null` döner. */
export function telefonFormatla(telefon: string): string | null {
  const n = telefonNormalize(telefon);
  if (n === null) return null;
  const s = n.slice(3);
  return `0${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6, 8)} ${s.slice(8)}`;
}
