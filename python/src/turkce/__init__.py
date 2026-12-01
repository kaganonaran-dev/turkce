"""Türkçe metin, sayıyı yazıya çevirme ve TCKN/VKN/IBAN/telefon doğrulama araçları."""

from .dogrulama import (
    iban_formatla,
    iban_gecerli_mi,
    iban_temizle,
    tckn_gecerli_mi,
    telefon_formatla,
    telefon_gecerli_mi,
    telefon_normalize,
    vkn_gecerli_mi,
)
from .metin import (
    asciiye,
    baslik_harf,
    buyuk_harf,
    karsilastir,
    kucuk_harf,
    sirala,
    siralama_anahtari,
    slug,
)
from .sayi import para_yaziyla, sayiyi_yaziya_cevir

__version__ = "0.1.0"

__all__ = [
    "asciiye",
    "baslik_harf",
    "buyuk_harf",
    "iban_formatla",
    "iban_gecerli_mi",
    "iban_temizle",
    "karsilastir",
    "kucuk_harf",
    "para_yaziyla",
    "sayiyi_yaziya_cevir",
    "sirala",
    "siralama_anahtari",
    "slug",
    "tckn_gecerli_mi",
    "telefon_formatla",
    "telefon_gecerli_mi",
    "telefon_normalize",
    "vkn_gecerli_mi",
]
