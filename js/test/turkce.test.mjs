import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import * as t from "../dist/esm/index.js";

test("buyukHarf / kucukHarf", () => {
  assert.equal(t.buyukHarf("istanbul ılık"), "İSTANBUL ILIK");
  assert.equal(t.kucukHarf("IŞIK İZMİR"), "ışık izmir");
  assert.equal(t.kucukHarf(t.buyukHarf("çiğdem ığdır")), "çiğdem ığdır");
});

test("baslikHarf", () => {
  assert.equal(t.baslikHarf("iSTANBUL ılık  günler"), "İstanbul Ilık  Günler");
});

test("asciiye", () => {
  assert.equal(t.asciiye("Çağrı Şükrü Öğüt İnan"), "Cagri Sukru Ogut Inan");
});

test("slug", () => {
  assert.equal(t.slug("Bucak'ta Güneşli Bir Gün!"), "bucakta-gunesli-bir-gun");
  assert.equal(t.slug("  İSTANBUL -- Işık  "), "istanbul-isik");
  assert.equal(t.slug("Kâğıt Hâlâ"), "kagit-hala");
  assert.equal(t.slug("parke taşı fiyatları ankara", { azamiUzunluk: 20 }), "parke-tasi-fiyatlari");
  assert.equal(t.slug("parke taşı fiyatları ankara", { azamiUzunluk: 15 }), "parke-tasi");
  assert.equal(t.slug("a b", { ayrac: "_" }), "a_b");
});

test("sirala - Türk alfabesi", () => {
  assert.deepEqual(
    t.sirala(["şeker", "zeytin", "çay", "ılık", "ceviz", "ışık", "inci", "sabun", "üzüm", "uçak", "ördek", "okul"]),
    ["ceviz", "çay", "ılık", "ışık", "inci", "okul", "ördek", "sabun", "şeker", "uçak", "üzüm", "zeytin"],
  );
  assert.equal(t.karsilastir("Ağaç", "ağaç"), 0);
  assert.equal(t.karsilastir("ab", "abc"), -1);
});

test("sayiyiYaziyaCevir", () => {
  const ornekler = [
    [0, "sıfır"],
    [7, "yedi"],
    [10, "on"],
    [100, "yüz"],
    [165, "yüz altmış beş"],
    [999, "dokuz yüz doksan dokuz"],
    [1000, "bin"],
    [1001, "bin bir"],
    [2000, "iki bin"],
    [11000, "on bir bin"],
    [101000, "yüz bir bin"],
    [1000000, "bir milyon"],
    [1234567, "bir milyon iki yüz otuz dört bin beş yüz altmış yedi"],
    [-12, "eksi on iki"],
  ];
  for (const [n, beklenen] of ornekler) assert.equal(t.sayiyiYaziyaCevir(n), beklenen, String(n));
  assert.equal(t.sayiyiYaziyaCevir(165, { bitisik: true }), "yüzaltmışbeş");
  assert.equal(t.sayiyiYaziyaCevir(10n ** 18n), "bir kentilyon");
  assert.throws(() => t.sayiyiYaziyaCevir(1.5), TypeError);
  assert.throws(() => t.sayiyiYaziyaCevir(2 ** 60), RangeError);
});

test("paraYaziyla", () => {
  assert.equal(t.paraYaziyla(165.4), "yüz altmış beş Türk lirası kırk kuruş");
  assert.equal(t.paraYaziyla("165,40"), "yüz altmış beş Türk lirası kırk kuruş");
  assert.equal(t.paraYaziyla(0.05), "beş kuruş");
  assert.equal(t.paraYaziyla(0), "sıfır Türk lirası");
  assert.equal(t.paraYaziyla(1000), "bin Türk lirası");
  assert.equal(t.paraYaziyla(0.1 + 0.2), "otuz kuruş");
  assert.equal(
    t.paraYaziyla(1250.5, { yalniz: true, bitisik: true, buyukHarf: true }),
    "YALNIZBİNİKİYÜZELLİTÜRKLİRASIELLİKURUŞ",
  );
  assert.equal(t.paraYaziyla(20, { birim: "dolar", altBirim: "sent" }), "yirmi dolar");
  assert.throws(() => t.paraYaziyla("12,345"), TypeError);
});

test("tcknGecerliMi", () => {
  assert.equal(t.tcknGecerliMi("10000000146"), true);
  assert.equal(t.tcknGecerliMi(10000000146), true);
  assert.equal(t.tcknGecerliMi("10000000147"), false);
  assert.equal(t.tcknGecerliMi("00000000146"), false);
  assert.equal(t.tcknGecerliMi("1234"), false);
});

test("vknGecerliMi", () => {
  assert.equal(t.vknGecerliMi("1234567890"), true);
  assert.equal(t.vknGecerliMi(9876543217), true);
  assert.equal(t.vknGecerliMi("1234567891"), false);
  assert.equal(t.vknGecerliMi("0000000002"), false);
  assert.equal(t.vknGecerliMi("12345"), false);
});

test("iban", () => {
  assert.equal(t.ibanGecerliMi("TR33 0006 1005 1978 6457 8413 26"), true);
  assert.equal(t.ibanGecerliMi("tr330006100519786457841326"), true);
  assert.equal(t.ibanGecerliMi("TR330006100519786457841327"), false);
  assert.equal(t.ibanGecerliMi("DE89370400440532013000"), false);
  assert.equal(t.ibanFormatla("TR330006100519786457841326"), "TR33 0006 1005 1978 6457 8413 26");
});

test("telefon", () => {
  for (const g of ["0532 123 45 67", "+90 (532) 123-4567", "905321234567", "5321234567", "0090 532 123 4567"]) {
    assert.equal(t.telefonNormalize(g), "+905321234567", g);
  }
  assert.equal(t.telefonNormalize("0248 325 00 00"), "+902483250000");
  assert.equal(t.telefonNormalize("0850 123 45 67"), "+908501234567");
  assert.equal(t.telefonNormalize("0632 123 45 67"), null);
  assert.equal(t.telefonNormalize("123"), null);
  assert.equal(t.telefonGecerliMi("0248 325 00 00", { sadeceMobil: true }), false);
  assert.equal(t.telefonGecerliMi("0532 123 45 67", { sadeceMobil: true }), true);
  assert.equal(t.telefonFormatla("+905321234567"), "0532 123 45 67");
});

test("CommonJS require çalışıyor", () => {
  const require = createRequire(import.meta.url);
  const cjs = require("../dist/cjs/index.js");
  assert.equal(cjs.buyukHarf("i"), "İ");
});
