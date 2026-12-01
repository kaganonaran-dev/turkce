"""Türkçe metin araçları.

Python'un varsayılan ``str.upper()`` / ``str.lower()`` fonksiyonları Türkçe'deki
i/İ ve ı/I harflerini yanlış çevirir::

    "istanbul".upper()  -> "ISTANBUL"   (doğrusu "İSTANBUL")
    "IŞIK".lower()      -> "işik"       (doğrusu "ışık")
"""

from __future__ import annotations

import re
import unicodedata
from typing import Iterable, List, Optional

ALFABE = "abcçdefgğhıijklmnoöprsştuüvyz"

_ASCII_HARITA = str.maketrans(
    {
        "ç": "c", "Ç": "C",
        "ğ": "g", "Ğ": "G",
        "ı": "i", "İ": "I",
        "ö": "o", "Ö": "O",
        "ş": "s", "Ş": "S",
        "ü": "u", "Ü": "U",
        "â": "a", "Â": "A",
        "î": "i", "Î": "I",
        "û": "u", "Û": "U",
    }
)


def buyuk_harf(metin: str) -> str:
    """Türkçe kurallarına göre büyük harfe çevirir. ``"istanbul"`` -> ``"İSTANBUL"``"""
    return metin.replace("i", "İ").replace("ı", "I").upper()


def kucuk_harf(metin: str) -> str:
    """Türkçe kurallarına göre küçük harfe çevirir. ``"IŞIK"`` -> ``"ışık"``"""
    return metin.replace("İ", "i").replace("I", "ı").lower()


def baslik_harf(metin: str) -> str:
    """Her kelimenin ilk harfini büyük, kalanını küçük yapar."""
    parcalar = re.split(r"(\s+)", metin)
    return "".join(
        p if not p or p.isspace() else buyuk_harf(p[0]) + kucuk_harf(p[1:])
        for p in parcalar
    )


def asciiye(metin: str) -> str:
    """Türkçe karakterleri ASCII karşılıklarına çevirir. ``"Çağrı"`` -> ``"Cagri"``"""
    return metin.translate(_ASCII_HARITA)


def slug(metin: str, ayrac: str = "-", azami_uzunluk: Optional[int] = None) -> str:
    """URL dostu slug üretir. ``"Bucak'ta Güneşli Bir Gün!"`` -> ``"bucakta-gunesli-bir-gun"``"""
    s = asciiye(kucuk_harf(metin))
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"['’`]", "", s)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    s = ayrac.join(s.split())

    if azami_uzunluk is not None and len(s) > azami_uzunluk:
        kesik = s[:azami_uzunluk]
        son = kesik.rfind(ayrac)
        if s[azami_uzunluk : azami_uzunluk + len(ayrac)] == ayrac or son <= 0:
            s = kesik
        else:
            s = kesik[:son]
    return s


def _harf_sirasi(harf: str) -> int:
    i = ALFABE.find(harf)
    if i >= 0:
        return 1000 + i
    if "a" <= harf <= "z":
        return 1000 + len(ALFABE) + ord(harf)
    return ord(harf)


def siralama_anahtari(metin: str) -> List[int]:
    """``sorted(..., key=siralama_anahtari)`` ile Türk alfabesi sırası sağlar."""
    return [_harf_sirasi(c) for c in kucuk_harf(metin)]


def karsilastir(a: str, b: str) -> int:
    """Türk alfabesi sırasına göre karşılaştırır: -1, 0 veya 1 döner."""
    x, y = siralama_anahtari(a), siralama_anahtari(b)
    return (x > y) - (x < y)


def sirala(liste: Iterable[str]) -> List[str]:
    """Listeyi Türk alfabesi sırasına göre sıralar (yeni liste döner)."""
    return sorted(liste, key=siralama_anahtari)
