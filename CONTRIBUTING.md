# Katkı Rehberi

Katkı yapmak istediğin için teşekkürler! Bu proje Türkçe yazılım geliştiren herkes için.

## Temel kurallar

1. **İki dil, tek davranış.** Her özellik hem `js/` hem `python/` altına eklenir. İsimler JS'te `camelCase` (`paraYaziyla`), Python'da `snake_case` (`para_yaziyla`) olur.
2. **Aynı testler.** JS'teki test senaryoları Python'da birebir bulunmalı.
3. **Sıfır bağımlılık.** Çalışma zamanı bağımlılığı eklemiyoruz.
4. **Türkçe API.** Fonksiyon ve parametre adları Türkçe olur (ASCII harflerle).

## Geliştirme

```bash
# JavaScript
cd js && npm install && npm test

# Python
cd python && pip install pytest && python -m pytest
```

## Katkı bekleyen konular

Aşağıdakiler başlangıç için uygun işler. Üzerinde çalışmak istediğin konu için bir issue aç ya da var olan issue'ya yorum yaz.

- [ ] **Resmi tatiller:** Belirli bir yılın resmi tatil günleri (Ramazan ve Kurban Bayramı tarihleri dahil, arife yarım günleri)
- [ ] **İş günü hesaplama:** İki tarih arası iş günü, `isGunuEkle(tarih, 5)`
- [ ] **Binlik ayraçlı tutar:** `paraYaziyla("1.250,50")` desteği
- [ ] **Sayı biçimlendirme:** `sayiFormatla(1250.5)` → `"1.250,50"`
- [ ] **Sıra sayıları:** `siraSayisi(3)` → `"üçüncü"`, `"3."`
- [ ] **Yazıdan sayıya:** `yazidanSayiya("yüz altmış beş")` → `165`
- [ ] **Plaka doğrulama:** `34 ABC 123` biçimi ve il kodu kontrolü
- [ ] **İl ve ilçe listesi:** Plaka koduyla birlikte 81 il
- [ ] **Ünlü uyumuna göre ek:** `ekle("Ankara", "da")` → `"Ankara'da"`, `ekle("Bucak", "da")` → `"Bucak'ta"`
- [ ] **Vergi dairesi listesi**
- [ ] **Tarih biçimlendirme:** `"1 Aralık 2026 Salı"`

## Pull request

- Küçük ve odaklı PR'lar tercih edilir.
- PR açıklamasında ne değiştiğini ve neden değiştiğini kısaca yaz.
- CI testleri geçmeli.
