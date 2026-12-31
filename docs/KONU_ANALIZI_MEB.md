# Konu başarı sıralaması • 2026–2027

Analiz → Konular, günlük çalışma, kronometre ve tek konulu branş denemeleri aynı konu listesini kullanır. Sıralamada konu listesi kütüphane bağlantısından bağımsızdır. Öğrencinin ders ve konularını değiştirmek için canlı veri taşıma işlemi gerekmez.

## Kapsam ve kaynaklar

[MEB'in 2026–2027 uygulama açıklaması](https://ispartaodm.meb.gov.tr/www/2026-2027-egitim-ogretim-yili-turkiye-yuzyili-maarif-modeli-taslak-cerceve-planlar-yayimlandi/icerik/120/www/teskilat_semasi.php) uyarınca 8 ve 12. sınıfta önceki program sürer. Öğrencinin sınıfı ve hedefi belli olduğunda eski bir deneme yeni sınıfın listesini değiştirmez.

| Kapsam | Ders | Başlık | Dayanak |
| --- | ---: | ---: | --- |
| 5, 6 ve 7. sınıf | Her sınıfta 6 | 74, 77, 81 | [Türkiye Yüzyılı Maarif Modeli](https://tymm.meb.gov.tr/ogretim-programlari/) temaları, üniteleri ve öğrenme alanları. Matematik ve fen bilimlerinde ünitelerin içerik çerçeveleri de kullanılır. |
| 8. sınıf ve LGS | 6 | 79 | [MEB konu-soru dağılımı](https://odsgm.meb.gov.tr/www/1donem-konu-soru-dagilim-tablolari-2026-2027/icerik/1724), [program kaynakları](lgs-kutuphanesi/LGS_KAYNAK_KAYDI.md) ve [8. sınıf kazanım matrisi](lgs-kutuphanesi/LGS_MUFREDAT_KAZANIM_MATRISI.md). Geometri konuları matematikte yer alır. |
| 9, 10 ve 11. sınıf | 9, 10, 10 | 151, 157, 143 | [MEB öğretim programları](https://tymm.meb.gov.tr/ogretim-programlari/). Ortak lise temaları ile matematik, fizik, kimya, biyoloji, tarih ve coğrafya içerik çerçeveleri. [9. sınıf Sayılar örneği](https://tymm.meb.gov.tr/matematik-dersi/unite/21). |
| 12. sınıf ve YKS hazırlığı | 15 | 505 | [TTKB'nin 17 Aralık 2026 duyurusu](https://ttkb.meb.gov.tr/www/osym-tarafindan-2027-yilinda-gerceklestirilecek-yuksekogretim-kurumlari-sinavi039na-yks-esas-derslere-ait-konu-ve-kazanimlar-bakanligimizca-belirlendi/icerik/950) ve [2027 konu ve kazanımları](https://ttkb.meb.gov.tr/dosyalar/duyurular/ekler/tytaytveydtsinav.pdf), s. 4–290. Sayısal dersler s. 117–221. Türkçe ile edebiyat ve matematik ile geometri uygulamadaki ders ayrımını korur. Yabancı dillerden İngilizce yer alır. |

Bu sayılar DRKOÇ’un çalışma başlıklarını sayar. MEB’in kazanım adedi veya sınavda soru çıkacağına dair bir dağılım ifade etmez. Öğretim programına göre ünite, tema, konu ve bazı kazanımların kısa çalışma adları birlikte kullanılır. Örneğin öğrenci genel bir integral testi ile yalnız belirsiz integral çalışmasını ayrı ayrı kaydedebilir. Ünite sonucu alt konulara paylaştırılmaz. Türkçe becerileri ve bazı sözel derslerde kazanımlar öğrenciye tanıdık çalışma başlıkları altında gruplanır.

KPSS hedefinde mevcut 53 başlıklı ayrı DRKOÇ listesi korunur. Sınıf ya da hedef belirlenemiyorsa en yeni türü bilinen deneme, o da yoksa YKS seçilir. Branş denemesinde açıkça seçilen sınav türü formun konu listesini belirler.

## Eşleştirme

- [Başlıklar](../src/data/studyTopics2027.js), [ortak lise programı](../src/data/highSchoolCurriculum.js) ve [eşleştirici](../src/lib/curriculum/studyCatalog.js) yereldir. YKS sayısal derslerinde ders ve MEB numarası, Maarif içeriklerinde ünite bağlantısının numarası ve yerel sıra, diğerlerinde sürüme bağlı uygulama kodu kullanılır. Program kodu kimliğe dahildir. Yeni sürümde sıraları başka başlıklara devretmeyin.
- Günlük kayıtta mevcut ders ve konu metni, branşta ders, konu ve isteğe bağlı sınav türü saklanır. Sınıfa özel öneriler sınıf bilgisini de taşır. Aynı ders içinde yazım ve tanımlı eski adlar eşleştirilir. Sınıfı bilinmeyen eski kayıtlara geriye dönük sınıf eklenmez.
- Öğretmenin eklediği kütüphane konuları ve önceki girişler günlük formda önerilebilir. Listede karşılığı bulunmayan ölçümler kendi adıyla ve “Özel kayıt” ibaresiyle yer alır. Yalnızca ders adı, genel veya karma deneme bilgisi konu sonucu oluşturmaz.
- Aynı konu için aynı dönemde TYT ve AYT birlikte bulunuyorsa türlere ayrı satır açılır. Sınavsız kayıtlar bu iki satıra kopyalanmaz. LGS ve KPSS ayrı programlardır. Genel denemeden konu sonucu çıkarılmaz.
- Önceki net hesabı korunur. Günlük kayıtta ve LGS dışı branşta dört, LGS branşında üç yanlış bir doğruyu götürür. On sorunun altında öncelik verilmez. Soru kaydı olmayan başlıkta yüzde gösterilmez.

## Güncelleme ve doğrulama

Yeni eğitim yılı için önce yürürlükteki sınıfları, sonra TTKB sınav belgesini ve ilgili programların içerik çerçevelerini kontrol edin. Sürüm değişikliğinde eski etiketlerin eşleştirme testlerini koruyun. `npm run test:konu-analizi` tüm listelerin kimliklerini, boş kütüphanede önerileri, günlük ve branş kaydı eşleşmelerini, özel kayıtları, karışık sınav türlerini ve ölçümsüz durumları sınar. Testler örnek verilerle çalışır.
