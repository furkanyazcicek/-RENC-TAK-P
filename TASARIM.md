# Dr. Koç arayüzü

## Yerel önizleme

ZIP dosyasını çıkarın. Node.js 24 LTS (24.12 veya daha yeni bir 24.x sürümü) kurulu bir bilgisayarda, `package.json` dosyasının bulunduğu klasörü terminalde açıp iki komutu sırayla çalıştırın. İlk komut paketleri indirmek için internet bağlantısı kullanır.

```sh
npm ci
npm run dev
```

Terminaldeki yerel adresi açın. Ana sayfada ders seçebilir, soruları arayabilir ve cevapları inceleyebilirsiniz. Topluluk ve defterin örnek içeriklerle çalışan sürümleri yalnızca geliştirme sunucusunda açılır.

- `/` dersler, arama, soru akışı ve örnek çözüm sıralaması
- `/mobil.html` ana sayfanın telefon çerçevesinde çalışan yerel önizlemesi. Örneğin, geliştirme sunucusu `http://localhost:5173/` adresinde açıldıysa `http://localhost:5173/mobil.html` adresine gidin.
- `/login` ve `/register` giriş ve kayıt
- `/topluluk-onizleme` örnek profil, soru ve yanıtlar
- `/defterim-onizleme` örnek defter ve çizim alanı

Mobil alt menüde soldan sağa ana sayfa, arama, soru sorma, çözüm sıralaması ve kaydedilenler bulunur. Ortadaki + düğmesi soru formunu açar. Aramada yazılı metin varsa forma taşınır.

Üst çubuktaki ay veya güneş simgesiyle açık ve koyu mod arasında geçiş yapabilirsiniz. Ana sayfa, giriş, kayıt, öğrenci paneli ve defter aynı tarayıcıdaki tema tercihini kullanır.

Ana sayfadaki kişi ve sorular örnektir. Kaydedilen örnek sorular aynı tarayıcıda kalır. Öğrencinin yazdığı soru aynı sekmede oturum açmaya geçince taslak olarak korunur. Yayımlamayı öğrenci yapar.

Projenin gerçek oturum ve veri bağlantıları korunmuştur. Özel bir `.env` dosyası verilmezse `src/lib/supabaseClient.js` içindeki mevcut Supabase adresi ve tarayıcıya açık istemci anahtarı kullanılır. Giriş, kayıt ve şifre sıfırlama işlemleri mevcut hizmete istek gönderebilir. Canlı veriyle işlem yapmak istemiyorsanız örnek ekranları kullanın. Sunucuya ait gizli ortam ayarları ve veritabanı yedekleri pakete dahil edilmedi.

## Kontrol

```sh
npm run test:anasayfa
npm run test:topluluk
npm run test:defter
npm run build
```

Yeni görseller `public/images/deniz/` klasöründe, üretim istemleri `docs/GORSEL_ISTEMLERI.md` dosyasında. Tema değişkenleri `src/index.css` içinde. Görsel değişiklikleri kendi dalınızda inceleyin. Bu çalışma yerel önizleme için hazırlandı ve yayımlanmadı.
