# Özgün Pilot 01 — Temel Kavramlar ve Sayı Kümeleri

Bu klasör, kaynak kitaplardan soru veya cümle kopyalamadan hazırlanan ilk editöryal pilotu içerir. Pilot henüz normal öğrenci kataloğuna eklenmez; önce içerik ve görsel kabulünden geçer.

## Üretim yaklaşımı

Kaynaklardan yalnız soyut ölçme özellikleri alınır:

- **345:** kısa temel sorudan çok adımlı muhakemeye ilerleme;
- **Rehber Matematik:** kavramı görünür kılan ara temsil ve öğrenme basamağı;
- **Acil:** yoğun fakat gerekli bağlam, tablo ve şekil okuma;
- **Bilgi Sarmal:** TYT test ritmi ve konu dağılımı;
- **Elit Karma:** farklı yayın dillerinde çeldirici ve zorluk çeşitliliği.

Hiçbir sorunun kişi, nesne, sayı, cümle, seçenek veya görsel düzeni kaynak sorudan alınmaz. Bir soru yalnızca sayı ya da isim değiştirilerek üretilmişse kabul edilmez.

## Pilot bileşimi

| Düzey | Soru | Amaç |
|---|---:|---|
| Temel | 2 | Kavram ve işlem doğruluğu |
| Orta | 5 | Koşul taşıma, karşı örnek, aralık ve sınıflandırma |
| İleri | 3 | Tanımlı işlem, çok adımlı model ve genelleme |

Temsil dengesi:

- kısa sembolik/işlem: 2;
- sözel model: 3;
- görsel/diyagram: 2;
- süreç/kural takibi: 2;
- karşı örnek: 1.

## Kabul kapıları

1. Her soruda beş farklı seçenek ve tek doğru cevap bulunur.
2. Çözüm, yalnız cevabı değil karar adımını ve çeldirici mantığını açıklar.
3. Doğru cevaplar A–E arasında dengelidir.
4. Görseller özgün, düzenlenebilir SVG'dir ve anlamlı alternatif metin taşır.
5. Pilot kendi içinde ve mevcut 16.000 soruluk bankaya karşı tam tekrar içermez.
6. Otomatik kontrol geçse bile konu editörü onayı olmadan öğrenci kataloğuna alınmaz.

## Dosyalar

- `pilot_questions.md`: öğrenciye gösterilecek soru kökleri ve seçenekler;
- `pilot_solutions.md`: ayrıntılı çözümler ve çeldirici notları;
- `pilot_manifest.json`: kazanım, işlem türü, temsil, süre ve cevap metadatası;
- `visuals/`: özgün soru görselleri.

Doğrulama komutu:

```bash
npm run test:matematik-ozgun-pilot
```
