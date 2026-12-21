# Özgün Pilot 02 — Sayı Basamakları

Bu paket, “Sayı Basamakları” konusunda 10 özgün TYT sorusu üretmek için hazırlanmış ikinci editöryal pilottur. Kaynak kitaplardan soru, cümle, seçenek, sayı dizisi veya görsel düzen kopyalanmaz; yalnız ölçme yaklaşımı, zorluk ritmi ve temsil çeşitliliği soyut düzeyde kullanılır.

## Paket bileşimi

| Düzey | Soru | Öğrenme amacı |
|---|---:|---|
| Kolay | 2 | Basamak değeri ve çözümleme |
| Orta | 5 | Eksik hane, hane değişimi, sayma, yeniden gruplama |
| Zor | 3 | Döngüsel hane hareketi, cebirsel model, en küçük sayıyı kurma |

Temsil dengesi:

- kısa işlem/çözümleme: 2;
- gerçek yaşam modeli: 4;
- görsel tablo veya akış: 2;
- sayma ve yapıcı arama: 2.

## Kabul ölçütleri

1. Her soruda A–E biçiminde beş farklı seçenek ve tek doğru cevap bulunur.
2. Doğru cevaplar A–E arasında ikişer kez kullanılır.
3. Her çözümde kazanım, karar adımı, doğruluk gerekçesi ve çeldirici notu bulunur.
4. Görseller düzenlenebilir SVG, anlamlı alternatif metinli ve çözümü ele vermeyecek yapıdadır.
5. Sorular mevcut 16.000 soruluk bankaya karşı tam ve yüksek yapısal benzerlik taramasından geçer.
6. Otomatik doğrulama, konu editörü onayının yerine geçmez; paket bu nedenle `editorial_review` durumundadır.

## Dosyalar

- `pilot_questions.md`: öğrenciye gösterilecek sorular;
- `pilot_solutions.md`: ayrıntılı çözümler;
- `pilot_manifest.json`: kazanım, zorluk, temsil, süre ve cevap metadatası;
- `visuals/`: özgün soru görselleri.

Doğrulama:

```bash
npm run test:matematik-ozgun-pilot-02
```
