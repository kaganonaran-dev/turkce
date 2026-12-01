"""Sayıları Türkçe yazıya çevirme (fatura, çek, senet için)."""

from __future__ import annotations

import re
from decimal import ROUND_HALF_UP, Decimal
from typing import List, Union

from .metin import buyuk_harf

_BIRLER = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
_ONLAR = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]
_BASAMAKLAR = ["", "bin", "milyon", "milyar", "trilyon", "katrilyon", "kentilyon"]


def _uclu_yaz(n: int) -> List[str]:
    yuzler, onlar, birler = n // 100, (n % 100) // 10, n % 10
    kelimeler: List[str] = []
    if yuzler == 1:
        kelimeler.append("yüz")
    elif yuzler > 1:
        kelimeler += [_BIRLER[yuzler], "yüz"]
    if onlar:
        kelimeler.append(_ONLAR[onlar])
    if birler:
        kelimeler.append(_BIRLER[birler])
    return kelimeler


def sayiyi_yaziya_cevir(sayi: int, bitisik: bool = False) -> str:
    """Tam sayıyı Türkçe yazıya çevirir. ``165`` -> ``"yüz altmış beş"``, ``1000`` -> ``"bin"``"""
    if isinstance(sayi, bool) or not isinstance(sayi, int):
        raise TypeError(f"Tam sayı bekleniyordu: {sayi!r}")
    ayrac = "" if bitisik else " "
    if sayi == 0:
        return "sıfır"

    eksi = sayi < 0
    n = abs(sayi)
    gruplar: List[int] = []
    while n:
        gruplar.append(n % 1000)
        n //= 1000
    if len(gruplar) > len(_BASAMAKLAR):
        raise ValueError("Sayı desteklenen en büyük basamağı (kentilyon) aşıyor")

    kelimeler: List[str] = []
    for i in range(len(gruplar) - 1, -1, -1):
        g = gruplar[i]
        if g == 0:
            continue
        if not (i == 1 and g == 1):  # "bir bin" değil "bin"
            kelimeler += _uclu_yaz(g)
        if _BASAMAKLAR[i]:
            kelimeler.append(_BASAMAKLAR[i])
    if eksi:
        kelimeler.insert(0, "eksi")
    return ayrac.join(kelimeler)


def _kurusa_cevir(tutar: Union[int, float, str, Decimal]) -> int:
    if isinstance(tutar, bool):
        raise TypeError(f"Geçersiz tutar: {tutar!r}")
    if isinstance(tutar, int):
        return tutar * 100
    if isinstance(tutar, (float, Decimal)):
        d = Decimal(str(tutar)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return int(d * 100)
    m = re.fullmatch(r"(-)?(\d+)(?:[.,](\d{1,2}))?", str(tutar).strip())
    if not m:
        raise ValueError(f"Geçersiz tutar: {tutar!r}")
    kurus = int(m.group(2)) * 100 + int((m.group(3) or "0").ljust(2, "0"))
    return -kurus if m.group(1) else kurus


def para_yaziyla(
    tutar: Union[int, float, str, Decimal],
    birim: str = "Türk lirası",
    alt_birim: str = "kuruş",
    bitisik: bool = False,
    buyuk: bool = False,
    yalniz: bool = False,
) -> str:
    """Para tutarını yazıya çevirir. ``165.40`` -> ``"yüz altmış beş Türk lirası kırk kuruş"``"""
    ayrac = "" if bitisik else " "
    kurus = _kurusa_cevir(tutar)
    eksi = kurus < 0
    kurus = abs(kurus)
    lira, kalan = divmod(kurus, 100)

    parcalar: List[str] = []
    if yalniz:
        parcalar.append("yalnız")
    if eksi:
        parcalar.append("eksi")
    if lira or not kalan:
        parcalar += [sayiyi_yaziya_cevir(lira, bitisik), ayrac.join(birim.split())]
    if kalan:
        parcalar += [sayiyi_yaziya_cevir(kalan, bitisik), alt_birim]

    sonuc = ayrac.join(parcalar)
    return buyuk_harf(sonuc) if buyuk else sonuc
