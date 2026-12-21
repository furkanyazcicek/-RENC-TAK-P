# DRKOÇ – Proje Vizyonu, Teknik Analiz ve Geliştirme Yol Haritası

Şimdi sana projemizin uzun vadeli hedeflerini, mevcut durumunu ve geliştirme stratejisini anlatacağım. Bunları geçici bir görev olarak değil, projenin temel vizyonu ve bundan sonraki geliştirmelerimizin referans noktası olarak kabul et.

Bu vizyonu proje içerisinde kalıcı bir dokümantasyon dosyasına kaydet. Mevcut AGENTS.md dosyası varsa incele ve uygun şekilde bu dokümantasyona referans ver. Bundan sonraki geliştirmelerde bu hedefleri göz önünde bulundur.

## 19 Aralık 2026 — Ürün sahibinin güncel ve bağlayıcı öncelik kararı

**Aşama 1: Yapay zekâ içermeyen, düşük maliyetle işletilebilen, güvenilir ve mobil uyumlu öğrenci takip ve akademik analiz sistemi.**

İlk öğrenci uygulamasında yalnız Ana Sayfa, Günlük Çalışma Takibi, Analiz (genel ve branş denemeleri dahil), Sorunlu Sorular ve Defterim aktiftir. Kimlik doğrulama, profil, güvenlik, ortak müfredat ve mevcut akademik veri akışı korunur. Özel ders öğrencilerinin öğretmen ilişkisiyle açılan ayrı alanı ve öğretmen/veli panelleri korunur. AI Koç (ücretsiz rehber dahil), AI Soru Çöz, AI ses/üretim uçları ve diğer öğrenci modülleri kapalıdır. Hiçbir öğrenci verisi silinmez. İlk sürüm web üzerinde olgunlaştırılır; Android/iOS mağaza yayını ve yeni mobil teknoloji ayrı karardır.

Uzun vadeli AI destekli eğitim asistanı hedefi değişmemiştir. Bu belgedeki AI önceliğini anlatan eski bölümler gelecekteki aşamalar için geçerlidir; ilk uygulama sürümü için yukarıdaki karar üstündür. Modül sınırları, geri açma adımları ve kaynak envanteri: [Aşama 1 modül envanteri](DRKOC_ASAMA_1_MODUL_ENVANTERI.md).

## 1. Projenin ana amacı

DrKoç, yalnızca bir özel ders platformu, soru çözüm uygulaması veya ders takip sistemi olmayacak.

Temel amacımız, Türkiye'deki öğrencilerin eğitim hayatları boyunca kullanabilecekleri, onları tanıyan, analiz eden, eksiklerini belirleyen ve gelişimlerini takip eden kapsamlı bir yapay zekâ destekli eğitim asistanı oluşturmak.

Öğrencinin eğitim hayatındaki dijital yol arkadaşı olmak istiyoruz.

Sistem uzun vadede şu yeteneklere sahip olmalı:

- Öğrenciyi zaman içerisinde tanımak.
- Akademik seviyesini belirlemek.
- Güçlü ve zayıf olduğu dersleri ve konuları tespit etmek.
- Çalışma alışkanlıklarını analiz etmek.
- Geçmiş performansını takip etmek.
- Öğrencinin yapamadığı soruları çözmek ve öğretici şekilde açıklamak.
- Öğrenciyi anonimleştirilmiş genel öğrenci verileriyle kıyaslamak.
- Kişiselleştirilmiş çalışma programları oluşturmak.
- Eksik konuları belirleyerek çalışma önerileri sunmak.
- Öğrencinin gelişimine göre önerilerini güncellemek.
- MEB müfredatına ve Türk eğitim sistemine uyumlu çalışmak.
- TYT, AYT, LGS ve okul sınavlarına hazırlık süreçlerini desteklemek.
- Öğrencinin uzun vadeli akademik gelişimini takip etmek.

Yapay zekâ yalnızca öğrencinin mesajlarına cevap veren bir chatbot olmamalı. Öğrencinin platform içerisindeki verilerini anlamlandıran ve bu veriler üzerinden kişiselleştirilmiş öneriler üreten bir sistem olmalı.

## 2. Web sitesi ve mobil uygulama stratejimiz

Mevcut web sitemizi geliştirmeye devam edeceğiz.

Öncelikle bütün temel özellikleri, sistemleri ve işlevleri web sitesi üzerinde oluşturmak, test etmek ve olgunlaştırmak istiyorum.

Daha sonra platformu Google Play Store ve Apple App Store üzerinden mobil uygulama olarak yayınlayacağız.

Bu nedenle bugünden itibaren yapılacak geliştirmelerde:

- Web ve mobil uyumluluğu,
- Ortak backend kullanımı,
- Ortak veritabanı,
- Ortak kimlik doğrulama sistemi,
- API mimarisi,
- Mobil ekran deneyimi,
- Performans,
- Ölçeklenebilirlik,
- Güvenlik,
- Kodun tekrar kullanılabilirliği,
- Bildirim altyapısı

göz önünde bulundurulmalı.

Web ve mobil uygulama için birbirinden tamamen bağımsız iki sistem oluşturmak istemiyorum. Ancak mevcut teknoloji yığınını incelemeden belirli bir mobil geliştirme teknolojisine karar verme.

Mevcut mimarimize göre PWA, Capacitor, React Native, Expo veya diğer uygun seçenekleri karşılaştır. App Store ve Google Play yayınlama gereksinimlerini de hesaba kat.

## 3. Mevcut sistemin durumu

Şu anda web sitesini kendi özel ders verdiğim öğrenciler için aktif olarak kullanıyorum.

Mevcut sistemde bildiğim kadarıyla şu modüller bulunuyor:

- Analiz
- AI Soru Çöz
- AI Koç
- Günlük çalışma takibi
- Kaynaklar
- Ders kütüphanesi
- Canlı dersler
- Defter
- Diller
- Ödevler
- Mesajlar
- Sorunlu sorular
- Öğrenci paneli
- Öğretmen paneli
- Veli paneli

Bu sistem başlangıçta kendi öğrencilerimin ihtiyaçlarına göre oluşturuldu. Ancak platform herkese açık hale geldiğinde kullanıcıların ihtiyaçları, yetkileri ve kullanım biçimleri farklı olacak.

Bazı özellikleri bütün öğrencilere açamayabiliriz. Bazı özellikler mevcut halleriyle yetersiz kalabilir. Bazılarını yeniden yapılandırmamız, bazılarını birleştirmemiz veya tamamen yeni özellikler eklememiz gerekebilir.

Mevcut özel ders öğrencilerimin verilerini ve çalışan işlevleri koruyarak genel kullanıma uygun bir platforma dönüşmemiz gerekiyor.

## 4. İlk görevin: Mevcut projeyi kapsamlı şekilde incelemek

Herhangi bir geliştirmeye başlamadan önce mevcut repository'yi ve sistem mimarisini detaylı şekilde incele.

Yalnızca kullanıcı arayüzünde görünen özelliklere bakarak değerlendirme yapma.

Şunları incele:

- Projenin klasör ve dosya yapısı
- Kullanılan frontend ve backend teknolojileri
- Supabase altyapısı
- Veritabanı şeması ve migration dosyaları
- Tablolar ve tablolar arasındaki ilişkiler
- Authentication sistemi
- Kullanıcı rolleri ve yetkilendirmeler
- RLS politikaları
- API endpoint'leri
- Edge Functions ve server-side fonksiyonlar
- Yapay zekâ entegrasyonları
- Kullanılan yapay zekâ modelleri
- Storage sistemi
- Mevcut öğrenci verileri
- Öğrenci analiz algoritmaları
- Öğretmen ve veli paneli bağlantıları
- Güvenlik açıkları
- Performans sorunları
- Gereksiz kod tekrarları
- Teknik borçlar
- Tamamlanmamış özellikler
- Sadece görsel olarak bulunan ancak arka planda çalışmayan özellikler
- Mobil uyumluluk
- Test altyapısı
- Ölçeklenebilirlik
- Mevcut ve potansiyel işletme maliyetleri

Her özelliğin gerçekten çalışıp çalışmadığını araştır.

Bir özelliğin arayüzde bulunması, o özelliğin tamamlandığı anlamına gelmez.

Erişemediğin sistemler, veritabanı bilgileri veya doğrulayamadığın özellikler varsa bunları açıkça belirt. Tahminlerini doğrulanmış gerçekler gibi sunma.

Önemli teknik tespitlerinde ilgili dosya yollarını, fonksiyonları ve veritabanı tablolarını referans göster.

## 5. AI Soru Çöz sistemimiz – sonraki aşama geliştirme alanı

Şu anda özellikle AI Soru Çöz özelliğini aktif, işlevsel ve mümkün olan en düşük maliyetli hale getirmek istiyorum.

Bu özellik platformumuzun en çok kullanılabilecek özelliklerinden biri olacak. Dolayısıyla öğrenci sayısı arttığında yapay zekâ maliyetlerinin kontrolsüz şekilde yükselmesini istemiyorum.

Öncelikle mevcut AI Soru Çöz sisteminin nasıl çalıştığını incele.

Şu sorulara cevap ver:

- Şu anda hangi yapay zekâ modeli kullanılıyor?
- API entegrasyonu gerçekten çalışıyor mu?
- Öğrenci fotoğraf yükleyebiliyor mu?
- Görseldeki soru doğru şekilde algılanabiliyor mu?
- Matematiksel ifadeler, grafikler ve geometrik şekiller okunabiliyor mu?
- Soruların çözüm doğruluğu nasıl kontrol ediliyor?
- Bir soru çözümünün yaklaşık maliyeti nedir?
- Daha düşük maliyetli alternatifler nelerdir?
- Ücretsiz API kotalarından sürdürülebilir şekilde yararlanabilir miyiz?
- Açık kaynaklı modeller kullanabilir miyiz?
- Yerel veya sunucu üzerinde çalışan modeller ekonomik olur mu?
- Aynı sorunun tekrar çözülmesini engelleyebilir miyiz?
- Daha önce çözülmüş soruları veritabanından getirebilir miyiz?
- Kolay ve zor soruları farklı modellere yönlendirebilir miyiz?
- Görsel işleme ve token maliyetlerini azaltabilir miyiz?
- Öğrenci başına kullanım limitleri nasıl belirlenmeli?

Aşağıdaki yöntemleri teknik ve ekonomik açıdan değerlendir:

1. Ücretsiz veya düşük maliyetli AI modelleri.
2. Görsel işleme ve OCR sistemleri.
3. Soru ve çözüm önbellekleme sistemi.
4. Benzer soru tespiti.
5. Mevcut soru kütüphanesinden çözüm getirme.
6. Hibrit AI mimarisi.
7. Soru zorluğuna göre model yönlendirme.
8. Gereksiz API çağrılarının önlenmesi.
9. Görsellerin optimize edilmesi.
10. Öğrenci bazlı kota ve rate limiting.
11. Hatalı AI çözümlerinin raporlanması ve düzeltilmesi.
12. Matematiksel işlemlerde gerektiğinde sembolik hesaplama araçlarının kullanılması.

Amacımız yalnızca en ucuz modeli kullanmak değil; kabul edilebilir doğruluk, hız ve maliyet dengesini kurmak.

100, 1.000, 10.000 ve 100.000 aktif öğrenci için farklı günlük soru çözüm senaryolarında aylık tahmini maliyetleri hesapla.

Hesaplamalarında model fiyatlarını, token tüketimini, görsel işleme maliyetlerini, önbellek başarı oranını ve kullanıcı başına soru sayısını ayrı ayrı belirt.

Güncel fiyatlara erişemiyorsan kesin rakamlar uydurma. Varsayımlarını açıkça belirt.

Ücretsiz servislerin ticari kullanım koşullarını, kota sınırlarını ve sürdürülebilirliğini de değerlendir.

## 6. AI Koç sistemi

AI Koç, platformun en önemli uzun vadeli özelliklerinden biri olacak.

Sıradan bir sohbet botu istemiyorum.

AI Koç öğrencinin izin verilen akademik verilerine erişebilmeli ve bu veriler üzerinden kişiselleştirilmiş öneriler oluşturabilmeli.

Değerlendirilmesi gereken öğrenci verileri:

- Günlük çalışma süresi
- Çözülen soru sayısı
- Doğru ve yanlış sayıları
- Ders ve konu başarı oranları
- Deneme sınavı sonuçları
- Geçmiş performans
- Tamamlanan ve tamamlanmayan ödevler
- Öğrencinin hedefleri
- Çalışma düzeni
- Tekrarlanan hatalar
- AI Soru Çöz kullanım geçmişi
- Eksik konular
- Öğrenme hızı
- Çalışma programına uyum

AI Koç bütün öğrenci verilerini her istekte yapay zekâ modeline göndererek çalışmamalı.

Veritabanı sorguları, istatistiksel analizler, özetleme, kural tabanlı algoritmalar ve yapay zekâ birlikte kullanılmalı.

Hangi işlemlerin klasik algoritmalarla, hangilerinin yapay zekâyla yapılmasının daha mantıklı olduğunu belirle.

Öğrenciye yönelik önerilerin hangi verilere dayandığını açıklayabilen, hatalı çıkarımları azaltan ve gereksiz maliyet oluşturmayan bir sistem tasarla.

## 7. Öğrenci analiz sistemi

Analiz modülü yalnızca grafiklerden ve istatistiklerden oluşmamalı.

Öğrencinin gerçek akademik durumunu anlamlandırabilmeli.

Şu özellikleri değerlendir:

- Ders bazlı başarı analizi
- Konu bazlı başarı analizi
- Kazanım bazlı başarı analizi
- Zaman içerisindeki gelişim
- Öğrencinin güçlü ve zayıf yönleri
- Bilgi eksikliği ve dikkat hatalarının ayrıştırılması
- Çalışma verimliliği
- Unutulan veya tekrar edilmesi gereken konular
- Deneme sınavı analizi
- Hedefe ulaşma sürecinin takibi
- Benzer seviyedeki öğrencilerle kıyaslama
- Kişiselleştirilmiş öneriler

Öğrenci kıyaslamalarında sınıf seviyesi, sınav türü, soru zorluğu ve veri miktarı gibi değişkenleri dikkate al.

Yetersiz veriler üzerinden kesin akademik tahminler oluşturma.

Gerekli veritabanı yapısını ve veri toplama yöntemlerini belirle.

## 8. Günlük çalışma takibi

Mevcut günlük çalışma takibini incele.

Bu modülü öğrencinin yalnızca çalışma süresini kaydettiği bir sistem olmaktan çıkarıp akademik gelişimini destekleyen bir yapıya dönüştürmek istiyorum.

Şunları değerlendir:

- Günlük hedefler
- Haftalık hedefler
- Çalışma programları
- Ders bazlı süre takibi
- Soru çözüm takibi
- Pomodoro sistemi
- Konu tamamlama
- Çalışma serileri
- Alışkanlık takibi
- Program uyum oranı
- Akıllı hatırlatmalar
- Otomatik haftalık raporlar
- AI Koç entegrasyonu

Öğrencinin manuel olarak girmesi gereken verileri mümkün olduğunca azalt. Ancak otomatik veri toplama yöntemlerinin doğruluğunu ve gizlilik etkilerini de değerlendir.

## 9. Ders ve soru kütüphanesi

Platformun kendi eğitim içeriklerine sahip olmasını istiyorum.

Ders kütüphanesinin şu özelliklere sahip olmasını değerlendir:

- MEB müfredatına uygun konu anlatımları
- Sınıf, ders, ünite, konu ve kazanım hiyerarşisi
- Etkileşimli ders notları
- Görsel anlatımlar
- Kavram haritaları
- Kısa ders videoları
- Konu tekrarları
- Konuya özel testler
- Farklı zorluk seviyelerinde sorular
- Öğrencinin seviyesine uygun içerik önerileri

Soru kütüphanesi, analiz sistemi ve AI Koç birbirinden bağımsız çalışmamalı.

Öğrencinin bir konuda eksiği tespit edildiğinde sistem o konuyla ilgili ders notlarını, videoları ve soruları önerebilmeli.

İçerik üretiminin maliyetini, doğruluğunu, telif haklarını, öğretmen kontrolünü ve sürdürülebilirliğini değerlendir.

## 10. Diğer mevcut modüller

Aşağıdaki modüllerin her birini ayrı ayrı incele:

- Canlı dersler
- Defter
- Diller
- Ödevler
- Mesajlar
- Sorunlu sorular
- Öğretmen paneli
- Veli paneli

Her modül için şu sorulara cevap ver:

1. Mevcut haliyle ne işe yarıyor?
2. Teknik olarak ne kadar tamamlanmış?
3. Genel kullanıma uygun mu?
4. Öğrenciye gerçek bir fayda sağlıyor mu?
5. Diğer modüllerle bağlantısı yeterli mi?
6. Eksikleri nelerdir?
7. Geliştirilmesi gerekiyor mu?
8. Başka bir modülle birleştirilmeli mi?
9. Ücretsiz kullanıcılara açılmalı mı?
10. Özel ders veya premium kullanıcılara mı ayrılmalı?
11. İşletme maliyeti oluşturuyor mu?
12. Mobil uygulamada nasıl çalışmalı?
13. Geliştirme önceliği ne olmalı?

Sırf mevcut sistemde bulunduğu için bir özelliği korumamız gerektiğini düşünme. Ancak mevcut öğrencilerimin kullandığı özellikleri de benim onayım olmadan kaldırma.

## 11. Kullanıcı rolleri ve üyelik sistemi

Platform genel kullanıma açıldığında farklı kullanıcı grupları olacak.

Başlangıçta şu grupları değerlendir:

- Ücretsiz öğrenci
- Premium öğrenci
- Koçluk öğrencisi
- Özel ders öğrencisi
- Öğretmen
- Eğitim koçu
- Veli
- Yönetici

Bu rollerin mevcut sistemde nasıl temsil edildiğini incele.

Kullanıcı rolü, abonelik paketi ve özellik erişim yetkilerinin birbirinden ayrılması gerekip gerekmediğini değerlendir.

Hangi özelliklerin hangi kullanıcı gruplarına açılmasının mantıklı olduğunu gösteren bir erişim matrisi oluştur.

Özellikle canlı dersler, öğretmen mesajlaşması, kişisel ödevler ve birebir koçluk gibi insan emeği gerektiren özelliklerin sınırsız şekilde herkese açılmasının sonuçlarını değerlendir.

## 12. Modüller arasındaki veri akışı

Platformdaki özelliklerin birbirinden kopuk araçlar olarak çalışmasını istemiyorum.

Örneğin:

Öğrenci bir soruyu yapamaz ve AI Soru Çöz'e yükler.

Sistem soruyu çözerken ilgili ders, konu ve kazanımı belirler.

Bu veri öğrencinin akademik profiline uygun şekilde kaydedilir.

Analiz sistemi öğrencinin ilgili konudaki performansını diğer verilerle birlikte değerlendirir.

AI Koç öğrencinin konu eksiğini fark eder.

Ders kütüphanesinden ilgili konu anlatımını önerir.

Soru kütüphanesinden uygun seviyede test oluşturur.

Günlük çalışma programına gerekli tekrarları ekler.

Öğrencinin gelişimini takip eder ve yeni sonuçlara göre önerilerini günceller.

Bu örnek, platformun uzun vadede nasıl bütünleşik çalışmasını istediğimi gösteriyor.

Mevcut mimarimizin bu tür bir veri akışına ne kadar uygun olduğunu incele.

Gerekli ortak veri modellerini ve modüller arasındaki bağımlılıkları belirle.

## 13. Maliyet ve ölçeklenebilirlik

Platformun başlangıçta düşük bütçeyle işletilebilir olması gerekiyor.

Gereksiz servis abonelikleri, pahalı AI modelleri ve yüksek altyapı maliyetlerinden kaçınmak istiyorum.

Ancak gelecekte öğrenci sayısı arttığında sistemi tamamen baştan yazmak zorunda da kalmak istemiyorum.

Şunları değerlendir:

- Supabase planları ve kapasitesi
- Veritabanı sorgu maliyetleri
- Storage maliyetleri
- Görsel ve video depolama
- Bant genişliği
- AI API maliyetleri
- Sunucu maliyetleri
- Bildirim maliyetleri
- E-posta maliyetleri
- Canlı ders altyapısı
- Mobil uygulama yayınlama maliyetleri
- Üçüncü taraf servisler
- Yedekleme ve veri kurtarma

100, 1.000, 10.000 ve 100.000 aktif öğrenci senaryolarında sistemin olası darboğazlarını belirle.

Hangi aşamada hangi altyapı yükseltmelerine ihtiyaç duyacağımızı tahmini kullanım senaryolarıyla açıkla.

Erken aşamada gereksiz mühendislik yapma. Fakat gelecekte ciddi teknik borç oluşturacak kısa vadeli çözümlerden de kaçın.

## 14. Güvenlik ve öğrenci verilerinin korunması

Kullanıcılarımızın önemli bir bölümü 18 yaşından küçük öğrenciler olacak.

Bu nedenle aşağıdaki konular temel gereksinimlerimiz arasında olmalı:

- KVKK uyumluluğu
- Çocukların kişisel verilerinin korunması
- Veli izinleri ve doğrulaması
- Güvenli kimlik doğrulama
- Kullanıcı yetkilendirmeleri
- Supabase RLS politikaları
- API anahtarlarının korunması
- Öğrenci verilerinin anonimleştirilmesi
- AI servislerine gönderilen kişisel verilerin sınırlandırılması
- Öğrenciler arası veri izolasyonu
- Hesap ve veri silme mekanizmaları
- Kötüye kullanımın engellenmesi
- Güvenli dosya yükleme
- AI içerik güvenliği
- Yedekleme ve veri kurtarma
- App Store ve Google Play gizlilik gereksinimleri

Bu alanlarda mevcut sistemin eksiklerini belirle. Hukuki gereksinimlerle teknik önerileri birbirinden ayır.

## 15. Gerçekçi geliştirme yol haritası

Bütün incelemelerini tamamladıktan sonra aşamalı bir yol haritası oluştur.

Başlangıçta aşağıdaki aşamaları değerlendir, ancak mevcut kodun durumuna göre gerekçeli şekilde yeniden sıralayabilirsin.

### Aşama 0 – Mevcut durum ve teknik denetim

- Kod analizi
- Veritabanı analizi
- Güvenlik analizi
- Teknik borçların belirlenmesi
- Mevcut özelliklerin doğrulanması

### Aşama 1 – Yapay zekâsız öğrenci takibi ve akademik analiz

- Beş ana modülün güvenilir, mobil uyumlu ve düşük maliyetli çalışması
- Kimlik, rol, veri izolasyonu ve kayıt güvenilirliği
- Deneme ve çalışma istatistiklerinin gerçek verilerle doğrulanması
- AI sağlayıcılarına ve kapsam dışı rotalara kapalı erişim
- Ayrı özel ders deneyimi ve öğretmen/veli altyapısının korunması
- Yerel testler, cihaz kabulü ve ayrıca onaylanan güvenli canlı şema/yayın adımları

### Aşama 2 – Öğrenci deneyimini sağlamlaştırma

- Çekirdek beş modülün kullanılabilirliği, performansı ve gerçek cihaz kabulü
- Defter eşitlemesi ve veri geri kazanımı için onaylı canlı altyapı
- Öğrenci profili, akademik analiz ve günlük çalışma entegrasyonu
- Ölçülen ihtiyaçlara göre beta ve mobil paket hazırlığı

### Aşama 3 – Akıllı eğitim asistanı

- AI Koç ve AI Soru Çöz (ayrı ürün, güvenlik, doğruluk ve maliyet onaylarıyla)
- Kişiselleştirilmiş öneriler
- Konu ve kazanım analizi
- Otomatik çalışma programları
- Modüller arası veri entegrasyonu

### Aşama 4 – Eğitim içerikleri

- Ders kütüphanesi
- Soru kütüphanesi
- Etkileşimli içerikler
- Öğrenci seviyesine uygun testler

### Aşama 5 – Genel kullanıma açılma

- Üyelik paketleri
- Özellik erişim yetkileri
- Kullanıcı kayıt deneyimi
- Ödeme altyapısı
- Beta testleri
- Performans ve güvenlik testleri

### Aşama 6 – Mobil uygulama

- Mobil kullanıcı deneyimi
- Mobil uygulama mimarisi
- Bildirimler
- Cihaz özellikleri
- Google Play Store
- Apple App Store

### Aşama 7 – Ölçeklenme ve ileri seviye özellikler

- Büyük öğrenci veri kümeleri
- Gelişmiş akademik analizler
- Anonim öğrenci karşılaştırmaları
- Adaptif öğrenme
- Otomatik kişiselleştirme
- Altyapı optimizasyonu

## 16. Çalışma prensiplerimiz

Bundan sonraki bütün çalışmalarımızda şu kurallara uy:

- Gereksiz güzelleme yapma.
- Projeyi gereksiz yere kötüleme.
- Gerçekçi, teknik ve objektif ol.
- Varsayımlarla doğrulanmış bilgileri birbirinden ayır.
- Kodları incelemeden kesin yorum yapma.
- Bir önerinin avantajlarını ve dezavantajlarını açıkla.
- Maliyeti göz önünde bulundur.
- Öğrenciye sağlanan gerçek faydayı önceliklendir.
- Gereksiz özellikler ekleme.
- Sırf yapay zekâ kullanmış olmak için yapay zekâ kullanma.
- Mevcut çalışan özellikleri bozma.
- Benim onayım olmadan kapsamlı mimari değişiklik yapma.
- Üretim veritabanında izinsiz değişiklik yapma.
- Mevcut öğrenci verilerini silme.
- Ücretli servisleri benim onayım olmadan aktif etme.
- Her geliştirmeden önce yapılacak işlemleri açıkla.
- Geliştirmeleri küçük ve test edilebilir parçalara ayır.
- Her geliştirmeden sonra test sonuçlarını ve değiştirilen dosyaları bildir.
- Bir özellik tamamlanmadan kontrolsüz şekilde başka özelliklere geçme.
- Proje dokümantasyonunu güncel tut.

## 17. İlk cevabında senden beklediğim çıktı

Şimdilik doğrudan kod yazmaya veya mevcut özellikleri değiştirmeye başlama.

Öncelikle repository'yi incele ve bana aşağıdaki başlıklarla kapsamlı bir rapor sun:

1. Projenin mevcut teknik mimarisi.
2. Şu anda gerçekten çalışan özellikler.
3. Eksik veya yarım çalışan özellikler.
4. Yalnızca arayüz olarak bulunan özellikler.
5. Kritik teknik problemler.
6. Güvenlik açıkları ve veri riskleri.
7. Her modülün mevcut tamamlanma durumu.
8. Her modülün geliştirilmesi için gereken işlemler.
9. Modüller arasındaki eksik bağlantılar.
10. AI Soru Çöz sisteminin en düşük maliyetle çalıştırılması için alternatif mimariler.
11. AI Koç sisteminin geliştirilmesi için önerilen mimari.
12. Mevcut Supabase altyapısının yeterliliği.
13. Kullanıcı rolleri ve üyelik erişim matrisi.
14. Genel kullanıma açılmadan önce tamamlanması gerekenler.
15. Mobil uygulamaya geçmeden önce tamamlanması gerekenler.
16. Tahmini altyapı ve AI maliyetleri.
17. Önceliklendirilmiş geliştirme yol haritası.
18. Benimle birlikte karar vermen gereken konular.
19. İlk olarak hangi geliştirmeden başlamamız gerektiği ve gerekçesi.

Her modülü aşağıdaki kriterlerle 10 üzerinden değerlendir:

- Mevcut işlevsellik
- Teknik altyapı
- Öğrenciye sağladığı fayda
- Genel kullanıma hazır olma durumu
- Mobil uygulamaya hazır olma durumu
- Ölçeklenebilirlik

Puanlarını somut teknik gerekçelerle destekle. Yeterli bilgi bulunmayan alanlarda puan uydurma.

Geliştirme görevlerini kritik, yüksek, orta ve düşük öncelikli olarak sınıflandır.

Her görev için tahmini geliştirme zorluğunu, bağımlılıklarını, maliyet etkisini ve tamamlanma kriterlerini belirt.

Projenin vizyonunu kalıcı dokümantasyona kaydetmek dışında, ilk aşamada herhangi bir kod veya veritabanı değişikliği yapma.

Önce mevcut durumumuzu tam olarak anlayalım. Daha sonra bütün modülleri seninle tek tek tartışarak karar verelim ve kontrollü şekilde geliştirelim.

Nihai hedefimiz çok sayıda özelliğe sahip karmaşık bir web sitesi oluşturmak değil; öğrencinin eğitim hayatında gerçekten kullanmak isteyeceği, sürdürülebilir, ekonomik, güvenilir ve kişiselleştirilmiş bir eğitim asistanı oluşturmaktır.