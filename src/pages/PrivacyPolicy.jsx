import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from '../components/ui/ArtIcon.js'
import { Logo } from '../components/ui'
import '../styles/gizlilik.css'

/**
 * Gizlilik Politikası — HERKESE AÇIK sayfa (/gizlilik).
 *
 * Giriş gerektirmez ve gerektirmemeli: Google Play ile App Store, mağaza
 * kaydında erişilebilir bir gizlilik politikası URL'i ZORUNLU tutuyor ve
 * inceleme ekibi bu adrese giriş yapmadan bakıyor.
 *
 * İÇERİK KODA DAYANIR, ŞABLONA DEĞİL.
 * Aşağıdaki her madde uygulamanın gerçekten yaptığı bir şeyi anlatır;
 * tablolar ve üçüncü taraflar canlı şemadan çıkarılmıştır. Uygulamaya yeni
 * bir veri alanı veya dış servis eklendiğinde BURASI DA güncellenmelidir —
 * aksi halde mağazaya yanlış beyan verilmiş olur.
 */

const sections = {
  sorumlu: 'Veri sorumlusu',
  veriler: 'Hangi bilgileri saklıyoruz',
  veli: 'Velilerin erişimi',
  topluluk: 'Öğrenme topluluğu ve paylaşım izinleri',
  paylasim: 'Kimlerle paylaşıyoruz',
  ai: 'AI Koç ve yapay zekâ',
  cocuklar: '18 yaş altı kullanıcılar',
  saklama: 'Ne kadar süre saklıyoruz',
  haklar: 'Haklarınız',
  guvenlik: 'Güvenlik',
  cerez: 'Çerezler ve yerel depolama',
  degisiklik: 'Değişiklikler',
}

function Contents() {
  return (
    <ol>
      {Object.entries(sections).map(([id, title]) => (
        <li key={id}><a className="focus-ring" href={`#${id}`}>{title}</a></li>
      ))}
    </ol>
  )
}

function Section({ id, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="section-title mb-3">{sections[id]}</h2>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-ink/75">{children}</div>
    </section>
  )
}

function DataRow({ what, why }) {
  return (
    <tr className="border-b border-line last:border-0">
      <th scope="row" className="text-left align-top font-semibold text-ink">{what}</th>
      <td className="py-2.5 align-top text-ink/70">{why}</td>
    </tr>
  )
}

export default function PrivacyPolicy() {
  return (
    <div className="privacy-page">

      <header className="privacy-top pt-safe-top">
        <div className="privacy-width flex h-header items-center justify-between gap-4">
          <Link to="/" className="focus-ring flex min-w-0 items-center gap-2.5 rounded-lg">
            <Logo />
          </Link>
          <Link
            to="/"
            className="focus-ring privacy-back"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            Ana sayfa
          </Link>
        </div>
      </header>

      <div className="privacy-layout privacy-width">
        <nav aria-label="Gizlilik bölümleri">
          <div className="privacy-contents">
            <p>İçindekiler</p>
            <Contents />
          </div>
          <details>
            <summary>İçindekiler</summary>
            <Contents />
          </details>
        </nav>
        <main className="flex min-w-0 flex-col gap-10">
          <div>
            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Gizlilik Politikası
            </h1>
            <p className="mt-3 text-sm text-ink/60">
              Son güncelleme: 23 Aralık 2026
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">
              Dr. Koç, öğrencilerin çalışma düzenini takip ettiği; öğretmen ve velilerin bu ilerlemeyi
              izlediği bir koçluk platformudur. Bu sayfa, hangi bilgileri neden sakladığımızı ve
              bunlar üzerinde ne yapabileceğinizi anlatır. Teknik ayrıntıyı gizlemeye çalışmadık;
              bilmediğiniz bir şeyin toplanmadığından emin olmanızı istiyoruz.
            </p>
          </div>

          <Section id="sorumlu">
            <p>
              Platform, Furkan Talha Yazçiçek tarafından işletilmektedir. Verilerinizle ilgili her
              konuda doğrudan yazabilirsiniz:
            </p>
            <p>
              <a
                className="inline-flex items-center gap-2 font-semibold text-brand-700 underline underline-offset-4"
                href="mailto:furkan.yazcicek35@icloud.com"
              >
                <Mail className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                furkan.yazcicek35@icloud.com
              </a>
            </p>
          </Section>

          <Section id="veriler">
            <p>
              Yalnızca platformun çalışması için gereken bilgileri saklıyoruz. Reklam kimliği, konum,
              rehber, kamera rulosu veya cihazınızdaki başka içerikler{' '}
              <span className="font-semibold text-ink">toplanmaz</span>.
            </p>
            <div className="overflow-x-auto rounded-card border border-line bg-surface">
              <table className="w-full text-sm">
                <tbody>
                  <DataRow
                    what="Hesap bilgileri"
                    why="Ad soyad, e-posta adresi ve rolünüz (öğrenci / öğretmen / veli). Şifreniz bize açık olarak ulaşmaz; kimlik doğrulama sağlayıcımız tarafından şifrelenmiş biçimde saklanır."
                  />
                  <DataRow
                    what="Sınav profili"
                    why="Sınıf, hedef sınav, sınav yılı ve tarihi. Geri sayım ve seviyeye uygun öneriler için kullanılır."
                  />
                  <DataRow
                    what="Çalışma kayıtları"
                    why="Tarih, ders/konu, süre, doğru–yanlış–boş sayıları ve kendi yazdığınız notlar."
                  />
                  <DataRow
                    what="Deneme sonuçları"
                    why="Branş ve genel denemelerin tarihi, türü, ders bazlı sonuçları ve süresi."
                  />
                  <DataRow
                    what="Ödevler"
                    why="Öğretmenin atadığı başlık, açıklama, teslim tarihi ve tamamlanma durumu."
                  />
                  <DataRow
                    what="Sorular ve görseller"
                    why="Öğretmene ilettiğiniz sorular, yüklediğiniz soru fotoğrafları, dijital kalemle yaptığınız çözüm çizimleri ve öğretmen yanıtları."
                  />
                  <DataRow
                    what="Mesajlar"
                    why="Öğrenci ile öğretmen arasındaki birebir yazışmalar ve varsa ekleri."
                  />
                  <DataRow
                    what="Ders notları"
                    why="Kütüphaneye yüklenen ders notu dosyaları."
                  />
                  <DataRow
                    what="AI Koç sohbetleri"
                    why="Yapay zekâ koçuyla yazışmalarınız, koçun sizin için tuttuğu hatırlatma notları ve oluşturduğu çalışma planı maddeleri."
                  />
                  <DataRow
                    what="Bildirim aboneliği"
                    why="Bildirim açtıysanız tarayıcınızın ürettiği abonelik adresi. Bu adres bildirimi cihazınıza ulaştırmak dışında kullanılmaz."
                  />
                  <DataRow
                    what="Veli bağlantıları"
                    why="Hangi velinin hangi öğrenciye bağlı olduğu ve bu bağlantı için üretilen geçici doğrulama kodları."
                  />
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="veli">
            <p>
              Veli bir öğrencinin verilerini{' '}
              <span className="font-semibold text-ink">ancak öğrenci onay verirse</span> görebilir.
              Bağlantı öğrencinin kendi profilinden başlatılır: öğrenci tek kullanımlık bir doğrulama
              kodu üretir, veli bu kodu girer ve ortaya bir istek çıkar. Öğrenci bu isteği onaylamadan
              veli hiçbir kayda erişemez. Öğrenci dilediği zaman bağlantıyı kaldırabilir; kaldırdığı
              anda velinin erişimi biter.
            </p>
            <p>
              Veli onaylandığında dahi her şeyi görmez. Çalışma kayıtları, deneme sonuçları ve ödevler
              veliye açıktır; öğrencinin{' '}
              <span className="font-semibold text-ink">
                mesajları, öğretmenine sorduğu sorular ve AI Koç sohbetleri kapalıdır
              </span>
              .
            </p>
            <p>
              Bu kısıtlar yalnızca arayüzde değil, veritabanı düzeyinde satır bazlı güvenlik
              kurallarıyla uygulanır. Yani uygulamayı atlayarak doğrudan istek gönderen biri de
              başkasının verisine ulaşamaz.
            </p>
          </Section>

          <Section id="topluluk">
            <p>Topluluğa katılım isteğe bağlıdır. Katılımında seçtiğin kullanıcı adı, sınıf ve kuralları kabul etme kaydı saklanır. E-postası doğrulanmış öğrenciler katılım kurallarını kabul ederek topluluğa katılabilir. Erişimin duraklatılması veya yeniden değerlendirilmesi durumunda moderasyon kararı da saklanır. Katılmadığında özel akademik çalışma alanını kullanmaya devam edebilirsin.</p>
            <p>Topluluğa açık soru ve çözümler, fotoğraflar, beğeniler, kaydedilen içerikler ve bildirimler ayrı bir alanda saklanır. Soru ve çözümler doğrudan paylaşılır. Bildirilen içerikler geçici olarak gizlenir ve yetkili moderatörün incelemesine sunulur. Anonim içerik diğer öğrencilere hesabınla ilişkilendirilmeden sunulur. Yetkili moderatör inceleme için paylaşımı yapan hesabı görebilir.</p>
            <p>Arkadaşlık karşılıklı onayla kurulur. Özel sohbet taraflara görünür. Bir mesaj bildirildiğinde yetkili moderatör yalnız bildirilen mesajı inceleyebilir. Engeller ve katılımı duraklatma, yeni topluluk erişimini sınırlar.</p>
            <p>Ödül olarak ayrılan soru puanı, ödül işlemi ve kullanılabilir soru puanı bakiyesi saklanır. Topluluk seviyeni ve unvanını çözümlerinden kazandığın tecrübe puanı belirler. Diğer üyelerin gördüğü seviye yalnızca onlara açık katkıların üzerinden hesaplanır. Kullanıcı adının aramaya açık olması ve katkı başarımlarının topluluğa görünür olması halinde, takma adla yayımlanan görünür katkılardan kazanılan soru puanları son 7 ve 30 günlük sıralamada gösterilebilir. Kendi bakiyen ve anonim katkı toplamın yalnızca sana görünür.</p>
            <p>Topluluk profilinde katkı başarımları, çalışma serisi ve toplam soru gibi sınırlı özetlerin görünürlüğünü ayrı ayrı kontrol edersin. Arkadaşlarının son 7 ve 30 günlük çalışma sürelerini ve soru toplamlarını görebilmesi ayrıca izin gerektirir. Öğretmen yanıtları, veli bağlantıları, kişisel defterler ve özel soru arşivi kendiliğinden topluluğa açılmaz. Paylaşımını geri çekebilir, hesabının topluluk katılımını duraklatabilir ve yukarıdaki iletişim adresinden veri taleplerini iletebilirsin. İnceleme ve güvenlik kayıtları gerekli süreyle saklanır.</p>
          </Section>

          <Section id="paylasim">
            <p>
              Verilerinizi satmıyoruz ve reklam amacıyla üçüncü taraflara aktarmıyoruz. Platformun
              çalışması için yalnızca aşağıdaki hizmet sağlayıcıları kullanıyoruz:
            </p>
            <ul className="flex list-disc flex-col gap-2 pl-5">
              <li>
                <span className="font-semibold text-ink">Supabase</span> — veritabanı, kimlik
                doğrulama ve dosya depolama. Kayıtlarınızın tutulduğu yer burasıdır.
              </li>
              <li>
                <span className="font-semibold text-ink">Vercel</span> — uygulamanın barındırıldığı
                altyapı.
              </li>
              <li>
                <span className="font-semibold text-ink">OpenAI</span> — geçmiş AI Koç özelliğinin sağlayıcısıdır. İlk öğrenci sürümünde yapay zekâ servisleri kapalıdır.
              </li>
              <li>
                <span className="font-semibold text-ink">Tarayıcı bildirim servisleri</span> — bildirim
                açtıysanız, bildirimi cihazınıza ulaştırmak için tarayıcınızın üreticisine ait push
                servisi (örneğin Google veya Apple) kullanılır.
              </li>
            </ul>
            <p>
              Öğrencinin izin verdiği topluluk içeriği ve yetkili öğretmen-veli ilişkileri kapsamında yukarıda açıklanan kişilere ilgili veri sunulur. Yasal zorunluluklar dışında diğer üçüncü taraflarla kişisel veri paylaşımı yapılmaz.
            </p>
          </Section>

          <Section id="ai">
            <p>
              İlk öğrenci sürümünde AI Koç, AI Soru Çöz ve harici yapay zekâ servisleri
              kullanıma kapalıdır. Akademik analizler mevcut çalışma ve sınav kayıtlarının
              matematiksel ve istatistiksel hesaplamalarıyla yapılır.
            </p>
            <p>
              Önceki AI Koç sohbetleri ve soru çözüm kayıtları silinmez. Gelecekte bu özellikler
              yeniden açılırsa veri işleme koşulları ve sağlayıcılar ayrıca güncellenecektir.
            </p>
          </Section>

          <Section id="cocuklar">
            <p>
              Platform sınava hazırlanan öğrenciler içindir ve kullanıcılarımızın önemli bir bölümü
              reşit değildir. 18 yaşından küçükseniz bu platformu velinizin bilgisi ve izniyle
              kullanmalısınız.
            </p>
            <p>
              Öğrencilerden yalnızca eğitim takibi için gereken bilgileri istiyoruz. Çocuklara yönelik
              profilleme yapmıyor, davranışsal reklam göstermiyoruz.
            </p>
            <p>
              Bir veli olarak çocuğunuza ait verilerin silinmesini istiyorsanız yukarıdaki e-posta
              adresinden bize yazmanız yeterlidir.
            </p>
          </Section>

          <Section id="saklama">
            <p>
              Hesabınız açık olduğu sürece kayıtlarınız saklanır — çalışma geçmişinin anlamı zaten
              zaman içindeki gelişimi göstermesidir. Hesabınızın silinmesini istediğinizde size ait
              tüm kayıtlar silinir.
            </p>
            <p>
              Veli bağlantısı için üretilen doğrulama kodları 24 saat sonra geçersiz olur ve tek
              kullanımlıktır.
            </p>
          </Section>

          <Section id="haklar">
            <p>
              Kişisel verileriniz üzerinde şu haklara sahipsiniz: verilerinize erişmek, düzeltilmesini
              istemek, silinmesini istemek, işlenmesine itiraz etmek ve bir kopyasını talep etmek.
            </p>
            <p>
              Bazılarını uygulama içinden zaten yapabilirsiniz: adınızı ve sınav bilgilerinizi
              profilinizden değiştirebilir, çalışma kayıtlarınızı silebilir, veli bağlantısını
              kaldırabilir, bildirimleri kapatabilirsiniz. Geri kalanı için e-posta yazmanız yeterli;
              talebinizi en geç 30 gün içinde sonuçlandırırız.
            </p>
          </Section>

          <Section id="guvenlik">
            <p>
              Bağlantılar şifrelenir (HTTPS). Veritabanında satır bazlı güvenlik kuralları uygulanır:
              her kullanıcı yalnızca kendi verisine, öğretmen öğrencilerinin verisine, veli ise
              yalnızca onaylanmış öğrencisinin izin verilen verilerine erişebilir. Bu kurallar
              uygulamanın kendisinde değil veritabanında tanımlıdır; arayüzü atlayan istekler için de
              geçerlidir.
            </p>
            <p>
              Yine de hiçbir sistem kusursuz değildir. Bir güvenlik açığı fark ederseniz lütfen
              yukarıdaki adresten bildirin.
            </p>
          </Section>

          <Section id="cerez">
            <p>
              Reklam veya takip çerezi kullanmıyoruz. Tarayıcınızda yalnızca iki şey tutulur: oturumu
              açık tutan kimlik doğrulama bilgisi ve kapattığınız bir bilgi kartının tekrar
              gösterilmemesi için basit bir tercih kaydı.
            </p>
          </Section>

          <Section id="degisiklik">
            <p>
              Bu politikayı güncellersek sayfanın başındaki tarihi değiştiririz. Topladığımız veriler
              veya paylaşım biçimimiz konusunda önemli bir değişiklik olursa uygulama üzerinden ayrıca
              bilgilendiririz.
            </p>
          </Section>

          <div className="rounded-card border border-line bg-surface-muted p-5">
            <p className="text-sm leading-relaxed text-ink/70">
              Sorunuz mu var? Doğrudan{' '}
              <a
                className="font-semibold text-brand-700 underline underline-offset-4"
                href="mailto:furkan.yazcicek35@icloud.com"
              >
                furkan.yazcicek35@icloud.com
              </a>{' '}
              adresine yazın.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
