/** KPSS tarih için özgün, kanıt ve kronoloji temelli ek alıştırmalar. */
const cases = {
  'islamiyet-oncesi-turk-tarihi': [
    'Bir kaynakta hükümdarın kut ile yönetme yetkisi aldığı ve kurultaya danıştığı yazıyor. Buradan halk egemenliği sonucuna varılabilir mi?',
    'Kut yönetme yetkisine dair meşruiyet anlayışıdır; kurultay yöneticinin kararlarını görüşen danışma organıdır.',
    'Danışma bulunması, seçilmiş temsilciler eliyle kullanılan modern halk egemenliğini kanıtlamaz.',
    'Hayır; kurultay danışma mekanizmasıdır, modern halk egemenliği değildir.',
  ],
  'islam-tarihi-ve-uygarligi': [
    'Bir metin Hicret ile Medine’de ortak kurallar ve siyasi örgütlenmenin başladığını söylüyor. “İslam dini o tarihte doğdu” sonucu çıkar mı?',
    'İlk vahiy ve tebliğ Hicret’ten öncedir.',
    'Hicret dinin başlangıcını değil Medine’de siyasi topluma geçişi gösterir.',
    'Hayır; Hicret siyasi ve toplumsal örgütlenmede dönüm noktasıdır.',
  ],
  'turk-islam-devletleri': [
    'Talas Savaşı sonrasında Türklerin tamamının hemen Müslüman olduğunu ileri süren bir yorum neden sorunludur?',
    'Talas siyasi yakınlaşma için önemli bir eşiktir.',
    'İslamlaşma ticaret, askerî hizmet ve kültürel temasla uzun süreye yayıldı.',
    'Tek savaş, bütün toplulukların aynı anda din değiştirdiğini göstermez.',
  ],
  'turkiye-tarihi-selcuklular-beylikler': [
    'Malazgirt ve Miryokefalon savaşlarının Anadolu tarihi bakımından işlevlerini nasıl ayırırsın?',
    'Malazgirt, Türk yerleşmesinin hızlanmasına imkân açan askerî dönüm noktasıdır.',
    'Miryokefalon, Bizans’ın Anadolu’yu geri alma umudunu büyük ölçüde zayıflattı.',
    'Malazgirt yerleşme kapısını açtı; Miryokefalon Türk hâkimiyetini pekiştirdi.',
  ],
  'osmanli-devleti-kurulus': [
    'Bursa’nın alınması Osmanlı için yalnız sınır genişlemesi midir?',
    'Bursa şehir, pazar ve idare merkezi oldu; düzenli gelir sağladı.',
    'Bu kaynaklar divan, ordu ve eğitim kurumlarının gelişmesini destekledi.',
    'Hayır; Bursa’nın alınması kurumsallaşma ve şehir ekonomisi açısından da önemlidir.',
  ],
  'osmanli-yukselme': [
    'İstanbul’un fethini yalnız “bir kentin alınması” diye açıklamak hangi iki sonucu gözden kaçırır?',
    'Kent başkent ve stratejik ulaşım merkezi oldu.',
    'Fetih ticaret düzenini, merkezî gücü ve imparatorluk meşruiyetini etkiledi.',
    'Başkent ve ticaret ağlarının yeniden düzenlenmesiyle siyasi meşruiyetin güçlenmesi gözden kaçar.',
  ],
  'osmanli-kultur-ve-medeniyeti': [
    'Bir tımarlı sipahi kendisine ayrılan arazi gelirini kullanıyor. Bu, toprağın özel mülkü olduğu anlamına gelir mi?',
    'Miri arazide mülkiyet devlete aittir.',
    'Sipahi gelir karşılığında askerî ve idarî yükümlülük üstlenir.',
    'Hayır; gelirden yararlanmak toprak mülkiyeti demek değildir.',
  ],
  'on-yedinci-yuzyil-osmanli': [
    'Karlofça Antlaşması için “Osmanlı’nın ilk toprak kaybıdır” denirse hangi ayrım kaybolur?',
    'Önceki dönemlerde de toprak kayıpları vardı.',
    'Karlofça büyük ölçekli kayıp ve savunma diplomasisine geçiş bakımından eşiktir.',
    'İlk kayıp değil, geniş kapsamlı kayıp ve güç dengesi değişimidir.',
  ],
  'on-sekizinci-yuzyil-osmanli': [
    'Lale Devri’ni yalnız eğlence ve tüketimle açıklayan bir soruda hangi kanıtlar değerlendirme dışında kalır?',
    'Elçilikler ve matbaa Avrupa’yı tanıma ve seçici aktarım arayışını gösterir.',
    'Toplumsal gerilim ve yeni kurum arayışı dönemin diğer yüzüdür.',
    'Diplomatik gözlem, matbaa ve yenileşme çabaları dışarıda kalır.',
  ],
  'on-dokuzuncu-yuzyil-osmanli': [
    'Tanzimat ve Islahat fermanlarını doğrudan “ilk anayasa” saymak neden yanlıştır?',
    'Fermanlar hak ve yükümlülüklere dair padişah iradesiyle ilan edilen taahhütlerdir.',
    'Anayasa, devlet yetkilerini ve temel kuralları ayrı bir hukuki metinde düzenler.',
    'Fermanlar anayasal gelişme adımıdır; kendi başlarına anayasa değildir.',
  ],
  'balta-limani-ve-osmanli-ekonomisi': [
    'Balta Limanı düzenlemesinin ekonomik sonucunu Mısır sorunu bağlamından koparmak neden eksik bir açıklamadır?',
    'Osmanlı yönetimi dış destek ararken ticari taviz verdi.',
    'Tekellerin kaldırılması ve yabancı tüccarın erişimi, güvenlik ihtiyacına bağlı diplomatik pazarlığın parçasıydı.',
    'Ekonomik taviz ile dış destek arayışı birlikte değerlendirilmelidir.',
  ],
  'yirminci-yuzyil-baslarinda-osmanli': [
    'Eşit vatandaşlıkla farklı toplulukları ortak kimlikte tutma düşüncesi hangi fikir akımıdır?',
    'Sorunun odağı dinî birlik veya ortak Türk dili değil, ortak siyasi yurttaşlıktır.',
    'Farklı unsurları devlet vatandaşlığında birleştirme hedefi Osmanlıcılıktır.',
    'Osmanlıcılık.',
  ],
  'trablusgarp-savasi': [
    'Trablusgarp’a düzenli ordu sevk edilememesine rağmen yerel direniş örgütlendi. Bu iki bilgi çelişir mi?',
    'Mısır’ın İngiliz denetimi ve deniz gücünün yetersizliği büyük birlik sevkini engelledi.',
    'Gönüllü subaylar yerel kuvvetleri örgütleyerek farklı bir direnme yolu kullandı.',
    'Çelişmez; düzenli sevk engeli direnişin hiç olmadığı anlamına gelmez.',
  ],
  'balkan-savaslari': [
    'Edirne’nin I. Balkan Savaşı sonunda kaybedilip II. Balkan Savaşı sırasında geri alınması neyi gösterir?',
    'İlk savaşta Balkan devletleri Osmanlı’ya karşı birlikte hareket etti.',
    'İkinci savaşta bu devletlerin kendi aralarındaki paylaşım çatışması Osmanlı’ya fırsat verdi.',
    'İki savaşın taraf ilişkileri farklıdır; Edirne ikinci savaş koşullarında geri alındı.',
  ],
  'birinci-dunya-savasi': [
    'Saraybosna suikastı savaşın “tek temel nedeni” olarak gösterilebilir mi?',
    'Sömürgecilik, silahlanma, bloklaşma ve milliyetçilik birikmiş gerilimlerdi.',
    'Suikast bu gerilimleri savaşa dönüştüren tetikleyici olaydır.',
    'Hayır; suikast tetikleyici, yapısal rekabet temel zeminidir.',
  ],
  'mondros-ve-isgaller': [
    'Mondros’un güvenlik gerekçesiyle stratejik noktaların işgaline imkân veren hükmü neden belirleyicidir?',
    'Güvenlik kavramı uygulamada geniş yorumlanabilir.',
    'Bu belirsizlik ateşkes sonrasında fiilî işgallerin meşrulaştırılmasına alan açtı.',
    '7. madde, gerekçesi esnek tutulmuş işgal yetkisi nedeniyle egemenliği zayıflattı.',
  ],
  'milli-mucadele-hazirlik': [
    '“Milletin istiklalini yine milletin azim ve kararı kurtaracaktır” cümlesi hangi yetki değişimini haber verir?',
    'Kurtuluşun öznesi padişah veya yabancı devlet olarak kurulmamıştır.',
    'Karar verme gücü millete dayandırılır; mücadele örgütlenmesi bu ilkeye bağlanır.',
    'Millî egemenlik düşüncesini açık bir yöntem hâline getirir.',
  ],
  'kurtulus-savasi': [
    'Kuvâ-yı Millîye’nin işgale direnişi niçin düzenli ordu ihtiyacını ortadan kaldırmadı?',
    'Yerel birlikler hızlı ve önemli direniş sağladı.',
    'Ortak komuta, disiplin ve uzun süreli cephe savaşı için düzenli ordu gerekti.',
    'Yerel direniş gerekliydi; merkezi komutalı savaş için yeterli değildi.',
  ],
  'ataturk-ilke-ve-inkilaplari': [
    'Saltanatın ve halifeliğin kaldırılmasını aynı gerekçeye indirgemek neden eksiktir?',
    'Saltanat siyasi egemenlikte ikiliği ilgilendirir.',
    'Halifelik dinî-siyasi otorite ikiliği ve laikleşme süreciyle ilişkilidir.',
    'İki düzenleme farklı yetki ve meşruiyet alanlarını dönüştürdü.',
  ],
  'ataturk-donemi-ic-dis-politika': [
    'Terakkiperver ve Serbest Cumhuriyet fırkalarının sona erişini tek bir olayın sonucu sayabilir misin?',
    'Partiler farklı yıllarda ve farklı siyasi koşullarda kuruldu.',
    'Kapanış süreçlerini dönemin güvenlik, muhalefet ve kamuoyu şartlarıyla ayrı incelemek gerekir.',
    'Hayır; iki çok partili deneme aynı nedenle sona ermedi.',
  ],
  'ikinci-dunya-savasi-ve-sonrasi': [
    'Türkiye’nin 1945’te savaş ilan etmiş olması, büyük bir cephe savaşına girdiğini gösterir mi?',
    'İlan savaşın sonunda yapıldı; savaş boyunca denge siyaseti izlendi.',
    'Amaç savaş sonrası uluslararası düzende yer almakla ilişkilidir.',
    'Hayır; savaş ilanı fiilî büyük cephe savaşı anlamına gelmez.',
  ],
}

const topicQuestions = {
  'İlk ve Orta Çağlarda Türk Tarihi': {
    passage: 'Bir ilk Türk devletinde hükümdar yönetme yetkisini kut anlayışıyla temellendirir ve önemli konuları kurultayda görüşür.',
    question: 'Bu bilgilere göre aşağıdaki yargılardan hangisine ulaşılabilir?',
    options: ['Halk yöneticileri genel oyla seçmiştir.', 'Kurultay hükümdara danışma zemini sunmuştur.', 'Töre yazılı anayasanın yerini almıştır.', 'Ülkede güçler ayrılığı tam uygulanmıştır.', 'Kut hükümdarın yetkisini sınırsız kılmıştır.'],
    answer_index: 1, critical_point: 'Danışma ile modern temsilî egemenliği ayır.',
  },
  'İslamiyet ve Türkler': {
    passage: 'Talas sonrasında Türkler ile Abbasiler arasındaki temas arttı; ticaret, askerî hizmet ve kültürel etkileşim sonraki yüzyıllarda sürdü.',
    question: 'Bu bilgi, Türklerin İslamlaşması için hangi yorumu destekler?',
    options: ['Tek savaşla aynı gün tamamlanmıştır.', 'Yalnız zorunlu göçe bağlıdır.', 'Uzun süreli ve çok etmenli bir süreçtir.', 'Yalnız devlet emriyle gerçekleşmiştir.', 'Talas’tan önce hiçbir temas yoktur.'],
    answer_index: 2, critical_point: 'Bir dönüm noktasını sürecin tamamı sanma.',
  },
  'Türkiye Selçuklu Devleti': {
    passage: 'Malazgirt zaferinden sonra Anadolu’da Türk yerleşmesi hızlandı; Miryokefalon’dan sonra Bizans’ın bölgeyi geri alma ümidi büyük ölçüde zayıfladı.',
    question: 'Bu iki gelişme için en uygun ayrım hangisidir?',
    options: ['İkisi de yalnız ticaret antlaşmasıdır.', 'İlki yerleşme kapısını açtı, ikincisi hâkimiyeti pekiştirdi.', 'İlki Bizans’ı tamamen bitirdi, ikincisi ilk Türk akınını başlattı.', 'İkisi de aynı tarihte gerçekleşti.', 'İkincisi Anadolu’daki ilk siyasi temastır.'],
    answer_index: 1, critical_point: 'Zaferin açtığı imkân ile sonraki kalıcılığı ayır.',
  },
  'Osmanlı Kuruluş ve Yükseliş Dönemi': {
    passage: 'Tımarlı sipahi miri araziden ayrılan vergi geliriyle askerî yükümlülük yerine getirir.',
    question: 'Bu sistemle ilgili aşağıdakilerden hangisi doğrudur?',
    options: ['Toprak sipahinin özel mülküdür.', 'Sipahi bütün vergilerden muaftır.', 'Arazi geliri hizmet karşılığı kullanılır.', 'Tımar yalnız deniz ticaretini düzenler.', 'Tımar bütün şehir esnafını kapsar.'],
    answer_index: 2, critical_point: 'Gelirden yararlanma ile mülkiyet hakkını karıştırma.',
  },
  'Osmanlı Duraklama ve Gerileme Dönemi': {
    passage: 'Tanzimat ve Islahat fermanları hak ve güvence vaatleri taşıdı; 1876 Kanun-ı Esasi ise devlet düzenini anayasa metninde ele aldı.',
    question: 'Buna göre hangi yargı doğrudur?',
    options: ['İlk iki ferman birer anayasa metnidir.', '1876 metni ilk ıslahat girişimidir.', 'Fermanlarla anayasa aynı hukuki biçimde değildir.', 'Fermanlar bütün siyasi sorunları çözmüştür.', 'Anayasal gelişmeler yalnız dış ticaretle ilgilidir.'],
    answer_index: 2, critical_point: 'Anayasal gelişme ile anayasa metnini ayır.',
  },
  'XX. Yüzyılda Osmanlı Devleti': {
    passage: 'Sömürge rekabeti, silahlanma ve bloklaşma Avrupa’da gerilimi yükseltti. Saraybosna suikastı sonrasında savaş başladı.',
    question: 'Saraybosna suikastının bu anlatımdaki rolü nedir?',
    options: ['Savaşın tek yapısal nedeni', 'Biriken krizi harekete geçiren tetikleyici', 'Savaşın barış antlaşması', 'Osmanlı’nın savaştan çıkış koşulu', 'Bloklaşmayı sona erdiren gelişme'],
    answer_index: 1, critical_point: 'Temel neden ile başlatan olayı ayır.',
  },
  'Milli Mücadele Dönemi': {
    passage: 'Amasya Genelgesi, milletin istiklalini yine milletin azim ve kararının kurtaracağını belirtir.',
    question: 'Bu ifade aşağıdaki ilkelerden hangisiyle doğrudan ilişkilidir?',
    options: ['Yabancı mandası', 'Saltanat yetkisinin genişletilmesi', 'Millî egemenlik', 'Yerel direnişin yasaklanması', 'Sömürgecilik'],
    answer_index: 2, critical_point: 'Kararın öznesi millettir.',
  },
  'Atatürk İlke ve İnkılapları': {
    passage: 'Saltanat kaldırıldığında siyasi egemenlik ikiliği, halifelik kaldırıldığında dinî-siyasi otorite ikiliği ele alındı.',
    question: 'Bu iki düzenleme için hangisi söylenebilir?',
    options: ['Tamamen aynı kurumu kaldırdılar.', 'Farklı yetki alanlarındaki ikiliği gidermeye yöneldiler.', 'İkisi de yalnız ekonomi politikasıdır.', 'İkisi de dış savaşın sonucudur.', 'İkisi de çok partili hayatı bitirdi.'],
    answer_index: 1, critical_point: 'Düzenlemelerin hedeflediği yetkiyi ayır.',
  },
  'Atatürk Sonrası Türkiye ve Dünya': {
    passage: 'Türkiye, II. Dünya Savaşı boyunca denge siyaseti izledi; 1945’te savaş ilan etti ve savaş sonrası uluslararası düzende yer aldı.',
    question: 'Bu bilgilerden hangisi çıkarılabilir?',
    options: ['Türkiye savaşın başından itibaren cephedeydi.', '1945 ilanı uzun bir fiilî cephe savaşı yürütüldüğünü kanıtlar.', 'Savaş sonundaki diplomatik konumlanma ile fiilî savaş ayrı değerlendirilmelidir.', 'Denge siyaseti hiç maliyet doğurmadı.', 'Türkiye savaş boyunca bütün devletlerle ilişkisini kesti.'],
    answer_index: 2, critical_point: 'Siyasi ilan ile fiilî cephe savaşını eşitleme.',
  },
}

export function addKpssHistoryPractice(lesson, sourceSlug, topic, isFinalInTopic) {
  const item = cases[sourceSlug]
  if (!item) throw new Error('KPSS Tarih uygulaması eksik: ' + sourceSlug)
  lesson.document.outcomes = lesson.document.outcomes.filter((outcome) => !outcome.startsWith('Okul yazılısında'))
  for (const section of lesson.document.sections) {
    section.blocks = section.blocks.filter((block) => !(block.type === 'exam' && block.title === 'Okul sınavında dikkat'))
  }
  const practice = lesson.document.sections.find((section) => section.blocks.some((block) => block.type === 'worked_example'))
  const timeline = lesson.document.sections.flatMap((section) => section.blocks).find((block) => block.type === 'timeline')
  if (!practice || !timeline || timeline.items.length < 2) throw new Error('KPSS Tarih alıştırma kaynağı eksik: ' + sourceSlug)
  practice.lead = 'Kısa tarih metninde yetkiyi, amacı, değişimi ve kanıtın sınırını ayır.'
  const [first, second] = timeline.items
  practice.blocks.push(
    {
      id: lesson.slug + '-kronoloji-ornek', type: 'worked_example',
      title: 'Kronolojiyi neden–sonuçla kur',
      prompt: `${first.title} ve ${second.title} dönüm noktalarını sırala. İlk gelişme sonrakini anlamaya nasıl yardım eder?`,
      steps: [
        { title: 'Önce ilk olayı tanı', body: first.body },
        { title: 'Sonraki değişimi yerleştir', body: second.body },
      ],
      answer: `${first.title} → ${second.title}.`,
      takeaway: 'Tarihleri ayrı kartlar olarak değil, izleyen değişimin koşullarıyla birlikte oku.',
    },
    {
      id: lesson.slug + '-yorum-ornek', type: 'worked_example',
      title: 'Kanıtın taşıdığı kadar yorum yap',
      prompt: item[0],
      steps: [{ title: 'Metindeki dayanağı bul', body: item[1] }, { title: 'Yorumun sınırını denetle', body: item[2] }],
      answer: item[3],
      takeaway: 'Verilen kanıtı dönemin bağlamıyla eşleştir; söylenmeyen sonucu ekleme.',
    },
  )
  if (isFinalInTopic) {
    const question = topicQuestions[topic]
    if (!question) throw new Error('KPSS Tarih konu sorusu eksik: ' + topic)
    practice.blocks.push({
      id: lesson.slug + '-kpss-sinav', type: 'osym_simulation', exam: 'KPSS',
      title: 'Konu sonu özgün KPSS uygulaması',
      passage: question.passage, question: question.question,
      options: question.options.map((text, index) => ({
        text,
        explanation: index === question.answer_index ? question.critical_point : 'Bu seçenek verilen kanıtın söylediği ilişkiyi karşılamıyor veya kanıtı aşıyor.',
      })),
      answer_index: question.answer_index,
      stem_analysis: 'Soru kökünün istediği ilişkiyi metindeki açık kanıtla eşleştir.',
      critical_point: question.critical_point,
      takeaway: 'Doğru bilgi kadar, bilginin izin vermediği kesin sonuçları elemek de gerekir.',
    })
  }
  return lesson
}
