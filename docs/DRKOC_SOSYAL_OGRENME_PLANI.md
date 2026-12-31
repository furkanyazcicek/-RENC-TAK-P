# DRKOÇ Sosyal Öğrenme — Ürün ve mimari planı

**20 Aralık 2026 · Ürün sahibi mimariyi onayladı, yeni sosyal deneyim tasarım yönüyle yerel geliştirme başladı.**

## Güncel karar — doğrudan yayın ve bildirimle gizleme

Ürün sahibinin isteğiyle soru ve çözüm için yayın öncesi manuel onay kaldırılır. Metinler gönderim işleminde yayımlanır. Fotoğraflı kayıtlar, mevcut güvenli yükleme tamamlandığında aynı işlemde yayımlanır. Kişisel iletişim bilgisi filtresi, günlük sınırlar, üyelik ve engelleme denetimleri sürer. Harici yapay zekâ veya ek moderasyon servisi kullanılmaz.

Bir üyenin başka bir kullanıcıya ait soruyu veya çözümü bildirmesi, içeriği geçici olarak gizler ve yetkilinin içerik kuyruğuna gönderir. Yetkili yayımlayabilir, gizli tutabilir veya reddedebilir. Aynı kişi, daha önce bildirdiği ve yetkilinin yeniden açtığı değiştirilemez içeriği tekrar gizletemez. Mevcut bildirim kotası korunur. İlk yayımlanan uygun başkasına ait çözüm mevcut soru puanı işlemini tetikler. Görselin içeriği kendiliğinden sınıflandırılmaz, bu yüzden ilk bildirimden önce görünür olabilir.

`supabase/migration_community_direct_publish.sql`, puan geçişinden sonra uygulanır. Eski inceleme kayıtları toplu olarak yayımlanmaz veya değiştirilmez. `npm run test:topluluk` metin ve fotoğraf yayını, bildirimle gizleme, yeniden açma, tekrar güvenliği ve puan akışını doğrular. Canlı veritabanı geçişi ve üretim yayını ayrıca gerçekleştirilir. Önceki tarihli pilot açıklamalarında yer alan yayın öncesi insan onayı bu karar ile güncellenmiştir.

## 20 Aralık — onay ve görsel yön güncellemesi

Ürün sahibi yerel geliştirme planını onayladı. Instagram'ın içerik odaklı etkileşim düzeni ile Liquid Glass ve cam materyal kullanan özgün bir sosyal arayüz istedi. Önceki mavi mobil konsept tasarım arşividir. Güncel tasarım kararı [Tasarım Sistemi — Sosyal öğrenme](../DESIGN_SYSTEM.md#25-sosyal-öğrenme--yeni-mobil-tasarım-dili) bölümündedir.

- Yerel interaktif önizleme `/topluluk-onizleme`. Akış, filtre, metin/görsel seçimi, gönderim, çözüm, faydalı oy, kayıt/defter bağlantısı, profil, örnek analiz ve çalışma alanı ile inceleme akışı. Önizleme örnek veriler kullanır ve üretim derlemesinde etkin değildir.
- Ayrı yerel veri temeli `supabase/migration_community_foundation.sql`. Varsayılan kapalı erişim, özel şema, üyelik ve moderasyon sınırı, anonim okuma alanları, metin soru/çözümleri, oy, kaydetme, en iyi çözüm, bildirme ve engelleme işlemleri. `node scripts/test-community-foundation.mjs` ile yerel SQL kabulü yapılır. XP olay defteri, gerçek medya hattı, müfredat kataloğunun aktarımı, canlı entegrasyon ve kapsamlı moderasyon paneli sonraki uygulama işleri olarak bekler. Önizlemedeki örnek davranışlar canlı veri yetkilendirmesi kanıtı değildir.

## Çalışma takibi ve analiz güncellemesi

Yeni sosyal tasarımın Çalışmalarım alanına günlük kayıt listesi, tarih filtresi, elle kayıt ve saat/dakika/saniye kronometresi eklendi. Durdurma sonrasında ders/konu ve doğru/yanlış/boş alanlarından mevcut çalışma kaydı sözleşmesi kullanılır. Net, mevcut günlük çalışma hesabıyla türetilir. Ölçülen süre mevcut dakika tabanlı kayıt alanına yuvarlanır. Kronometre hesabı cihazda hesaba özel tutulur, duraklatılan süre ölçülmez. Mevcut Günlük Çalışma Takibi sayfasında aynı kronometre ve güvenli akademik kayıt işlemi de çalışır. Yeni sosyal önizlemede örnek ve yerel deneme kayıtları kullanılır.

Analiz, çalışma süresi, soru adedi ve doğru/yanlış/boş dağılımı, genel deneme ve branş net gelişimi, ders dağılımı ve konu bazlı gelişimi ayrı grafik ve filtrelerle sunar. Grafikteki gün ve deneme noktaları dokunarak, fareyle üzerine gelerek veya klavyeyle seçilebilir. Sütuna ya da noktaya bağlı bilgi kutusu süre, soru sayıları ve sonuçları gösterir; tıklanınca ayrıntı alanı da güncellenir. Ders, konu ve kıyaslama çubukları seçildiğinde satır içinde kısa ölçüm ayrıntısı açılır. 7/30 günlük geçmiş her günü çalışma süresi ve soru adediyle listeler, deneme katkısı ayrı görünür ve tahmini süreler işaretlenir. Günlük çalışma kayıtları kaydedildikten sonra ilgili özetler aynı kaynaktan tekrar hesaplanır. Sosyal XP akademik ölçümlere dahil değildir. Kıyasla görünümü son 7 veya 30 günü bir önceki eşit uzunluktaki dönemle karşılaştırır. Ders bazında isabet (yüzde puan), soru, süre ve aynı sınav türündeki ortalama genel deneme neti farkları seçilebilir grafiklerde gösterilir; ölçüm olmayan dönemlerde isabet veya net değişimi hesaplanmaz. Konular görünümünde konu etiketli günlük çalışmalar ve branş denemeleriyle net başarısı ve yanlış/boş dağılımı hesaplanır. En az 10 soruda mevcut %50/%75 başarı sınırlarıyla çalışma önceliği belirlenir; daha az sorusu olan ve ölçülmemiş konular ayrı gösterilir. Konu seçildiğinde cevap dağılımı, kayıtlar, süre, gün bazlı net grafiği ve çalışmaya yönelik kısa öneri açılır.

## Kullanıcı adı, arkadaşlık ve özel sohbet güncellemesi

Ürün sahibi öğrenci kullanıcı adı, arkadaş ekleme, özel mesaj ve öğrenci profili başarımları istedi. Yerel önizlemede kullanıcı adı düzenleme ve arama, gelen/giden istek, kabul/red/iptal, arkadaş listesi, arkadaşlıktan çıkarma ve engelleme, kullanıcı adıyla profil ziyareti, XP ve rozet görünürlüğü ile metin sohbetleri bulunur. Örnek sohbetler yerel oturumda saklanır. Anonim yayınlar ziyaretçi profiline bağlanmaz. Mesajlaşmak için karşılıklı kabul edilmiş arkadaşlık gerekir.

`supabase/migration_community_social.sql`, topluluk temelini genişleten bağımsız yerel adaydır. Varsayılan kapalı sosyal erişim, benzersiz küçük harf duyarsız kullanıcı adı, profil görünürlüğü, ikili arkadaşlık kaydı, taraflarla sınırlı metin sohbetleri, okundu bilgisi, engelleme ve mesaj bildirimi sağlar. Başka üyeye ait topluluk başarımları yalnız kullanıcı adıyla yayımlanmış katkılardan hesaplanır ve görünürlük seçimine tabidir. Ürün sahibinin sonraki isteğiyle çalışma başarımları da profile eklendi. Günlük kayıtlar, genel ve branş denemelerinden toplam soru sayısı, mevcut ve en uzun çalışma serisi türetilir. 3/7/30 günlük seri ve 100/1.000/5.000 soru eşiklerinden kazanılan rozetler görünür. Çalışma başarımları için bağımsız görünürlük izni vardır; gerçek üyelerde varsayılan özel kalır, ziyaretçi yalnız seçilen üç özet sayı ve onlardan türetilen rozetleri görür. Profilin Arkadaşlarla karşılaştır bölümünde son 7/30 günün çalışma süresi ve soru toplamları bir veya birden fazla kabul edilmiş arkadaşla seçilebilir grafiklerde kıyaslanır. Çalışma karşılaştırması için ayrıca arkadaşlara özel paylaşım izni gerekir; yalnız dönem toplamları döner. Tahmini deneme süreleri işaretlenir. Mevcut öğretmen/veli mesajlarıyla aynı tablo kullanılmaz. PGlite kabulü `node scripts/test-community-social.mjs` ile yapılır. Canlı öğrenci bağlantısı ve moderasyon operasyonu ayrı kontrollü pilot kabulü bekler.


## 23 Aralık — canlı öğrenci hesabı entegrasyonu

Yetkilendirilmiş gerçek kullanıcılar için `/topluluk` rotası mevcut öğrenci ve öğretmen hesabına bağlandı. Üyelik talebi doğrulanmış e-posta ve açık kurallar kabulüne, aktif erişim ayrıca yetkili moderatörün yaş/katılım/veli izni incelemesine dayanır. Eski akademik tablolar, öğretmen ve veli ilişkileri ve kişisel soru arşivi aynı kaynaklarda kalır. Özel sorudan paylaşım ancak öğrencinin seçimi ve yeni form onayıyla oluşur; öğretmen yanıtı aktarılmaz.

Canlı şema hazırlığı `migration_community_foundation.sql`, `migration_community_social.sql`, `migration_community_pilot.sql` sırasıyla uygulanır. Pilot bayrakları ilk kurulumda kapalıdır. Katılım, içerik ve bildirilen mesaj moderasyonu ayrı öğretmen yetkisiyle yapılır. Fotoğraf yüklemesi `api/community-media.js` üzerinden sunucuda yeniden kodlanır ve özel `community-media` kovasında tutulur. Üretimde yalnız sunucuya tanımlanan ayrı Supabase gizli anahtarı `COMMUNITY_MEDIA_SUPABASE_SECRET` kullanılır. İmzalı görsel erişimi 60 saniyedir. Akademik veya sosyal veri istemciye servis anahtarıyla sorgulanmaz. Görselin bağlanması ve imzalanması, üyelik/engel/sahiplik denetimine tabidir.

Kabul komutu `npm run test:topluluk` üç yerel PostgreSQL senaryosunu çalıştırır. Telefon ve masaüstünde gerçek işlevleri sentetik PostgreSQL ile açmak için `DRKOC_COMMUNITY_FIXTURE=1 node scripts/stage-1-ui-fixture.mjs` kullanılır. Pilot katılım/onay işletimi ve gerçek içerik incelemesi ürün sahibinin sorumluluğundadır; katılım koşulları hiçbir mevcut öğretmen/veli ilişkisinden otomatik olarak çıkarılmaz.

## Geçici otomatik katılım kararı

Ürün sahibinin güncel talebiyle manuel üyelik incelemesi geçici olarak kaldırılır. `migration_community_automatic_admission.sql` pilot geçişinin ardından uygulanır. E-postası doğrulanmış öğrenci geçerli kullanıcı adı, sınıf ve kurallar kabulüyle kendi katılım işlemi sırasında etkinleşir. Önceden bekleyen talepler öğrenci katılımı tamamladığında işlenir. Yönetimce duraklatılan hesapların yeniden açılması yetkili incelemesi gerektirir. Toplu kayıt değişikliği yapılmaz. Soru ve çözüm yayın incelemesi ile mesaj bildirimlerinin moderasyonu devam eder.

Bu işlevin yerel geliştirilmesi sosyal ağ sınıflandırması veya çocukların veri işleme şartları hakkında hukuki uygunluk kararı teşkil etmez. Mevcut gizlilik metnindeki 18 yaş altı için veli bilgisi ve izni ilkesi geçerlidir. Canlı şema ve yayın ayrı onaya tabidir. Geçici kararı geri almak için `community_private.control.automatic_admission` kapatılabilir; daha önce etkinleşmiş üyeler bu işlemle topluca değiştirilmez.

## 24 Aralık — onaylanan tasarımın öğrenci girişine bağlanması

Öğrenci girişi varsayılan olarak `/anasayfa` üzerindeki gerçek Keşfet akışını açar. Önizlemenin üst araç şeridi, filtreleri, gönderi düzeni, alt gezinmesi ve çalışma ekranları gerçek veri kullanan bileşenlerle birlikte çalışır. Kullanıcı, paylaşım için topluluk üyeliği ve yayın koşullarına tabidir. Üyeliği olmayan öğrenciye katılım durumu, kendi çalışmaları ve hesap ayarları sunulur. Eski akademik özet `/anasayfa?gorunum=calisma`, ayrıntılı çalışma takibi `/gunluk-takip?gorunum=ayrintili` adresinden erişilebilir. Kişisel soru arşivi ve defter mevcut yetkilerle korunur.

Yerel PostgreSQL bağlantılı sentetik öğrenciyle giriş, katılım talebi ve onay sonrası akış, beğeni, soru paylaşımı ve inceleme durumu, gerçek günlük kayıt oluşturma ve analiz toplamları doğrulandı. Görsel kontrol 390 ve 1280 piksel genişliklerde yapıldı. Canlı veritabanında topluluk durum ve katalog işlevlerinin bulunduğu, anonim isteklere erişim vermediği doğrulandı. Üretimde bireysel öğrencinin üyelik durumunu hesabı olmadan doğrulamak mümkün değildir.

## 1. Ürün kararı

Öğrenci DRKOÇ'a girdiğinde kendi seviyesinden sorularla karşılaşacak. Bir soruya çözüm önererek başkasına yardımcı olabilecek, takıldığı soruyu topluluğa sorabilecek ve yararlı çözümleri kişisel çalışma alanına alabilecek. Bir soru veya çözüm tek bir eğitim nesnesi olarak görünür. Sosyal katkı, öğrencinin kendi akademik gelişiminden bağımsız ölçülür.

Önerim, mevcut React ve Supabase altyapısına eklenen, giriş yapmış ve topluluğa katılım koşullarını karşılayan öğrencilerle sınırlı bir topluluk modülü. İlk deneme mevcut ürünün mobil web / kurulabilir web uygulaması (PWA) biçiminde yürütülür. Ücretli yapay zekâ bağımlılığı içermez. Özel öğrenci mesajlaşması karşılıklı kabul edilmiş arkadaşlıkla sınırlı olarak yerel sosyal bağlantı adayına eklenmiştir. Genel kaydolma, mağaza yayını ve canlı açılış ayrı ürün kararlarıdır.

**Başarı ölçütleri**

- Yayınlanan soruların çözüm alma oranı, ilk yararlı çözüme kadar geçen süre ve soru sahibinin çözümü kabul etme oranı.
- İncelenen ve faydalı bulunan çözüm sayısı, öğrencilerin defterlerine dönmesi ve çözümsüz soruların kapanma süresi.
- Hatalı içerik, bildirim yanıt süresi, moderasyon kuyruğu, tekrar/spam oranı ve aylık trafik maliyeti.
- Kaydırma süresi veya ekran başında kalma süresi ürün hedefi olarak kullanılmaz. Katkı puanı akademik başarı tablosuna girmez.

## 2. Mevcut mimari ve doğrulanan başlangıç noktası

19 Aralık teknik denetimi ve 20 Aralık Aşama 1 yerel kabulü ile birlikte bu oturumda güncel çalışma ağacını, sayfa kodlarını, ilgili SQL geçişlerini ve sentetik öğrenci ekranını inceledim. Çalışma ağacı önceden düzenlenmiş ve yerel Aşama 1 çalışmaları içeriyor. Canlı sürümle yerel kaynakların eşit olduğu varsayılmamalı.

| Alan | Mevcut kaynak ve davranış | Tasarım kararı |
|---|---|---|
| Uygulama | React 18, Vite 7, Tailwind 4, React Router, Supabase JS 2.45, Vercel sunucu işlevleri. `package.json`, `vite.config.js`, `src/App.jsx` | Mevcut teknoloji ve ortak arayüz kullanılır. Yeni mobil uygulama altyapısı şimdilik gerekmiyor. |
| Kimlik | `src/context/AuthContext.jsx`, `src/pages/Register.jsx`, `api/_lib/auth.js`. Supabase Auth ve `profiles` üzerinde öğrenci, öğretmen, veli. | Mevcut giriş korunur. Topluluk takma adı ve katılım durumu ayrı olur. Sosyal moderasyon yetkisi öğretmen rolünden bağımsızdır. |
| Ana sayfa | `src/pages/Home.jsx` öğrenciye özel `daily_logs`, `mock_exams`, `exams`, `questions` ile çalışma ritmi ve soru arşivi sunuyor. | `/anasayfa` topluluk akışı olur. Önceki çalışma özeti Çalışmalarım altında yeniden kullanılır, kapalı pilot hesabı mevcut ana sayfayı görmeye devam eder. |
| Gezinme | `src/lib/navigation.js`, `src/lib/productScope.js`, `src/components/ui/{AppShell,MobileNav,Sidebar}.jsx`, `ModuleBoundary.jsx`. Beş aktif öğrenci sekmesi. | Sosyal öğrenci deneyimi için tek merkezi gezinme kaynağı. Aşamalı erişim. `/sosyal` mevcut tanıtım/reels kapsamı olduğu için yeni modül kimliği ve `/topluluk` alt yolları kullanılır. |
| Sorunlu Sorular | `src/pages/Questions.jsx`, `QuestionForm`, `MyQuestionsList`, `QuestionInbox`. Özel `questions` tablosu, öğretmen yanıtları, özel medya yolları, akademik kayıt işlemleri. | Topluluk için yeni tablolar ve açık önizleme sonrası ayrı paylaşım. Öğretmenin özel yanıtı ve öğrenci arşivi korunur. |
| Müfredat | `library_subjects`, `library_topics`, `src/lib/curriculum/graph.js`, `src/lib/learning/curriculumIdentity.js`. Sabit ders/konu kimlikleri ve bağlamları mevcut. `profiles.grade` 5–13 (13 mezun), `target_exam` LGS/YKS/KPSS/YOK. | Ders/konu seçicisi ortak kimlik sistemini kullanır. Yanlış veya belirsiz eşleşmeler işaretlenir. Sınav bağlamı ile sınıf düzeyi birlikte ele alınır. |
| Akademik analiz | `src/pages/Analytics.jsx`, `DailyTracking.jsx`, `insights.js`, `src/lib/learning/academicActivity/`. Kendi kayıtlarından ölçüm, sınav ve günlük çalışma. | Öğrenci kendi konu eksiğinden ilişkili sorulara geçebilir. XP ve topluluk durumları mevcut grafiklerdeki doğru/yanlış/net/süre hesaplarına yazılmaz. |
| Defterim | `src/components/defter/`, `src/lib/defter/{model,repository,remote,media}.js`. Cihaz içi defter, ortak sayfa ve ek modeli, revizyonlu eşitleme. | Çözüm kaynağı için izin kontrollü referans ve ayrı kişisel not sayfası. Mevcut belge sürümü ve eşitleme sözleşmesine uyumlu geçiş. |
| Görsel güvenliği | `supabase/migration_question_media_access.sql`, `migration_question_media_private.sql`, `migration_critical_data_security.sql`, `protectedQuestionMedia.js`, `academicActivity/media.js`. | Önceki özel medya izinleri genişletilmez. Yeni topluluk dosyaları ayrı özel kovada tutulur. |
| Mobil | `vite.config.js` PWA bildirimi, `src/sw.js` uygulama kabuğu ve bildirim. Mobil alt gezinme, öğrenci teması. | Mobil öncelikli aynı web uygulaması. Sosyal veri kalıcı ortak cihaz önbelleğine alınmaz. Gerekirse daha sonra Capacitor veya yerel mobil istemci değerlendirilir. |
| Öğrenme hafızası | `src/lib/learning/sourceRegistry.js` ve ortak kimlik/kanıt sözleşmesi. | Yeni topluluk davranışları kayıt defterinde amaç ve anlamıyla tanımlanır. İlk sürümde katkı etkinlikleri başarım değerlendirmesi dışındadır. AI Koç faz durumları ve eski kanıtlar korunur. |

### Güncel teknik ön koşullar

- 19 Aralık denetiminin 19.3 bölümünde eski soru görsellerinin özel kovaya taşınan erişim modeli ve kritik izin düzeltmeleri üretimde kabul edilmiş. Bu başarı tarihli kanıttır. Topluluk nedeniyle yeniden geniş izin açılması gerekmez.
- Aynı denetimde `student_notebooks`, `student_notebook_folders`, `defter-ekleri` ve `account_notifications` canlıda bulunmuyordu. 20 Aralık yerel kabulü Defterim'i sentetik servis ve yerel SQL ile doğruladı. Bu eksikliklerin bugün canlıda çözülüp çözülmediği bu oturumda doğrulanmadı. Defter ve bildirim entegrasyonu için canlı şema incelemesi ve onaylı geçiş planlanmalı.
- Önceden var olan `social` modül kimliği tanıtım videolarına ait. Ürün kapsamı ve API yetkilendirmesinin doğrudan atlatılamaması için `community` gibi yeni kimlik ve sunucu tarafı erişim kapısı kullanılır.
- 1280×720 ve 390×844 sentetik öğrenci ekranlarını yerel tarayıcıda açtım. Ana sayfanın çalışma özeti, beş alt gezinme düğmesi ve özel soru arşivi görüldü. Bu karşılaştırma tasarım girdisidir. Yeni sosyal ekranlar henüz uygulanmadı ve Cihaz/SQL kabulünden geçmedi.

İlgili mevcut belgeler [Ürün vizyonu](DRKOC_PROJE_VIZYONU.md), [Teknik denetim ve son güvenlik geçişi](DRKOC_TEKNIK_DENETIM_VE_YOL_HARITASI.md), [Aşama 1 kabul raporu](DRKOC_ASAMA_1_KABUL_RAPORU.md), [Modül envanteri](DRKOC_ASAMA_1_MODUL_ENVANTERI.md), [Tasarım sistemi](../DESIGN_SYSTEM.md) ve [AI Koç ürün hafızası](ai-koc/AI_KOC_URUN_HAFIZASI.md).

## 3. Ekran tasarımı ve öğrenci yolculuğu

### Gezinme ve ekran haritası

| Mobil alt sekme | İçerik ve erişim |
|---|---|
| Ana Sayfa | Dikey soru akışı. Filtre, soru ayrıntısı, çözüm ve kaydetme. `/anasayfa` |
| Analiz | Mevcut genel/branş denemeleri, ders/konu performansı ve analiz. `/analiz` |
| + Paylaş | Tam ekran soru oluşturma. Kamera, galeri veya metin. `/topluluk/paylas` |
| Çalışmalarım | Bugünkü çalışma özeti, Günlük Çalışma Takibi, Sorunlu Sorular, Defterim. Her birinin mevcut rotasına erişim. `/calismalarim` |
| Profil | Kendi katkılarım, çözücü puanı, rozetler, kaydedilen sorular, hesap ve güvenlik, tema, özel ders alanı. `/profil` |

Masaüstünde mevcut sol gezinme, orta bölümde yaklaşık 640–720 px genişlikte tek sütun soru akışı ve gerekirse sağda kısa filtre/çalışma özeti. Öğretmen ve veli kendi mevcut gezinme düzenlerini kullanır. Telefon ekranında sabit alt çubuk güvenli ekran kenarını hesaba katar, + Paylaş belirgin merkez aksiyonudur. Açık ve koyu tema mevcut `student-theme` belirteçlerinden gelir. Sistem tercihini takip eden, profilden açık/koyu seçilebilen tema eklenir. Cam etkisi sabit üst/alt çubuk ve gerektiğinde açılan yüzeyde ölçülüdür. Soru kâğıdı açık/koyu temada orijinal okunaklı tonuyla görünür.

| Ana Sayfa | Soru Paylaş | Çözümler |
|---|---|---|
| **DRKOÇ** · Sorular · bildirim | ← **Soru paylaş** | ← **Çözümler** |
| Bana uygun · Çözülmemiş · En yeni · sıralama/filtre | Kamera · Galeri · Metin | Soru özeti ve durum |
| Anonim öğrenci · 11. sınıf · 2 sa önce · ••• | Soru görseli önizleme · kırp / kaldır | **En iyi çözüm** (varsa) · kaynağı belirten etiket |
| Matematik / Fonksiyonlar · Çözüm bekliyor | Ders [seç] · Konu [seç] | Topluluk çözümü · yazı veya görsel |
| **Soru fotoğrafı veya metin** · tam genişlik, yakınlaştırılabilir | Nerede takıldın? [açıklama] | Faydalı · Defterime kaydet · Bildir |
| Takıldım açıklaması · Beğen · Çözümler (2) · Kaydet | Kimliğim [Anonim / Takma adım] · önizleme | Diğer çözümler · Faydalı |
| Sonraki soru / daha fazla yükle | **İncelemeye gönder** | **Çözüm ekle** |

![Üç mobil ekranın görsel konsepti](drkoc-sosyal-ogrenme-mobil-taslak.png)

Görsel, kullanıcı geri bildirimi öncesindeki eski konsepttir. Güncel görsel yön yukarıdaki 20 Aralık kararına bağlıdır. Tipografi Inter/Inter Tight, ortak soğuk nötr yüzeyler ve mevcut öğrenci mavisi, 16 px mobil kenar boşluğu, 44 px dokunma hedefleri, ziyaret edilen route'a döndüğünde korunmuş filtre/kaydırma, 150–250 ms erişilebilir durum geçişleri önerilir. 320 px genişlikte etiketler gerektiğinde alt satıra iner. Erişilebilir odak, klavyeyle gezinme, ekran okuyucu adları, renk dışında durum metni, hareket azaltma ve görüntü açma/kapatma zorunlu kabul konularıdır.

### 3.1 Ana sayfa ve filtreler

- Bir gönderi, güvenli takma ad veya “Anonim öğrenci”, sınıf/öğrenim düzeyi, ders/konu, tarih, durum, fotoğraf/metin ve açıklamayı gösterir. Beğenme ve kaydetme birer basılabilir erişilebilir durum taşır. Çözümler sayısı tıklanabilir. Üç nokta menüsünde Bildir, Öğrenciyi engelle ve kendi içeriği için Düzenle/Geri çek yer alır.
- Bana uygun (varsayılan) öğrenci bağlamı, sınıf/sınav ve konu seçimiyle çalışır. Öğrenci isterse kendi akademik analizindeki zayıf konulardan eşleşme alabilir. Gerekçesi “11. sınıf · Fonksiyonlar” gibi nötr bir açıklamayla gösterilir. Hiç akademik veri yoksa sınıf filtresi, o da yoksa En yeni kullanılır. Kişisel sonuç değerleri gönderi yazarına iletilmez.
- Cevap bekleyen filtresi yayımlanmış görünür çözümü olmayan soruları, Çözülmüş filtresi seçilmiş görünür en iyi çözümü olan soruları getirir. Arkadaşlarım kabul edilmiş arkadaşların takma adla yayımlanan sorularını gösterir.
- En yeni yayın tarihine göre sıralanır. Popüler, son 7 gündeki benzersiz ve kabul edilmiş etkileşimleri yaşla dengeleyen açıklanabilir sıralama kullanır. Şüpheli ve kendi etkileşimleri puanlamaya girmez. Popüler her yenilemede eski soruları sürekli üste taşımaz.
- Ders ve konu filtresi müfredattan seçilir. Görsel küçük resimleri ekrana girdiğinde yüklenir. 15–20 gönderilik sayfalar, bir sonraki sayfayı yükleme düğmesi ve çevrimdışı/hata tekrar denemesi sunulur. Yeni sorular mevcut sırayı zıplatmadan “Yeni sorular var” ile bildirilir.
- Boş toplulukta “Henüz uygun soru yok” ve filtreyi genişlet/paylaş seçenekleri. Demo veya sahte kullanıcı gönderileri gerçek akışa karıştırılmaz.

### 3.2 Soru paylaşma

1. + Paylaş → metin girişi ve isteğe bağlı kamera/galeri ek dosyası. Kamera izin hatasında galeri/metin doğrudan kullanılabilir.
2. Görsel kırpılır, okunabilirliği ve kişisel bilgi içermediği kontrol edilir. En az bir görsel veya soru metni zorunlu. Öğrenci sınav, ders ve konu alanını seçer; nerede takıldığına dair açıklama isteğe bağlıdır. Zorluk alanı kaldırılır, çözüm ödülü seçilir.
3. Varsayılan anonim paylaşım veya güvenli topluluk takma adı seçimi. Bu seçim görünür önizlemeye yansır. Öğrenci paylaşımın diğer katılımcılara görüneceğini ve kişisel bilgi/telif ilkelerini görerek incelemeye gönderir.
4. Gönderim durumları Taslak, Yükleniyor, İncelemede, Yayınlandı, Düzeltme istendi, Reddedildi ve Geri çekildi. İncelemede olan içerik yalnız sahibine ve yetkili moderatöre görünür. Ağ kesilirse taslak ve aynı işlem kimliğiyle tekrar deneme, çift yayın oluşturmaz.
5. Kullanıcı yayın sonrası düzenleme yaparsa değişiklik ayrı incelemeden geçer. Soruyu anlamlı şekilde değiştirecek düzenlemede var olan çözümle uyuşma kontrol edilir ve önceki seçimi geri alma kuralı devreye girer.

### 3.3 Çözüm ekranı

- Soru ayrıntısı metin ve büyütülebilir orijinal görsel ile açılır. Alt bölümde çözümler. İlk gönderici tarafından seçilen çözüm üstte, ardından varsa akademik incelemesi yapılmış çözümler; diğerleri tarih/faydalılık filtresiyle erişilir.
- Çözüm ekle → metin, el yazısı fotoğrafı veya görsel açıklama. Görselin kısa metinsel açıklaması istenir. Aynı gönderim için ağ tekrarı tek çözüm oluşturur. Çözüm yayına girmeden moderasyon aşamasından geçer.
- Diğer öğrencilerden çözümün “Faydalı” bulunması, tekil beğeni, kaydetme ve bildirme mümkündür. İçerik etiketi “Topluluk çözümü”. Soru sahibinin “En iyi çözüm” seçimi ve yetkili akademik moderatörün “Doğrulandı” kararı ayrı görünür. Genel içerik moderasyonundan geçmek akademik doğrulama anlamına gelmez.
- Soru sahibi bir adet onaylanmış, kendisine ait olmayan çözümü en iyi olarak seçebilir. Değiştirip geri alabilir. Geçersiz kılınan, geri çekilen veya kaldırılan en iyi çözüm otomatik olarak seçimden düşer. Başka yayımlanmış çözüm varsa “Çözüm önerildi”, yoksa “Çözüm bekliyor” olur. İçerik sahibi çözümü onaylamadıkça soru “Çözüldü” olmaz.

### 3.4 Katkı profili

Kendi profilinde üst kısımda toplam kullanılabilir çözücü puanı, paylaşılan soru, yapılmış çözüm, faydalı oy ve en iyi çözüm sayısı. Aşağıda rozetler, derslere göre onaylanmış katkı dağılımı, kendi sorularım/çözümlerim ve kayıtlı içerikler. Başkalarına açık profil yalnız takma adla paylaşmayı seçen üyeler için güvenli ve çok sınırlı tutulur. Anonim katkı başka öğrencinin profilinde veya çözüm listesinde kişiye bağlanmaz. Arkadaşlık bağlantıları karşılıklı istek kabulüyle kurulur. Haftalık ve aylık sıralama yalnız yetkili topluluk üyelerine sunulur. Kullanıcı adını aramaya açan ve katkı görünürlüğünü topluluğa açan üyelerin takma adla yayımlanmış görünür çözüm ödülleri sıralanır. Kişi kendi özel sırasını ve toplamını da görebilir.


### 3.5 Onaylanan hibrit akış ve soru puanları

Önizlemede onaylanan tasarım gerçek `/anasayfa` ve `/topluluk` akışına bağlandı. Soru kartında metin önce okunur; fotoğraf metne eşlik ediyorsa büyütülebilir küçük ek dosya, yalnız fotoğraf varsa geniş görsel kullanılır. Mevcut özel medya ve yayın inceleme hattı kullanılır.

Üyelerin başlangıç bakiyesi 60 soru puanıdır. Yeni soruda 5, 10, 15, 20, 30 veya 50 puan ayrılır. Ödül başka bir aktif öğrencinin ilk yayınlanan çözümüne atomik ve bir kez aktarılır. Ödül verilmeden soru geri çekildiğinde veya reddedildiğinde ayrılan tutar iade edilir. Önceden paylaşılmış soruların ödülü sıfırdır. Katkı XP'si ayrı kalır. Kişinin toplam kazanılan puanı 0 / 50 / 150 / 400 / 1000 eşiklerinde seviyesini belirler. Harcanabilir bakiye ve anonim kazanımlar sahibine özeldir. Görünür katkıların haftalık (son 7 gün) ve aylık (son 30 gün) sıralaması, profil ilerlemesi, rozetleri ve çözüm geçmişi gerçek kayıtlardan hesaplanır.

Eklemeli `supabase/migration_community_points.sql`, temel, sosyal, pilot ve otomatik katılım geçişlerinin ardından uygulanır. `npm run test:topluluk` yerel kabulünde bakiye, tekil ödül, iade, filtre, gizlilik ve sıralama denetlenir. Canlı şemaya uygulanması ve yayın ayrıca onay gerektirir.

## 4. Supabase veri mimarisi

Yetkili kaynak tabloları mevcut öğrenci kayıtlarının yanına yeni ve eklemeli SQL geçişiyle hazırlanır. Tablo adları aşağıdaki öneridir, kesin şema uygulama aşamasında doğrulanır. `community_private` şeması Data API ve tarayıcı rollerine açık olmaz. `public` şemada sunulacak veriler, aşağıdaki izinli alan projeksiyonları (filtrelenmiş okuma kayıtları) ve dar işlevlerden ibaret olur.

| Özel tablo / varlık | Önemli alan ve ilişkiler |
|---|---|
| `membership` ve `aliases` | `account_id` → mevcut Auth/profil, katılım/kurallar/izin kaydı, onaylı öğrenci takma adı, durum, sınıfın topluluğa görünür karşılığı. Takma ad benzersiz, e-posta/ad soyad/telefon saklanmaz. |
| `questions` | Rastgele topluluk `id`, özel `author_id`, ders/konu/bağlam kimliği, sınıf kategorisi, metin/açıklama, anonimlik seçimi, oluşturma/görünür yayın tarihi, moderasyon durumu, içerik revizyonu. Özel kaynak soru ilişkisi ayrıca sahibine özel tutulur. |
| `solutions` | `id`, `question_id`, özel `author_id`, çözüm metni/görsel açıklaması, revizyonu ve moderasyon durumu. Küçük görsel referansı ilişkili medya kaydından gelir. |
| `accepted_solutions` | `question_id` tekil, `solution_id` aynı sorudaki geçerli çözüm, seçen hesap ve zaman. Ayrı `content_verifications` çözüm revizyonu, akademik moderatör kararı ve gerekçe. |
| `question_reactions`, `solution_votes` | `(target_id, actor_id)` tekil. Kendi içeriğine oy verilemez. İşlem geri alınabilir. Oy atanların gerçek veya anonim kişi listesi paylaşılmaz. |
| `saved_items` | `(owner_id, item_type, item_id)` tekil, özel kaydetme listesi. |
| `media_uploads` | Rastgele nesne anahtarı, yükleme makbuzu, aktör, bağlantılı soru/çözüm ve revizyon, boyutlar, MIME, hash, yükleme/temizleme/yayın durumu. |
| `reports`, `blocks` | Bildiren, hedef içerik/hesap, neden, durum ve özel ayrıntı. Engeller `(blocker_id, blocked_id)` tekil. Bildiren öğrenci kimliği hedefe gösterilmez. |
| `moderators`, `moderation_actions` | Ayrı yetki kaydı, içerik ve akademik inceleme izinleri, hedef/revizyon, işlem, süre, gerekçe, tarih. Denetim izi erişimi sınırlı ve kayıtlı. |
| `xp_rules`, `xp_events`, `badges` | Sürümlü değiştirilebilir kurallar, kaynak işlem/revizyon, katkı alan, artı/eksi hareket, biricik olay anahtarı, rozet tanımı ve hak ediş. Özel hesap sahibine ait toplam ve ders dağılımı türetilir. |
| `action_receipts`, `limits`, `feature_flags` | Tekrarsız istemci işlem kimliği ve sonuç, zaman pencereli kota/şüpheli etkileşim sayaçları, izin verilen pilot hesaplar, okuma/yazma durdurma kapıları. |
| `notebook_links` | Özel hesap, çözüm kimliği/revizyonu, kullanıcının defter ve sayfa başvurusu, tekil aktarım işlemi. Topluluk tarafı bu kişisel defter kayıtlarına erişemez. |

### İşlemler ve tutarlılık

- Öğrenci kimliğini doğrulanmış Supabase Auth oturumu belirler. İstemciden gelen sahip, rol, XP, moderasyon/onay durumu değerleri yetkili kabul edilmez.
- Soru oluşturma, güncelleme, çözüm gönderme, oy/kaydetme, kabul edilen çözümü değiştirme, engelleme, raporlama ve moderasyon için dar yetkili sunucu yolu ve PostgreSQL işlemi (RPC) kullanılır. İstek kimliği ve veri özeti aynı işlemin tekrarını güvenli hale getirir. İstemcinin doğrudan sayaçları veya özel tabloları güncelleme hakkı olmaz.
- Topluluk durumları kaynaklardan türetilir. `Çözüm bekliyor` için etkin çözüm sayısı 0, `Çözüm önerildi` için etkin çözüm sayısı ≥1 ve en iyi seçim yok, `Çözüldü` için etkin en iyi seçim var. Aynı anda gelen seçimler satır kilidi ve tekil kısıtla tutarlı olur.
- Moderasyon durumu taslak/yükleniyor/incelemede/yayınlandı/gizlendi/reddedildi/geri çekildi akışıdır. Öğrenme durumundan bağımsızdır. Bir çözümün gizlenmesi, sayacı, seçimi ve XP hareketlerini aynı işlemde yeniden değerlendirir.
- Okuma şekli sayfalı, sunucuda filtreli sorgular. Her görünür kayıt döndürülecek alanlar beyaz listesine tabidir. İçerik sahibi için `is_mine` gibi oturuma özel işaretler, anonim gönderiler için bağlantısız yazar etiketi ve engelleme işlemi için rastgele içerik kimliği kullanılır.
- Önerilen indeksler yayın durumu/tarih/id, ders/konu/bağlam/tarih, çözümlerde soru ve görünür durum, oy/kayıt tekil anahtarları, blok çiftleri, rapor kuyruğu ve katkı olayları. Sıralama imleci tarih+id üzerinden kararlı devam eder. Popüler sıralama için zaman dilimine göre hesaplanan sayaçlar ve kararlı sıralama anahtarı.
- Fotoğraf yükleme, hazırlama ve yayın birbirinden ayrı durumlarla yönetilir. Dosya ve SQL tek işlemle güncellenemediğinden işlem makbuzu, tekrar deneme, süre aşımı ve yetim dosya temizliği ile tamamlanır. Yayınlanmış içerik yarım dosya göstermez.

## 5. Çözücü puanı ve rozet sözleşmesi

| Katkı | Önerilen puan | Hak ediş |
|---|---:|---|
| Çözüm paylaşma | 3 XP | İlk moderasyon kabulünden sonra, çözüm başına bir kez |
| Çözüm faydalı bulununca | 2 XP | Başka bir etkin hesabın benzersiz geçerli oyu başına |
| En iyi çözüm | 15 XP | Bir soru için tek etkin en iyi çözüm |
| Akademik moderatör doğrulaması | 20 XP | Yetkili kişi tarafından incelenen etkin çözüm revizyonu başına tek geçerli doğrulama hakkı |

Puanlar farklı hak edişler için birlikte birikebilir. Örneğin çözüm onaylandı, iki kişi faydalı buldu, en iyi seçildi ve akademik olarak doğrulandıysa 3 + 4 + 15 + 20 = **42 XP**. Beğeninin geri alınması ilgili 2 XP'yi, seçimin değişmesi önceki 15 XP'yi ters hareketle geri alır. İçerik kaldırma, sahte oy, akademik doğrulamanın geçersizleşmesi ve çözüm revizyonu ilgili hakları yeniden değerlendirir. Olay kaydı silinmeden gerekçeli eksi hareket kullanılır. Kural değişiklikleri sürümlenir, geçmiş puan değişimi ancak ayrı ve kontrollü bir karar ile uygulanır.

İlk pilot için önerilen kötüye kullanım sınırları (ayarlanabilir)

- E-posta doğrulanmış ve katılımı yetkilendirilmiş gerçek hesap, pilot daveti. Yeni hesabın ilk katkıları insan incelemesinde kalır. Sınıf bilgisi yaş kanıtı sayılmaz.
- Bir öğrenci günde en fazla 3 soru, 5 çözüm, 20 faydalı oy verebilir. Aynı soruya 1 etkin çözüm, gerektiğinde revizyon. Her çözüm başına 10 puan kazandıran faydalı oy ve aynı iki hesap arasında günde en fazla 2 puan kazandıran oy önerilir. Kotalar aşılınca geçerli faydalılık oyu görülebilir, XP üretilmez. Raporlama için ayrı, gerçek güvenlik bildirimlerini engellemeyen kötüye kullanım kontrolü kullanılır.
- Kendi gönderisini beğenme, kendi çözümüne oy verme, kendi çözümünü en iyi seçme ve moderatörün kendi içeriğini akademik olarak doğrulaması sunucuda engellenir.
- Normalize metin/görsel hash ile tekrar şüphesi, kısa zaman aralığındaki karşılıklı oy halkaları ve hesap yaşı gibi sınırlı sinyallerle XP'yi incelemeye almak. Ortak cihaz/IP tek başına suçlama nedeni olmaz. Kimlik/cihaz parmak izi veri toplamasına gerek duyulmaz.
- Puan ve rozet yalnız kabul edilmiş geçerli hareketlerden türetilir. Puan para veya akademik not yerine kullanılmaz. Rozetlerin koşulu bozulursa durum kayıttan yeniden hesaplanır.

| Rozet | Önerilen başlangıç koşulu |
|---|---|
| İlk Çözüm | 1 yayınlanmış çözüm |
| Yardımsever Öğrenci | 10 yayınlanmış çözüm ve 5 farklı geçerli faydalı oy sahibi |
| Matematik Ustası | Matematikte 20 çözüm ve 5 en iyi seçim |
| Fizik Uzmanı | Fizikte 15 çözüm ve 5 en iyi seçim |
| Biyoloji Meraklısı | Biyolojide 10 çözüm ve 3 en iyi seçim |
| 50 Faydalı Çözüm | En az bir geçerli faydalı oyu olan 50 farklı çözüm |
| Topluluk Yıldızı | 100 geçerli XP, 10 farklı öğrenciye katkı, açık kötüye kullanım yaptırımı yok |
| Düzenli Katılımcı | Son 30 gün içinde 7 farklı günde onaylanmış katkı |

“Usta” ve “Uzman” rozetleri topluluğa yapılan katkıyı ifade eder. Profilde “Katkı rozetleri” başlığı ve koşulları görünür olur. Ölçülmüş ders yeterliliği iddiası taşımaz.

## 6. Mevcut DRKOÇ alanları ile bağlantı

| Öğrenci akışı | Veri ve ürün davranışı |
|---|---|
| Sorunlu Sorular → Toplulukta paylaş | Yalnız öğrencinin kendi yazdığı özel soru için eylem. Öğrenci seçilen metin ve görseli, ders/konuyu ve görünür kimliği önizler. Yeni topluluk sorusu ayrı kimlikle oluşturulur. Öğretmen yanıtı, öğretmen notu, özel dosya yolu, öğrenci kimliği ve geçmiş kayıt bağlantısı aktarılmaz. Öğretmenden gelen sorular ilk sürümde ancak yetki ve içerik paylaşım hakkı teyit edilmiş yeni bağımsız içerik olarak kullanılabilir. Tekrar paylaşım idempotent makbuzla korunur. |
| Topluluk çözüm durumu → Sorunlu Sorular | İzin sahibi özel soru yanında “Toplulukta 2 çözüm önerildi” benzeri bağlantı görebilir. Özel öğretmen yanıtı ve “Çözüldü” durumu kendi yetkili kaynağında kalır. Öğrenci kendi kararıyla mevcut özel soru akışını tamamlar. |
| Çözüm → Defterime kaydet | Çözümün güvenli, revizyonlu kaynak başvurusunu seçili veya yeni deftere ekle. Öğrenci kendi sayfasına not alabilir. Kaynak açılırken görünürlük tekrar denetlenir. Kaynak kaldırılırsa erişim kesilir, kişisel not ve sayfa korunur. İlk sürümde topluluk çözüm görseli ve ham içerik otomatik olarak kalıcı çevrimdışı kopyaya yazılmaz. Çevrimdışında kişisel not ve kaynak başlığı görünür. Defter belge sürümü, yerel eşitleme ve eski kaynak türleri korunur. |
| Topluluk → Günlük Çalışma Takibi | “Bu konu üzerinde çalıştım” ile mevcut çalışma kayıt formuna ders/konu ön seçimli geçiş. Süre ve doğru/yanlış/boş öğrenci beyanıyla kaydedilir. Görüntüleme, beğenme, çözüm yazma ya da XP otomatik soru çözme sayacını artırmaz. |
| Analiz → İlgili sorular | Konu satırından ilgili topluluk sorularına geçiş. Öğrencinin neti, başarı oranı ve özel analiz bilgisi paylaşılmaz. Bana uygun filtresi yalnız oturum sahibinin bağlamından yararlanır. |
| Profil → Topluluk | Kişisel katkı özeti, rozetler, kaydedilenler, gönderimlerim, anonimlik/engeller ve katılım ayarları. Akademik profil ve mevcut hesap/özel ders erişimi yerinde kalır. |

Öğrenme hafızası için ilk kayıt sınıflandırması sosyal gönderim/çözüm/bildirim/oy = katkı ve bağlam, sosyal doğrulama = içeriğin incelenme durumu. Bunlar ustalık ölçümü değildir. Öğrencinin açıkça kaydettiği günlük çalışma mevcut akademik sözleşmesi üzerinden öğrenci beyanı olarak gelir. Yeni kaynak sicili ve rota kapsamı ileride genişletilecekse ilgili sözleşmeye göre sürümlendirilir. AI Koç bu geliştirme için açılmaz.

## 7. Güvenlik, anonimlik ve moderasyon

### 7.1 Erişim matrisi

| Aktör | Yayınlanmış topluluk içeriği | Kendi içeriği / oy / kayıt | Diğer özel hesap bilgisi | Moderasyon |
|---|---|---|---|---|
| Oturumsuz veya katılım izni olmayan | Hayır | Hayır | Hayır | Hayır |
| Yetkili öğrenci | Evet, engel ve görünürlük sınırı dahilinde | Evet, sahiplik ve kota sınırı | Hayır | Bildir ve engelle |
| İçerik sahibi | Kendi taslak/reddedilen ve yayınlanan içerikleri | Kendi soru/çözüm revizyonu, en iyi çözüm seçimi | Çözenin güvenli etiketi | Bildir ve geri çek |
| Öğretmen/veli | Mevcut yetkili özel ders/veli alanları | Toplulukta öğrenci adına eylem yok | Sadece mevcut ilişki izinleri | Topluluk yetkisi ayrıca verilirse |
| İçerik moderatörü | Atanan kuyruk ve raporlar | Moderasyon kararı ve gerekçe | Gerekli özel hesap kimliği, olay bazlı denetimli | Onayla, düzeltme iste, gizle, yaptırım, itiraz |
| Akademik moderatör | Onaylı içerik ve inceleme kuyruğu | Çözüm revizyonu için akademik karar | Yalnız görev için gerekli alanlar | Akademik doğrula/geri al |
| Yetkili yönetici | Kısıtlı yönetim paneli | Yetki atama ve acil durdurma | Gerekçeli, denetlenebilir erişim | Yetki ve olay denetimi |

- Katılım ve moderasyon rolleri sunucuda doğrulanır, özel tablolardaki gerçek hesap eşleşmesine tarayıcıdan doğrudan erişilemez. Yönetici hesabı için çok faktörlü kimlik doğrulama ve işlem günlüğü planlanır.
- Dışarıdaki URL, Storage yolu, hata mesajı, API ilişkileri, toplu kayıt, sayaç, oy veren listesi ve anonim içeriğe katkı profili üzerinden gerçek hesap kimliği sızdırılmaz. Anonim soru ve çözümler için öğrenci arası sabit izlenebilir kişi anahtarı gösterilmez. Engelleme isteği görünür içerik kimliği üzerinden sunucuda özel hesaba çözülür.
- Topluluk tablolarında RLS (satır düzeyinde erişim güvenliği), asgari SQL izinleri, özel şema ve sunucu taraflı sahiplik kontrolü beraber kullanılır. Özel şema içindeki yetkili işlevlerin arama yolu sabitlenir, varsayılan fonksiyon çalıştırma izinleri kaldırılır. Dışarıya açılan dar okuma/yazma sınırı, çağıranın oturumunu kontrol eder ve yalnız tanımlı alanları döndürür. İzinli görünüm varsa çağıranın yetkisini ve RLS'yi devralması veya doğrudan erişime kapatılması zorunlu. Güvenlik anahtarı istemciye gitmez. [Supabase RLS rehberi](https://supabase.com/docs/guides/database/postgres/row-level-security)
- Öğrenciyi engelleme her iki yönde akış, ayrıntı, çözümler, oy, bildirim ve yeni medya erişimi seviyesinde uygulanır. Öğrencinin kimliğini ifşa etmeden engeli kaldırabileceği liste olur. Rapor ve moderasyon denetimi için özel gerekli kayıt korunur. Paylaşım veya medya erişimi doğrudan API ile denense bile aynı kural geçerlidir.
- Uygunsuz içerik nedenleri kişisel bilgi, istismar/güvenlik, zorbalık/taciz, cinsel/şiddet içeriği, spam, telif, yanlış/tehlikeli akademik açıklama. Çözüm ve soru için rapor ve kullanıcı engelleme ayrı eylemler. Güvenlik açısından acil raporda geçici gizleme ve yetkili moderatör öncelikli incelemesi. Bildirim kitlesinin gerçek kimlikleri birbirine açılmaz.

### 7.2 Görsel yükleme ve teslim

| Sınır | İlk aşama önerisi |
|---|---|
| Adet | Soru başına en fazla 1, çözüm başına en fazla 2 görsel. Ürün kullanım verisine göre ayarlanır. |
| Giriş dosyası | Kamera/galeriden en çok 10 MB, JPG/PNG/WebP, destekleniyorsa HEIC güvenli biçimde dönüştürülür. Destek yoksa anlaşılır alternatif. |
| Sunucu kabulü | Dosya başına ≤2 MB, en uzun kenar ≤2000 px, piksel sayısı sınırlı. Dosya uzantısı ve gerçek içerik türü doğrulanır, çözümlenir ve yeniden kodlanır. SVG/HTML/dış bağlantı/hareketli dosya kabul edilmez. |
| Ortalama hedef | Yaklaşık 350 kB okunaklı tam görsel ve 80 kB küçük görsel. Okunabilirlik ve matematik/diagram ayrıntısı cihazda sınanır. |
| Dosya erişimi | Ayrı özel `community-uploads` ve `community-media` kovaları. Rastgele nesne adları, kullanıcı UUID'si veya gerçek kimlik yolu bulunmaz. |

Kamera çıktısından EXIF ve konum gibi dosya üst bilgileri yeniden kodlamayla çıkarılır. Metin ve görselde ad, okul, telefon, sosyal medya adresi, yüz ve kimlik bilgisi paylaşılmaması istenir. Metin alanlarında güvenli, düz metin gösterimi ve kişisel bilgi desen kontrolü uygulanır. Kullanıcı ham dosyayı karantina kovasına yalnız kendisine ayrılan kısa süreli yükleme hakkıyla gönderir. Sunucu gerçekten alınan dosyayı boyut, tür, piksel ve sahiplik açısından kontrol edip hazır sürümleri üretir. İşlem üst sınırı ve dosya açma denetimi ile kaynak tüketimi kontrol edilir. Pilot moderatörü yayın öncesi görseldeki kişisel/uygunsuz bilgiyi mutlaka inceler. Yalnız tarayıcı doğrulamasına güvenilmez.

Medya okuma isteği içerik kimliği üzerinden sunucuda yetkilendirilir ve yalnız onaylı sürüm için yaklaşık 60 saniyelik imzalı adres verilir. İstemciye Storage nesne listesini ve sahibi alanını okuma yetkisi verilmez. Görünürlük, engel ve katılım her yeni erişimde denetlenir. Daha önceden oluşturulmuş imzalı adres süre sonuna kadar kullanılabilir. Acil kaldırmada dosyanın sunulan nesne yolu değişir veya kaldırılır, özel inceleme kopyası koruma politikasıyla yönetilir. Kullanıcının cihazına daha önce indirilmiş görüntüyü teknik olarak geri toplamak mümkün değildir. Oturum/hesap değişiminde geçici URL ve veri önbelleği temizlenir. [Supabase özel kova ve RLS](https://supabase.com/docs/guides/storage/security/access-control) · [İmzalı URL davranışı](https://supabase.com/docs/guides/storage/serving/downloads)

Soru ve çözüm görseli için küçük resim önceden hazırlanır. Supabase ücretli anlık görsel dönüşümü gerekmez. Düzenli temizlik önerisi yüklenemeden kalan ham dosyalar 24 saat, reddedilen geçici medya inceleme ve itiraz süresi sonrası, yayımlanan medya kullanıcı/ürün saklama politikası boyunca. Kesin süreler hukuki ve ürün kararı ile tanımlanır. Eski kişisel soru görsellerine toplu işlem uygulanmaz.

### 7.3 Moderatör paneli ve işleyiş

| Panel | Görünüm ve eylem |
|---|---|
| İnceleme kuyruğu | Tarih, risk nedeni, soru/çözüm görseli ve metin, yeni düzenleme, sıra. Onayla / Düzeltme iste / Reddet. |
| Bildirim kuyruğu | Öncelik, kategori, tekrarlar, içerik geçmişi, gerekçeli karar. Gizle, geri aç, incelemeye al. |
| Hesap işlemleri | Yalnız gerekli hesap bağlantısı, önceki yaptırım ve şüpheli katkı kaydı. Geçici yazma engeli veya topluluk erişimini askıya alma. Öğrenci takip hesabına müdahale edilmez. |
| Akademik doğrulama | Yetkin moderatörün belirli çözüm revizyonunu matematiksel/pedagojik açıdan incelemesi. “Doğrulandı” rozetini verme/geri alma. |
| Denetim ve kapasite | İncelemede bekleyen süre, acil raporlar, karar ve itiraz geçmişi, katkı işlemleri ve kullanım bütçe göstergeleri. |

Önerilen pilot yaklaşımı her yeni soru ve çözümün yayın öncesi insan kontrolünden geçmesi. Bu, ücretli AI moderasyonuna gereksinim duymadan kontrollü başlangıç sağlar. İlk sürümde moderasyon bekleniyorsa kullanıcı açıkça bilgilendirilir. Topluluğun kullanım saatleri, moderatör sorumlusu, acil durum iletişim yolu, itiraz ve hedef yanıt süreleri yayından önce kararlaştırılır. Ölçek büyüdükçe denetlenmiş düşük riskli akış, otomatik kural filtreleri ve insan moderasyonu kapasitesi ayrı ölçülür. Yanlış bildirim/taciz girişimleri itiraza açık olmalıdır.

### 7.4 Çocukların kişisel verileri ve mağazalara hazırlık

- Çocuklar için görünür takma ad, anonim varsayılan, yüz/avatar fotoğrafı yerine nötr simge. Kurallar kabul edilirken diğer öğrencilerle paylaşım kapsamı sade dille gösterilir. Sınıf kategorisinin paylaşım amacı ve mahremiyet etkisi değerlendirilir. Öğrenciye ait okul, konum, telefon, e-posta, gerçek ad ve ayrıntılı akademik sonuçlar topluluk profiline alınmaz. Üründe seçilen çalışma başarımları yalnız öğrencinin bağımsız görünürlük izniyle üç özet değer ve rozet olarak paylaşılır.
- Mevcut öğretmen/veli ilişkileri topluluğun katılım/izin kaydına otomatik rıza olarak kullanılmaz. Öğrenci yaş grupları, uygun katılım şartı ve gerekli veli/onay doğrulaması yayın öncesinde belirlenir. Gizlilik metni, işleme amacı, saklama/itiraz/düzeltme/ihracat/silme talepleri ve veri sorumlusu iletişim bilgisi hazırlanır. Frankfurt'taki mevcut Supabase altyapısı için yurtdışına aktarım şartları güncel KVKK düzeniyle değerlendirilir. Bu hukuki başlıklar için yayın öncesi uzman görüşü gerekir. [KVKK uygulama rehberi](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/MTY5MjZiZWNiNjQ3N2I.pdf)
- App Store ve Google Play kullanıcı içeriği gereksinimleri için filtreleme, içerik/kişi bildirme, engelleme, zamanında müdahale ve görünür iletişim kanalı ilk sürüme dahil edilir. Yaş derecelendirmesi ve çocuk güvenliği politikaları mağaza başvurusunda yeniden incelenir. [Apple 1.2](https://developer.apple.com/app-store/review/guidelines/) · [Google Play kullanıcı içeriği moderasyonu](https://support.google.com/googleplay/android-developer/answer/12923286?hl=en)
- Topluluk içinde kabul edilmiş arkadaşlar arasında özel metin mesajları, taraflara özel okundu bilgisi ve mesaj bildirimi ayrı sosyal erişim bayrağıyla açılabilir. Profilde kişisel iletişim bilgileri ve dış bağlantılar bulunmaz. Mevcut yetkili özel ders mesajı ve öğretmen paneli korunur. Engelleme, arkadaşlık ve sohbet erişimini birlikte kapatır.

## 8. Altyapı kapasitesi ve aylık maliyet

19 Aralık tarihli mevcut denetim Supabase Pro planını **25 USD + 5 USD vergi = 30 USD/ay**, 3 dönem içi aktif kullanıcı, yaklaşık 80 MB veri tabanı ve 0,242 GB dosya kullanımı, harcama sınırı açık olarak kaydetmişti. 20 Aralık'ta canlı fatura ve kullanım tekrar açılmadı. Tahmini hesap bu tarihli baz çizgisine dayanır.

20 Aralık 2026'da resmî Supabase dokümanlarından kontrol edilen Pro planı kullanım kotaları

| Kalem | Dahil | Aşım birim fiyatı (USD) |
|---|---:|---:|
| Depolanan dosya boyutu | 100 GB | 0,021 / GB-ay, fatura dönemi ortalaması |
| Önbelleksiz çıkış trafiği | 250 GB/ay | 0,09 / GB |
| Önbelleğe alınmış çıkış trafiği | Ayrı 250 GB/ay | 0,03 / GB |
| Aylık etkin Auth hesabı | 100.000 | 0,00325 / ek hesap |
| Veritabanı diski | Proje başına 8 GB | 0,125 / ilave GB-ay (ayrılmış disk) |
| Edge Functions çağrısı (kullanılırsa) | 2 milyon/ay | 2 / milyon |

[Supabase fatura ve kotalar](https://supabase.com/docs/guides/platform/billing-on-supabase) · [Çıkış trafiği hesabı](https://supabase.com/docs/guides/platform/manage-your-usage/egress) · [Depolama ortalama ölçümü](https://supabase.com/changelog/28339-moving-to-hourly-billing-for-storage-size)

### Kullanım varsayımı

Bu tablo **aylık aktif öğrenciler** içindir. Kullanım gerçekleşmiş ölçüm değildir, planlama senaryosudur. Ondalık GB, MB ve kB ile yaklaşık hesap yapılır. Öğrenci başına ayda 20 aktif gün, 1,2 soru, 1,8 çözüm. Soru gönderilerinin %70'i, çözümlerin %50'si birer görsel içerir. Görsel başına tam 350 kB + küçük 80 kB = 430 kB. Hesap 1,74 görsel/öğrenci/ay × 0,43 MB = 0,7482 MB yeni depolama/ay.

Akışta bir günde 12 soru görüntülenir. 12 × %70 × 80 kB = 672 kB küçük görsel trafiği. 2 tam soru görseli × 350 kB = 700 kB, bir çözüm açılışı × %50 × 350 kB = 175 kB, metin/metadata ve işlem yanıtı için 60 kB. Aktif günde 1,607 MB, ayda **32,14 MB/öğrenci**. Kullanıcı yüklemelerinin sunucu hazırlaması ve moderatör okumaları için ayrıca %15 trafik payı ayırmayı öneriyorum. Aşağıdaki temel tabloda bu ek pay hariç hesap ve %15 ek paylı hassasiyet ayrı gösterilmiştir. Görsellerin özel erişimli olması nedeniyle tabloda CDN isabeti varsayılmıyor, tüm çıkış trafiği önbelleksiz fiyatla değerlendirilmiştir. Var olan DRKOÇ modüllerinin aylık trafiği ve disk kullanımı ortak kotadan düşer.

| Aylık aktif öğrenci | Soru + çözüm / ay | Yeni dosya / ay | 12 ay sonunda dosya | Çıkış trafiği / ay | 1. ay tahmini ek trafik + dosya faturası | 12. ay aynı kullanımda ek trafik + dosya faturası |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 300 | 0,075 GB | 0,90 GB | 3,21 GB | $0 | $0 |
| 1.000 | 3.000 | 0,75 GB | 8,98 GB | 32,14 GB | $0 | $0 |
| 10.000 | 30.000 | 7,48 GB | 89,78 GB | 321,40 GB | $6,43 | $6,43 |
| 100.000 | 300.000 | 74,82 GB | 897,84 GB | 3.214 GB | $266,76 | $282,73 |

İlk ay depolama ortalama 37,41 GB (100 bin öğrenci) olduğundan 100 GB dahil kotanın altındadır. 12. ay ortalama depolama 860,43 GB, tahmini depolama aşımı 760,43 × 0,021 = 15,97 USD/ay. Trafik aşımı 3.214 − 250 = 2.964 GB × 0,09 = 266,76 USD/ay. 100.000'de aylık aktif öğrenci kotasının tamamı sosyal öğrencilerce tüketilir, mevcut öğretmen/veli ve ek aktif hesaplar da kota hesabına katılır. Hacmin yoğunlaşması halinde disk, işlem gücü ve destek gideri ayrıca ölçülür.

| Senaryo | 10.000 öğrenci ek trafik gideri | 100.000 öğrenci ek trafik gideri |
|---|---:|---:|
| Temel senaryo | $6,43 | $266,76 |
| Sunucu hazırlama/moderatör için %15 daha fazla trafik | $10,76 | $310,15 |
| Görsel tüketimi dahil toplam trafik 2 katına çıkarsa | $35,35 | $556,02 |

Pro taban ücreti ve mevcut kullanım dahil edilerek tahmini fatura ayrıca hesaplanır. Örneğin 1.000 aktif öğrenci senaryosu boş kota varsayımıyla mevcut Pro ücreti içinde kalabilir. 10.000 öğrencide temel tahmin 25 + 6,43 = **31,43 USD/ay vergi öncesi**. 100.000 öğrenci ilk ay 25 + 266,76 = **291,76 USD/ay vergi öncesi**. Aşım, ancak etkin faturalandırma koşulunda ücretlenir. Harcama sınırı açık kalır ve dahil kota dolarsa hizmet kısıtlanabileceği için bu rakamlar “otomatik ödeme onayı” anlamına gelmez.

Veritabanı için kaba başlangıç hesabı indeks, olay ve revizyon payıyla öğrenci/ay başına yaklaşık 20 kB büyüme. 100/1.000/10.000/100.000 öğrencide ayda 2/20/200/2.000 MB; aynı kullanım 12 ay devam ederse 24 MB/240 MB/2,4 GB/24 GB. Ayrılmış 8 GB disk ve mevcut veri ayrı ölçüler olduğundan disk eklentisi hesapları izleme sonucuyla netleşir. Gerçek tablo ve indeks boyutu sentetik yük denemesinde ölçülecek. Veritabanı yükü, örneğin 100.000 öğrencide günde ortalama 2 akış sayfası ve 20 aktif gün varsayımıyla ayda 4 milyon akış sayfası isteğidir. Yoğun saatlerdeki gerçek işlem/sorgu gecikmesi kapasite kararı için gerekli.

Aylık doğrudan AI API gideri **0 USD**. İnsan moderasyonu, varsa sunucu dosya hazırlama/kullanım, Vercel trafiği ve işlev süresi, e-posta teslimi, izleme, ek compute, DB/Storage yedekleme, mağaza hesapları ve vergi tabloya dahil değildir. Bunların mevcut kota ve ölçüm değerleri doğrulanmadığı için kesin toplam fatura vaadi verilmez. Ayrı CDN/ücretli görüntü dönüştürme, Realtime akış yayını, üçüncü taraf AI ve yeni sunucu aboneliği ilk pilotta gerekmiyor.

### Moderasyon maliyeti ve açılış kapasitesi

| Aylık etkin öğrenci | Günlük ortalama içerik | Her içerik 45 sn insan incelemesi varsayımı |
|---:|---:|---:|
| 100 | 10 | 7,5 dk/gün |
| 1.000 | 100 | 1,25 saat/gün |
| 10.000 | 1.000 | 12,5 saat/gün |
| 100.000 | 10.000 | 125 saat/gün |

Rapor, itiraz ve akademik doğrulama süreleri ayrıca eklenir. Küçük bir pilotun insan incelemesi yürütülebilir, 10.000 ve üzeri için güvenli işletim sorumluları ve süreç kapasitesi önceden kurulmalıdır. Aktif kullanım ölçümü artmadan insan veya teknik altyapı ölçeği satın alınmaz.

### Bütçe ve performans kontrolü

- Kotalar ortak Supabase organizasyonundan takip edilir. %60/%80/%90 trafik ve depolama eşiklerinde uyarı, yükleme/akış boyutunun kontrollü ayarı ve gerekirse yeni medya kabulünü durdurma. Var olan akademik özelliklerin kapasitesi korunur.
- Daha az alan seçen sayfalı sorgular, indeksli filtre ve blok sorguları, görünür küçük resimler, tekil kısa süreli medya yetkileri, aynı istekleri birleştirme ve kaydırma sürekliliği. Görsel açılana kadar tam boyut alınmaz, uzun akış bütün medyayı peşin yüklemez.
- 20, 100, 1.000 ve 10.000 öğrenci sentetik hacim ve yoğunluk testleri. Hedefler pilot cihazında ilk görünür akışın 4G benzetiminde p95 ≤2,5 sn, sayfalı sorguda p95 ≤400 ms, geçerli oy işlemi ≤800 ms, mobil yatay taşma yok. Bu hedefler kabul sırasında ölçülür. 100 bin ölçeği için ayrı yük testi ve kapasite eşiği.

## 9. Geliştirme aşamaları ve kabul kapıları

Tahminler bir geliştiricinin etkin iş günleri içindir. Ürün denemeleri, kullanıcı yanıtı, canlı güvenlik ve cihaz kabulü takvimi etkiler.

| Aşama | Öncelik / tahmin | Kapsam ve çıkış ölçütü |
|---|---|---|
| 0. Plan ve tasarım onayı | Kritik · tamamlandı, ürün sahibi onayladı | Mevcut mimari, ekranlar, veri modeli, maliyet ve moderasyon yaklaşımı. Bu doküman. |
| 1. Yerel güvenli temel | Kritik · 4–6 gün | Yeni özel şema ve RLS, katılım/anonimlik, pilot bayrağı, roller, görsel sınırları, geri dönüş ve sentetik çoklu hesap testleri. İki öğrenci, öğretmen, veli, yetkili moderatör ve oturumsuz kullanıcı senaryoları. |
| 2. Soru akışı ve paylaşım | Yüksek · 4–6 gün | Mevcut kabuk ve yeni mobil navigasyon, filtreler, fotoğraf/metin formu, yükleme ve yayın durumları. 320/390/768/1440 px, açık/koyu tema, erişilebilir etkileşim ve hata durumları. |
| 3. Çözümler ve kaydetme | Yüksek · 3–4 gün | Metin/fotoğraf çözümü, faydalı oy, en iyi seçim ve durumlar, bildirim/engelleme, kaydedilenler. Yarış, geri alma ve tekrar gönderim testleri. |
| 4. Güvenli moderasyon, XP ve profil | Kritik · 4–6 gün | Rapor/engel, inceleme/yaptırım/itiraz, akademik doğrulama, sürümlü XP hareketi ve rozet hesabı. Moderatör paneli tamamlanmadan pilot yayın açılmaz. |
| 5. Mevcut modüllerle bağlantı | Yüksek · 3–5 gün | Sorunlu Sorular'dan seçilerek paylaşım, Çalışmalarım ve analiz geçişi, özel defter bağlantısı. Kaynakları ve eski kayıtları koruma, canlı defter eksikliği için ayrı geçiş provası. |
| 6. Sertleştirme ve onaylı pilot | Kritik · 4–7 aktif iş günü + gerçek pilot gözlemi | Yerel PostgreSQL/RLS, çoklu bağlantı yarışı, büyük dosya/bozuk dosya, XSS, anonim kimlik sızıntısı, engelli kullanıcı, maliyet ve mobil cihaz testi. Yetkili ayrı deneme ortamı, yedek/geri dönüş, küçük davetli gerçek pilot ve sonuç raporu. |
| 7. Mobil paket ve kontrollü genişleme | Sonraki ürün kararı | Mobil web sonuçlarına göre PWA devamı, Capacitor veya React Native/Expo karşılaştırması. Mağaza koşulları, yaş/katılım gereksinimi ve moderasyon kapasitesi kabulü. Ayrı yayın onayı. |

İlk altı geliştirme adımının (1–6) toplam tahmini **22–34 etkin iş günü**. Küçük prototip, yerel işlev kabulü ve pilot açılışı ayrı gözlemlenebilir sonuçlardır. Önerilen pilot 20–50 davetli öğrenci, standart sınıf/konu filtreleri ve yayın öncesi moderasyon. Kapsam daha sonra ölçülen kalite ve kapasiteyle genişletilir.

### Test ve geçiş kabulü

- Her özel veri sınırı için izinli ve izinsiz SELECT/INSERT/UPDATE/DELETE, RPC, imzalı medya, doğrudan Storage, tahmin edilen nesne kimliği, engellenen hesap, askıya alınmış hesap ve API'deki kimlik alanı testleri. Anonim post paylaşıldığında diğer öğrenci yalnız güvenli gösterim alanlarını görür. Öğretmen rolü tek başına topluluk moderasyon yetkisi vermez.
- Eşzamanlı oy/oy geri alma, en iyi çözüm değişimi, revizyon/rapor yarışları, çift istek, kota taşması, yeniden deneme, hatalı dosya ve yeniden işleme gerçek izole PostgreSQL ile denenir. XP toplamı olay hareketlerinden tekrar üretildiğinde aynı çıkmalı.
- Eski kaynak soruları ve öğretmen/veli erişimleri, günlük kayıtlar, genel/branş denemeleri, yerel/bulut defterler, mevcut özel ders bildirimleri ve kapalı AI uçları regresyon testleri ile doğrulanmalı. `npm run test:asama-1` kapsamı yeni öğrenci açılış seçimine göre bilinçli güncellenmeli. İlk ürünün çalışan modülleri için mevcut testler çalışmaya devam etmeli.
- Pilot verisi ayrı kontrollü hesaplarla çalışılır. Canlı şema kurulumu, üretim erişim yetkisi ve yayın için planın onayından ayrı yetki alınır. Canlı şema önce salt okunur doğrulanır, onaylı eklemeli SQL önce sentetik/izole ortamda denenir, güncel veri ve özel medya geri kazanım adımları hazırlanır. Mevcut öğrencilerin eski `questions` tablosu otomatik topluluğa aktarılmaz.
- Topluluk kapatılınca sunucu okuma/yazma ve medya izinleri kesilir, mevcut ana sayfa ve çalışma sekmeleri erişilir kalır. Topluluk verisi korunur, otomatik tablo düşürme veya öğrenci verisi silme işlemi yapılmaz. Üretim yayınında yetkili masaüstü `main`, temiz çalışma ağacı, `npm run yayin:dogrula` ve normal GitHub push → Vercel zinciri kullanılır.

## 10. Ürün sahibinin onayına sunulan öneriler

1. Ana Sayfa sosyal soru akışı, mevcut çalışma özeti “Çalışmalarım” altında. Pilot hesabı dışında mevcut deneyim devam eder.
2. Sosyal kimlik varsayılan anonim, alternatif olarak onaylı takma ad. İlk pilot 20–50 davetli öğrenci ve yayın öncesi insan moderasyonu.
3. XP değerleri 3/2/15/20, rozet eşikleri ve kötüye kullanım sınırları Bölüm 5'teki öneriyle başlar. Öğrencinin akademik analizi ayrı hesaplanır.
4. Defterde güvenli, revizyonlu çözüm başvurusu ve kişisel not. Özel arşivden topluluğa açık paylaşım önizlemeyle yapılır.
5. Mevcut Pro planı ve harcama sınırı ile ilerleme, ölçülmüş kapasite gerekmeden yeni ücretli kaynak açmama.
6. Önce yerel web temeli, gerçek cihaz kabulü ve kontrollü pilot. Daha büyük genel açılış veya mağaza kararı ayrı.

Bu planın kabulü ile önerilen yerel geliştirme aşamaları başladı. Canlı veritabanında değişiklik, ücretli servis etkinleştirme veya üretim yayını için ayrıca ürün sahibinin onayı gerekir. İlk planlama oturumundan sonra yeni etkileşimli yerel tasarım, ilgili tasarım standardı ve başlangıç veri katmanı geliştirildi. SQL yalnız geçici yerel PostgreSQL ortamında uygulandı. Canlı öğrenci verilerine erişilmedi ve üretim yayını yapılmadı.
