# turkce

**Türkçe yazılım geliştirirken her projede yeniden yazılan küçük ama can sıkıcı işler için, sıfır bağımlılıklı JavaScript/TypeScript ve Python araçları.**

[![CI](https://github.com/kaganonaran-dev/turkce/actions/workflows/ci.yml/badge.svg)](https://github.com/kaganonaran-dev/turkce/actions/workflows/ci.yml)
![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue.svg)

İki dilde de aynı fonksiyonlar, aynı davranış ve aynı test senaryoları var.

| Modül | Ne yapar |
|---|---|
| **metin** | Doğru `i/İ` `ı/I` dönüşümü, başlık harfi, ASCII'ye çevirme, slug, Türk alfabesine göre sıralama |
| **sayı** | Sayıyı yazıya çevirme (`165` → `yüz altmış beş`), fatura ve çek için para tutarını yazıyla yazma |
| **doğrulama** | TCKN, VKN, IBAN (MOD-97), telefon normalize etme, doğrulama ve formatlama |

---

## Neden?

```js
"istanbul".toUpperCase()   // "ISTANBUL"  ❌
"IŞIK".toLowerCase()       // "işik"      ❌
["çay", "ceviz"].sort()    // ["ceviz", "çay"] ✓ ama ["şeker", "zeytin"].sort() → ["zeytin", "şeker"] ❌
```

Bunların hepsini çözen ama yarım kalmamış, tipli ve bakımı yapılan tek bir paket olmadığı için yazdık.

---

## JavaScript / TypeScript

```bash
npm install @k-ontech/turkce
```

```ts
import {
  buyukHarf, kucukHarf, baslikHarf, asciiye, slug, sirala,
  sayiyiYaziyaCevir, paraYaziyla,
  tcknGecerliMi, vknGecerliMi, ibanGecerliMi, ibanFormatla,
  telefonNormalize, telefonFormatla, telefonGecerliMi,
} from "@k-ontech/turkce";

buyukHarf("istanbul ılık");            // "İSTANBUL ILIK"
kucukHarf("IŞIK");                     // "ışık"
baslikHarf("iSTANBUL ılık");           // "İstanbul Ilık"
asciiye("Çağrı Şükrü");                // "Cagri Sukru"
slug("Bucak'ta Güneşli Bir Gün!");     // "bucakta-gunesli-bir-gun"
slug("parke taşı fiyatları ankara", { azamiUzunluk: 20 }); // "parke-tasi-fiyatlari"
sirala(["şeker", "zeytin", "çay", "ceviz"]); // ["ceviz", "çay", "şeker", "zeytin"]

sayiyiYaziyaCevir(1234567);
// "bir milyon iki yüz otuz dört bin beş yüz altmış yedi"
paraYaziyla("165,40");
// "yüz altmış beş Türk lirası kırk kuruş"
paraYaziyla(1250.5, { yalniz: true, bitisik: true, buyukHarf: true });
// "YALNIZBİNİKİYÜZELLİTÜRKLİRASIELLİKURUŞ"

tcknGecerliMi("10000000146");           // true
vknGecerliMi("1234567890");             // true
ibanGecerliMi("TR33 0006 1005 1978 6457 8413 26"); // true
telefonNormalize("0532 123 45 67");     // "+905321234567"
telefonFormatla("+905321234567");       // "0532 123 45 67"
telefonGecerliMi("0248 325 00 00", { sadeceMobil: true }); // false
```

ESM ve CommonJS desteklenir. TypeScript tipleri pakete dahildir. Node 18+ gerekir.

## Python

```bash
pip install kontech-turkce
```

```python
import turkce as t

t.buyuk_harf("istanbul")                # "İSTANBUL"
t.slug("Bucak'ta Güneşli Bir Gün!")     # "bucakta-gunesli-bir-gun"
sorted(liste, key=t.siralama_anahtari)  # Türk alfabesi sırası

t.sayiyi_yaziya_cevir(165)              # "yüz altmış beş"
t.para_yaziyla("165,40")                # "yüz altmış beş Türk lirası kırk kuruş"

t.tckn_gecerli_mi("10000000146")        # True
t.iban_gecerli_mi("TR330006100519786457841326")  # True
t.telefon_normalize("0532 123 45 67")   # "+905321234567"
```

Python 3.9+ gerekir. Tip ipuçları (`py.typed`) pakete dahildir.

---

## Notlar

- **Doğrulama sadece biçim kontrolüdür.** `tcknGecerliMi` kontrol hanelerini doğrular, numaranın gerçek bir kişiye ait olup olmadığını kontrol etmez. Gerçek kimlik doğrulaması için NVİ servislerini kullanın.
- **Para tutarlarında kayan nokta hatası olmaz.** Tutar kuruşa çevrilerek işlenir. En güvenli kullanım için tutarı string olarak verin (`"165,40"`). Binlik ayracı (`"1.250,50"`) şimdilik desteklenmiyor.
- Telefon doğrulaması `2xx`, `3xx`, `4xx` (sabit hat), `5xx` (mobil) ve `850` numaralarını kabul eder.

## Katkı

Katkılarınızı bekliyoruz. Başlamak için [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına ve [`good first issue`](https://github.com/kaganonaran-dev/turkce/labels/good%20first%20issue) etiketli konulara göz atın. Yeni bir özellik eklerken **iki dile de** eklemeniz ve aynı testleri yazmanız gerekiyor.

## Lisans

MIT © [K-On Tech Group](https://k-ontech.com)
