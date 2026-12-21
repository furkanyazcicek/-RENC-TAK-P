import { TYT_GEOGRAPHY_LESSONS } from '../../cografya/topics.js'
import { adaptCoreLesson } from '../adapt-core-lesson.js'

const bySlug = new Map(TYT_GEOGRAPHY_LESSONS.map((lesson) => [lesson.slug, lesson]))
const focus = {
  'yerin-sekillenmesi-ic-ve-dis-kuvvetler': {
    title: 'Türkiye yer şekillerini süreçle oku',
    body: 'Türkiye’de dağların uzanışı, akarsuların açtığı vadiler, iç kesimlerin yükseltisi ve kıyı biçimleri birlikte değerlendirilir. Kuzey Anadolu Dağları Karadeniz kıyısına, Toroslar Akdeniz kıyısına genel olarak paralel uzanır; bu durum kıyı ile iç kesimler arasında ulaşımı güçleştirir ve deniz etkisinin içeri geçişini sınırlar. Ege kıyılarında dağların denize daha çok dik uzanması, kıyı ile iç kesimler arasında ulaşımı ve deniz etkisinin ilerlemesini kolaylaştırır. Doğu Anadolu yüksek ve engebelidir; yükselti soğukluğu ve ulaşım maliyetini etkiler. Volkanik yapı, fay ve akarsu süreçlerini aynı şekil sanma. Falez dalga aşındırmasıyla, delta akarsu birikimiyle ilişkilidir. Şeklin adından önce oluşum sürecini bul.',
    columns: ['Yer / örnek', 'Temel süreç', 'Sınavda ayır'],
    rows: [['Doğu Karadeniz ve Toros kıyıları', 'Dağlar kıyıya paralel', 'Deniz etkisi içeri sınırlı geçer.'], ['Ege kıyıları', 'Dağlar kıyıya uzanır', 'Koy-körfez ve iç bağlantı gelişir.'], ['Kapadokya peribacaları', 'Volkanik tüf + dış kuvvet aşındırması', 'Tek başına volkan ya da rüzgâr sonucu sanma.'], ['Pamukkale travertenleri', 'Yer altı suyunun kimyasal birikimi', 'Akarsu deltasıyla karıştırma.']],
    example: ['Kıyıya paralel dağların sonucu', 'Karadeniz kıyısında dağların kıyıya paralel uzandığı bir kesimde kıyı ile iç kesim arasındaki bağlantı nasıl etkilenir?', 'Dağ silsilesi kıyı boyunca bariyer oluşturur. Geçit ve vadiler önem kazanır; deniz etkisi içeri daha sınırlı ilerler.', 'Ulaşım ve iklim geçişi zorlaşır.', 'Yalnız harita şekline değil uzanışın mekanizmasına bağla.'],
    checkpoint: ['Ege kıyısında dağların denize uzanışının kıyı-iç kesim ulaşımına genel etkisini açıkla.', 'Dağlar kıyıya daha dik uzandığından vadiler iç bağlantı için koridor oluşturur.'],
    trap: ['Bütün kıyıları aynı sanma', 'Dağlar Türkiye’nin her kıyısında denize paraleldir.', 'Ege’de uzanış genel olarak denize diktir; sonuçlar farklılaşır.'],
    facts: ['Paralel kıyı dağları kıyı-iç bağlantıyı güçleştirir.', 'Ege’de dik uzanış içeri bağlantıyı kolaylaştırır.', 'Peribacası tüfün dış kuvvetlerle aşınmasıdır.', 'Traverten kimyasal birikimdir.'],
  },
  'atmosfer-ve-iklim': {
    title: 'Türkiye iklimlerini ayır',
    body: 'Karadeniz kıyılarında yıl boyu yağış görülür; doğal orman örtüsü yaygındır. Akdeniz ikliminde yaz kuraklığı belirgindir; kıyı kuşağında maki ve kızılçam ilişkilidir. İç Anadolu’da karasallık ve yağış azlığı bozkırla ilişkilidir. Doğu Anadolu’da yükselti ve karasallık daha sert kış koşulları doğurur. Bu eşleştirmeler genel örüntüdür; yükselti, bakı, denize yakınlık ve yer şekilleri aynı bölge içinde farklı koşullar oluşturur. “Kıyı her zaman sıcaktır” gibi kesin cümle kurma. İklim grafiğinde önce yağışın yıl içine dağılışına, sonra sıcaklığın yıllık gidişine bak; bölge adını en son söyle.',
    columns: ['İklim örüntüsü', 'Yağış / sıcaklık ipucu', 'Doğal örtü'],
    rows: [['Karadeniz kıyı', 'Yağış yıl içine dağılır', 'Orman'], ['Akdeniz kıyı', 'Yaz kurak, kış yağışlı', 'Kızılçam ve maki'], ['İç kesim karasal', 'Yağış görece az; sıcaklık farkı büyük', 'Bozkır'], ['Yüksek doğu', 'Uzun soğuk kış; kısa yaz', 'Yükseklerde çayır']],
    example: ['Grafikten iklime git', 'Yaz yağışı çok az, kış yağışı artan ve yazı sıcak geçen kıyı merkezinde hangi iklim örüntüsü beklenir?', 'Yaz kuraklığı ve kış yağışı Akdeniz ikliminin ayırt edici çiftidir; yalnız sıcak yaza bakmak yetmez.', 'Akdeniz iklimi örüntüsü.', 'İki kanıtı birlikte kullan.'],
    checkpoint: ['Yıl boyu yağış ve orman örtüsünü Türkiye’de hangi kıyı örüntüsüyle ilişkilendirirsin?', 'Karadeniz kıyı iklimiyle; yükselti ve bakı yerel farklılık yaratabilir.'],
    trap: ['Bir etmeni tek neden sanma', 'Aynı enlemdeki iki şehir kesin aynı sıcaklıktadır.', 'Yükselti ve denize uzaklık sıcaklığı değiştirebilir.'],
    facts: ['Karadeniz: yıl boyu yağış.', 'Akdeniz: yaz kuraklığı.', 'İç Anadolu: bozkır-karasallık.', 'Doğu Anadolu: yükselti güçlü iklim etmeni.'],
  },
  'su-toprak-ve-bitkiler': {
    title: 'Türkiye’de bitki örtüsünü iklimle bağla',
    body: 'Bitki örtüsü bir iklim göstergesidir ama yalnız iklimin sonucu değildir; toprak, yükselti, bakı ve insan etkisi de dağılışı değiştirir. Karadeniz’in nemli kıyısında ormanlar; Akdeniz’in yaz kurak kıyısında kızılçam ve maki; kurak iç kesimlerde bozkır, yüksek alanlarda dağ çayırları genel örneklerdir. Maki, Akdeniz iklimine uyumlu, yaz kuraklığına dayanıklı çalı topluluğudur. Bozkırın bir bölümünde doğal kuraklık, bazı alanlarda orman tahribatı rol oynayabilir; her çıplak alanı doğal bozkır sanma. Endemik tür yalnız belirli bir coğrafyada doğal olarak bulunur; endemizm ile tür sayısı aynı ölçü değildir. Haritada bitkiyi görüp yağış miktarını kesin sayıyla çıkarma; iklim örüntüsü hakkında çıkarım yap.',
    columns: ['Örtü', 'Genel ortam', 'Karıştırma'],
    rows: [['Orman', 'Nemli kıyı / uygun yükselti', 'Her orman aynı ağaç türü değildir.'], ['Maki', 'Akdeniz yaz kuraklığı', 'Ormanla eş anlamlı değildir.'], ['Bozkır', 'Kurak veya yarı kurak iç kesim', 'Her yerde aynı nedenle oluşmaz.'], ['Dağ çayırı', 'Yüksek alan ve kısa gelişme dönemi', 'Kıyı makisi değildir.']],
    example: ['Bitkiden iklim çıkar', 'Bir yörede yaz kuraklığına dayanıklı maki topluluğu yaygındır. Hangi iklim özelliği desteklenir?', 'Maki su kaybını sınırlayan özellikleriyle yaz kuraklığına uyum sağlar.', 'Yazları kurak bir Akdeniz iklimi örüntüsü desteklenir.', 'Bitki tek başına kesin yıllık yağış sayısı vermez.'],
    checkpoint: ['Orman ile bozkır dağılışı Türkiye’de hangi yağış farkını düşündürür?', 'Genel olarak orman daha nemli, bozkır daha kurak koşulları düşündürür; insan etkisi ayrıca değerlendirilir.'],
    trap: ['Endemiği yaygın tür sanma', 'Endemik bitki dünyanın her yerinde görülebilir.', 'Endemik tür doğal olarak belirli coğrafi alana özgüdür.'],
    facts: ['Maki yaz kuraklığıyla ilişkilidir.', 'Bozkır iç kesimlerde yaygındır.', 'Yüksek dağlarda çayır görülebilir.', 'Bitki dağılışında insan etkisini dışlama.'],
  },
  nufus: {
    title: 'Türkiye’de nüfus dağılışını yorumla',
    body: 'Türkiye’de nüfus eşit dağılmaz. İş ve hizmet çeşitliliği, sanayi, ulaşım ve elverişli yer şekilleri yoğunluğu artırabilir; yüksek, engebeli, sert iklimli alanlar yerleşmeyi sınırlandırabilir. Kıyıdaki her yer yoğun, içteki her yer seyrek değildir: İstanbul ve İzmir gibi büyük merkezlerin işlevi ile iç kesimdeki başkent ve sanayi merkezlerinin işlevi ayrıca okunur. Aritmetik nüfus yoğunluğu nüfus/yüzölçümü, fizyolojik yoğunluk nüfus/tarım alanı, tarımsal yoğunluk tarımda çalışan nüfus/tarım alanıdır. Bu üçü aynı değişkeni ölçmez. Bir ilin nüfusu artınca bunun doğumdan mı göçten mi kaynaklandığı yalnız toplamdan çıkarılamaz. Yaş yapısı, göç, sektör dağılımı ve zaman serisi ek kanıt sağlar.',
    columns: ['Gösterge', 'Pay / payda', 'Yorum sınırı'],
    rows: [['Aritmetik yoğunluk', 'Toplam nüfus / toplam alan', 'Tarım alanını göstermez.'], ['Fizyolojik yoğunluk', 'Toplam nüfus / tarım alanı', 'Toprağa nüfus baskısını anlatır.'], ['Tarımsal yoğunluk', 'Tarımda çalışan / tarım alanı', 'Tarım işgücüyle ilgili.']],
    example: ['Yoğunluğu hesapla', 'Nüfusu 600 bin, yüzölçümü 3 bin km² olan ilin aritmetik yoğunluğu?', '600.000/3.000=200 kişi/km². Bu sayı il içindeki dağılışın her noktada aynı olduğunu söylemez.', '200 kişi/km².', 'Ortalama yoğunluk yerel farkları gizleyebilir.'],
    checkpoint: ['Nüfus artışını yalnız doğum artışı diye yorumlayabilir misin?', 'Hayır. İç/dış göç ve sınır/ölçüm değişimi gibi etmenler ayrıca incelenmelidir.'],
    trap: ['Yoğunluk türlerini karıştırma', 'Toplam nüfusu tarım alanına bölmek aritmetik yoğunluktur.', 'Bu fizyolojik yoğunluktur; aritmetik yoğunlukta toplam yüzölçümü kullanılır.'],
    facts: ['Nüfus dağılışı ekonomik ve doğal etmenlerin ortak sonucudur.', 'Yoğunluk türünde paydayı oku.', 'Toplam artışın nedeni ek veri ister.', 'Ortalama yoğunluk il içi farkı gizler.'],
  },
  yerlesme: {
    title: 'Türkiye’de yerleşme biçimini ayır',
    body: 'Yerleşmenin kuruluş yeri suya, tarım alanına, korunmaya ve ulaşım imkânına bağlı olabilir; büyümesi işlev ve ekonomik ağlarla değişir. Toplu kırsal yerleşme, suyun sınırlı veya arazinin belirli noktalarda elverişli olduğu yerlerde görülebilir. Dağınık kırsal yerleşme engebeli, su kaynakları yaygın ve tarım parselleri parçalı nemli alanlarda görülebilir; Karadeniz çevresi bunun önemli örneklerinden biridir. Her Karadeniz köyü dağınık, her İç Anadolu köyü toplu diye kesin hüküm verme. Şehirleri de yalnız nüfuslarına göre değil işlevlerine göre incele: yönetim, sanayi, liman, turizm ve eğitim işlevleri birlikte bulunabilir. Haritada çizgisel yerleşme varsa yol, kıyı veya vadi boyunca uzanışa bak.',
    columns: ['Doku / işlev', 'Mekânsal ipucu', 'Aşırı yorum'],
    rows: [['Dağınık kırsal', 'Evler arası mesafe fazla', 'Yalnız iklimle açıklama.'], ['Toplu kırsal', 'Evler bir merkezde toplanır', 'Her iç kesimde aynı değil.'], ['Çizgisel', 'Yol, kıyı veya vadi boyunca', 'Tek bir nedeni kesinleştirme.'], ['Şehir işlevi', 'Hizmet, sanayi, liman, yönetim', 'Yalnız nüfusa bakma.']],
    example: ['Doku ve neden ilişkisi', 'Evler birbirinden uzak, tarlalara yakın ve su kaynakları yaygın bir kırsal alanda hangi doku beklenir?', 'Konutlar ayrı parsellere yayılabildiğinden dağınık doku olasıdır; yalnız bir etmenle kesin sonuç kurulmaz.', 'Dağınık kırsal yerleşme.', 'Doku ile oluşum koşulunu birlikte oku.'],
    checkpoint: ['Bir şehrin liman işlevi için nüfus sayısı tek başına yeterli kanıt mıdır?', 'Hayır. Kıyı/liman bağlantısı, yük ve yolcu işlevi gibi kanıt gerekir.'],
    trap: ['Bölgeyi kalıp sanma', 'Karadeniz’deki bütün köyler dağınıktır.', 'Yerel topoğrafya ve su dağılışı farklı dokular oluşturabilir.'],
    facts: ['Yerleşme doku ve işlevi ayrı kavramdır.', 'Dağınık doku parçalı araziyle ilişkili olabilir.', 'Şehir birden çok işlev taşıyabilir.', 'Haritadaki çizgisel uzanışı yol/kıyı/vadiyle kontrol et.'],
  },
  'ekonomik-faaliyetler': {
    title: 'Türkiye’de sanayi, ulaşım ve ticaret zinciri',
    body: 'Sanayi tesisinin yeri yalnız ham maddeye bağlı değildir. Enerji, sermaye, iş gücü, pazar, ulaşım ve altyapı birlikte değerlendirilir. Ham madde bozulabilir veya ağırsa kaynağa yakınlık önem kazanabilir; pazara yakınlık da tüketiciye hızlı erişimde önemlidir. Marmara çevresinin sanayi yoğunluğu, büyük pazar ve ulaşım ağlarıyla ilişkilidir; “tek sebep iklim” gibi açıklamalar yetersizdir. Ulaşımda liman tek başına hinterland oluşturmaz; iç bağlantı, üretim ve pazar da gereklidir. Türkiye’de doğu-batı kara ve demir yolu koridorları yer şekillerinden etkilenir. Dış ticaret miktarı ile dış ticaret dengesi farklıdır: denge ihracat−ithalattır. Bir yıldaki sıralama değişebilir; sınav için değişmeyen neden-sonuç ilişkisine odaklan.',
    columns: ['Faaliyet', 'Kuruluş / gelişim etmeni', 'Sınır'],
    rows: [['Sanayi', 'Ham madde, enerji, pazar, iş gücü, ulaşım', 'Tek etkene indirgeme.'], ['Liman', 'İç bağlantı ve hinterland', 'Kıyıda olmak tek başına yetmez.'], ['Ticaret', 'Üretim, talep ve ulaşım ağı', 'Ticaret hacmi denge değildir.'], ['Ulaşım', 'Yer şekli ve ekonomik talep', 'En kısa düz çizgi her zaman uygun güzergâh değildir.']],
    example: ['Kuruluş yeri', 'Bir tesisin ham maddesi kısa sürede bozuluyor; pazar uzakta. Hangi konum etmeni özellikle önemlidir?', 'Bozulabilir ham madde taşınırken kayıp artabilir. Diğer etmenlerle birlikte ham madde kaynağına yakınlık öne çıkar.', 'Ham maddeye yakınlık.', 'Tek koşullu çıkarımı bütün sanayiye genelleme.'],
    checkpoint: ['Bir limanın güçlü iç bağlantısı yoksa yalnız deniz kıyısında olması ticaretini garanti eder mi?', 'Hayır; hinterland, ulaşım ağı, üretim ve talep gerekir.'],
    trap: ['Hacim ile dengeyi karıştırma', 'İhracat ve ithalat toplamı dış ticaret dengesidir.', 'Toplam hacim, fark ise dengedir.'],
    facts: ['Sanayi kuruluşu çok etmenlidir.', 'Limanın hinterlandı iç bağlantıya dayanır.', 'Yer şekilleri güzergâhı etkiler.', 'Dış ticaret dengesi ihracat−ithalat.'],
  },
  'cografi-konum': {
    title: 'Türkiye’nin jeopolitik konumunu değerlendir',
    body: 'Jeopolitik konum, fiziki konumun siyasi ve ekonomik koşullarla birlikte kazandığı önemi anlatır. Türkiye’nin Avrupa ile Asya arasındaki geçiş konumu, denizleri ve boğazları, kara ve deniz ulaştırma ağları jeopolitik değerlendirmede yer alır. Matematik konum değişmez; ulaşım teknolojisi, enerji yolları, ticaret ilişkileri ve uluslararası koşullar göreceli/jeopolitik değeri değiştirebilir. Boğazın varlığı fiziksel gerçek, boğazın belirli bir dönemdeki ticari ve siyasi önemi ilişkiseldir. “Köprü ülke” sözü tek başına açıklama değildir: neyin nereden nereye taşındığı, hangi bağlantı ve hangi siyasi koşulla önem kazandığı gösterilmelidir. Konum avantajı otomatik ekonomik başarı anlamına gelmez; altyapı, güvenlik ve politika gerekir.',
    columns: ['Konum unsuru', 'Tür', 'Değişim'],
    rows: [['Enlem-boylam', 'Matematik', 'Koordinat değişmez.'], ['Boğazların varlığı', 'Fiziki / göreceli temel', 'Geçişin önemi koşullara bağlıdır.'], ['Ticaret koridoru', 'Göreceli / jeopolitik', 'Ağlar ve talep değişebilir.'], ['Kıta geçişi', 'Göreceli', 'Bağlantıların değeri değişebilir.']],
    example: ['Sabit ile değişeni ayır', 'Yeni bir ulaştırma hattı Türkiye’den geçen ticaret akışını artırırsa hangi konum değeri değişir?', 'Koordinatlar aynı kalır. Yeni hat ülkenin çevresiyle bağlantı ve ekonomik işlevini değiştirir.', 'Göreceli/jeopolitik konumun önemi.', 'Matematik konum değişmeden jeopolitik değer değişebilir.'],
    checkpoint: ['“Türkiye 36°–42° kuzey paralelleri arasındadır” ile “kıtalar arası geçişte yer alır” ifadelerini sınıflandır.', 'İlki matematik konum, ikincisi göreceli/jeopolitik konumla ilgilidir.'],
    trap: ['Avantajı sonuç sanma', 'Boğazlara sahip olmak otomatik olarak her dönemde aynı ticaret gelirini doğurur.', 'Fiili ticaret ulaşım, güvenlik ve ekonomik koşullara bağlıdır.'],
    facts: ['Matematik konum koordinattır.', 'Jeopolitik önem değişebilir.', 'Boğaz ve kıta geçişi fırsattır, otomatik sonuç değildir.', 'Konum iddiasını mekanizmayla açıkla.'],
  },
}

function addTurkeyFocus(lesson, sourceSlug) {
  const item = focus[sourceSlug]
  if (sourceSlug === 'yerlesme') {
    lesson.document.sections.at(-1).blocks.unshift({
      id: lesson.slug + '-turkiye-kapanis', type: 'prose',
      body: 'Türkiye haritasında yerleşme dokusunu tek başına nüfus yoğunluğu sayma. Ulaşım, su, yükselti ve ekonomik işlev birlikte değerlendirilmeden kesin bölgesel sonuç çıkarılamaz.',
    })
  }
  const sectionId = lesson.slug + '-turkiye-odak'
  const [exampleTitle, prompt, reasoning, answer, takeaway] = item.example
  const blocks = [
    { id: sectionId + '-anlatim', type: 'prose', body: item.body },
    { id: sectionId + '-tablo', type: 'table', title: item.title + ': hızlı ayrım', columns: item.columns, rows: item.rows, caption: 'Her satırda neden ile sonucu ve yorum sınırını birlikte oku.' },
    { id: sectionId + '-ornek', type: 'worked_example', title: 'Seviye 3 · ' + exampleTitle, prompt, steps: [{ title: 'Kanıtı işle', body: reasoning }], answer, takeaway },
    { id: sectionId + '-kontrol', type: 'checkpoint', prompt: item.checkpoint[0], hint: 'Verilen nedeni ve yorumun sınırını birlikte düşün.', answer: item.checkpoint[1] },
    { id: sectionId + '-hata', type: 'trap', title: item.trap[0], wrong: item.trap[1], right: item.trap[2], body: 'Kısa yolu genelleme yerine kanıtla sınırla.' },
    { id: sectionId + '-ozet', type: 'summary', title: 'Türkiye için hap bilgiler', points: item.facts },
  ]
  lesson.document.sections.splice(-1, 0, { id: sectionId, kind: 'deepen', title: item.title, blocks })
  return lesson
}

const groups = [
  ["Türkiye'nin Yer Şekilleri", ['yerin-sekillenmesi-ic-ve-dis-kuvvetler']],
  ['İklim ve Bitki Örtüsü', ['atmosfer-ve-iklim', 'su-toprak-ve-bitkiler']],
  ['Nüfus ve Yerleşme', ['nufus', 'yerlesme']],
  ['Sanayi, Ulaşım ve Ticaret', ['ekonomik-faaliyetler']],
  ["Türkiye'nin Jeopolitik Konumu", ['cografi-konum']],
]
const nextTopicByGroup = [
  'İklim ve Bitki Örtüsü', 'Nüfus ve Yerleşme',
  'Tarım, Hayvancılık ve Ormancılık', 'Bölgeler', null,
]

export const KPSS_COGRAFYA_ORTAK_DERSLERI = groups.flatMap(([topic, slugs], groupIndex) =>
  slugs.map((slug, index) => {
    const source = bySlug.get(slug)
    if (!source) throw new Error('KPSS Coğrafya kaynak dersi eksik: ' + slug)
    return addTurkeyFocus(adaptCoreLesson(source, {
      subject: 'Coğrafya', topic, order: index + 1,
      nextTopic: slugs[index + 1] ? topic : nextTopicByGroup[groupIndex],
    }), slug)
  })
)
