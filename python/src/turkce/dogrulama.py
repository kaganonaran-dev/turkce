"""Türkiye'ye özgü kimlik ve numara doğrulamaları.

Not: Yalnızca biçim ve kontrol hanesi doğrulaması yapılır; numaranın gerçekten
birine ait olup olmadığı kontrol edilmez.
"""

from __future__ import annotations

import re
from typing import Optional, Union


def tckn_gecerli_mi(tckn: Union[str, int]) -> bool:
    """T.C. Kimlik Numarası kontrol hanelerini doğrular."""
    s = str(tckn).strip()
    if not re.fullmatch(r"[1-9]\d{10}", s):
        return False
    d = [int(c) for c in s]
    tekler = d[0] + d[2] + d[4] + d[6] + d[8]
    ciftler = d[1] + d[3] + d[5] + d[7]
    if (tekler * 7 - ciftler) % 10 != d[9]:
        return False
    return sum(d[:10]) % 10 == d[10]


def vkn_gecerli_mi(vkn: Union[str, int]) -> bool:
    """Vergi Kimlik Numarası (10 hane) kontrol hanesini doğrular."""
    s = str(vkn).strip()
    if not re.fullmatch(r"\d{10}", s):
        return False
    d = [int(c) for c in s]
    toplam = 0
    for i in range(9):
        tmp = (d[i] + 9 - i) % 10
        toplam += 9 if tmp == 9 else (tmp * 2 ** (9 - i)) % 9
    return (10 - toplam % 10) % 10 == d[9]


def iban_temizle(iban: str) -> str:
    """IBAN'daki boşluk ve tireleri kaldırıp büyük harfe çevirir."""
    return re.sub(r"[\s-]", "", iban).upper()


def iban_gecerli_mi(iban: str) -> bool:
    """Türk IBAN'ını (TR + 24 hane) MOD-97 ile doğrular."""
    s = iban_temizle(iban)
    if not re.fullmatch(r"TR\d{24}", s):
        return False
    duzen = s[4:] + s[:4]
    sayi = "".join(str(ord(c) - 55) if c.isalpha() else c for c in duzen)
    return int(sayi) % 97 == 1


def iban_formatla(iban: str) -> str:
    """IBAN'ı 4'lü gruplar halinde yazar."""
    s = iban_temizle(iban)
    return " ".join(s[i : i + 4] for i in range(0, len(s), 4))


def telefon_normalize(telefon: str) -> Optional[str]:
    """Türk telefon numarasını ``+90XXXXXXXXXX`` biçimine getirir. Geçersizse ``None``."""
    s = re.sub(r"\D", "", telefon)
    if s.startswith("0090"):
        s = s[4:]
    elif len(s) == 12 and s.startswith("90"):
        s = s[2:]
    elif len(s) == 11 and s.startswith("0"):
        s = s[1:]
    if not re.fullmatch(r"[2-58]\d{9}", s):
        return None
    return "+90" + s


def telefon_gecerli_mi(telefon: str, sadece_mobil: bool = False) -> bool:
    """Geçerli bir Türk telefon numarası mı? ``sadece_mobil=True`` ile yalnızca 5xx."""
    n = telefon_normalize(telefon)
    if n is None:
        return False
    return n[3] == "5" if sadece_mobil else True


def telefon_formatla(telefon: str) -> Optional[str]:
    """Telefonu ``"0532 123 45 67"`` biçiminde yazar. Geçersizse ``None``."""
    n = telefon_normalize(telefon)
    if n is None:
        return None
    s = n[3:]
    return f"0{s[:3]} {s[3:6]} {s[6:8]} {s[8:]}"
