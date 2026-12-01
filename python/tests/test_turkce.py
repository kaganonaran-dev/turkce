import pytest

import turkce as t


def test_harf_donusumleri():
    assert t.buyuk_harf("istanbul ılık") == "İSTANBUL ILIK"
    assert t.kucuk_harf("IŞIK İZMİR") == "ışık izmir"
    assert t.kucuk_harf(t.buyuk_harf("çiğdem ığdır")) == "çiğdem ığdır"
    assert t.baslik_harf("iSTANBUL ılık  günler") == "İstanbul Ilık  Günler"


def test_asciiye():
    assert t.asciiye("Çağrı Şükrü Öğüt İnan") == "Cagri Sukru Ogut Inan"


def test_slug():
    assert t.slug("Bucak'ta Güneşli Bir Gün!") == "bucakta-gunesli-bir-gun"
    assert t.slug("  İSTANBUL -- Işık  ") == "istanbul-isik"
    assert t.slug("Kâğıt Hâlâ") == "kagit-hala"
    assert t.slug("parke taşı fiyatları ankara", azami_uzunluk=20) == "parke-tasi-fiyatlari"
    assert t.slug("parke taşı fiyatları ankara", azami_uzunluk=15) == "parke-tasi"
    assert t.slug("a b", ayrac="_") == "a_b"


def test_sirala():
    girdi = ["şeker", "zeytin", "çay", "ılık", "ceviz", "ışık", "inci", "sabun", "üzüm", "uçak", "ördek", "okul"]
    assert t.sirala(girdi) == [
        "ceviz", "çay", "ılık", "ışık", "inci", "okul", "ördek", "sabun", "şeker", "uçak", "üzüm", "zeytin",
    ]
    assert t.karsilastir("Ağaç", "ağaç") == 0
    assert t.karsilastir("ab", "abc") == -1


@pytest.mark.parametrize(
    "n,beklenen",
    [
        (0, "sıfır"),
        (7, "yedi"),
        (10, "on"),
        (100, "yüz"),
        (165, "yüz altmış beş"),
        (999, "dokuz yüz doksan dokuz"),
        (1000, "bin"),
        (1001, "bin bir"),
        (2000, "iki bin"),
        (11000, "on bir bin"),
        (101000, "yüz bir bin"),
        (1000000, "bir milyon"),
        (1234567, "bir milyon iki yüz otuz dört bin beş yüz altmış yedi"),
        (-12, "eksi on iki"),
        (10**18, "bir kentilyon"),
    ],
)
def test_sayiyi_yaziya_cevir(n, beklenen):
    assert t.sayiyi_yaziya_cevir(n) == beklenen


def test_sayi_hatalar_ve_bitisik():
    assert t.sayiyi_yaziya_cevir(165, bitisik=True) == "yüzaltmışbeş"
    with pytest.raises(TypeError):
        t.sayiyi_yaziya_cevir(1.5)
    with pytest.raises(ValueError):
        t.sayiyi_yaziya_cevir(10**21)


def test_para_yaziyla():
    assert t.para_yaziyla(165.4) == "yüz altmış beş Türk lirası kırk kuruş"
    assert t.para_yaziyla("165,40") == "yüz altmış beş Türk lirası kırk kuruş"
    assert t.para_yaziyla(0.05) == "beş kuruş"
    assert t.para_yaziyla(0) == "sıfır Türk lirası"
    assert t.para_yaziyla(1000) == "bin Türk lirası"
    assert t.para_yaziyla(0.1 + 0.2) == "otuz kuruş"
    assert (
        t.para_yaziyla(1250.5, yalniz=True, bitisik=True, buyuk=True)
        == "YALNIZBİNİKİYÜZELLİTÜRKLİRASIELLİKURUŞ"
    )
    assert t.para_yaziyla(20, birim="dolar", alt_birim="sent") == "yirmi dolar"
    with pytest.raises(ValueError):
        t.para_yaziyla("12,345")


def test_tckn():
    assert t.tckn_gecerli_mi("10000000146")
    assert t.tckn_gecerli_mi(10000000146)
    assert not t.tckn_gecerli_mi("10000000147")
    assert not t.tckn_gecerli_mi("00000000146")
    assert not t.tckn_gecerli_mi("1234")


def test_vkn():
    assert t.vkn_gecerli_mi("1234567890")
    assert t.vkn_gecerli_mi(9876543217)
    assert not t.vkn_gecerli_mi("1234567891")
    assert not t.vkn_gecerli_mi("0000000002")
    assert not t.vkn_gecerli_mi("12345")


def test_iban():
    assert t.iban_gecerli_mi("TR33 0006 1005 1978 6457 8413 26")
    assert t.iban_gecerli_mi("tr330006100519786457841326")
    assert not t.iban_gecerli_mi("TR330006100519786457841327")
    assert not t.iban_gecerli_mi("DE89370400440532013000")
    assert t.iban_formatla("TR330006100519786457841326") == "TR33 0006 1005 1978 6457 8413 26"


@pytest.mark.parametrize(
    "girdi", ["0532 123 45 67", "+90 (532) 123-4567", "905321234567", "5321234567", "0090 532 123 4567"]
)
def test_telefon_normalize(girdi):
    assert t.telefon_normalize(girdi) == "+905321234567"


def test_telefon_diger():
    assert t.telefon_normalize("0248 325 00 00") == "+902483250000"
    assert t.telefon_normalize("0850 123 45 67") == "+908501234567"
    assert t.telefon_normalize("0632 123 45 67") is None
    assert t.telefon_normalize("123") is None
    assert not t.telefon_gecerli_mi("0248 325 00 00", sadece_mobil=True)
    assert t.telefon_gecerli_mi("0532 123 45 67", sadece_mobil=True)
    assert t.telefon_formatla("+905321234567") == "0532 123 45 67"
