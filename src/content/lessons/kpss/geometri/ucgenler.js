import { createKpssMathLesson } from '../matematik/factory.js'
const e = (n, title, prompt, steps, answer, takeaway) => ({ title: 'Seviye ' + n + ' · ' + title, prompt, steps: steps.map(([title, body]) => ({ title, body })), answer, takeaway })
export default createKpssMathLesson({
  slug: 'kpss-geometri-ucgenler', subject: 'Geometri', topic: 'Üçgenler', order: 2, minutes: 85,
  prerequisites: [{ topic: 'Temel Kavramlar', why: 'İç, dış ve komşu açı ilişkileri kullanılır.' }, { topic: 'Matematik > Üslü - Köklü Sayılar', why: 'Dik üçgende köklü uzunluklar çıkar.' }],
  outcomes: ['Açı, kenar ve eşitsizlik ilişkileriyle mümkün üçgeni ayırt ederim.', 'Eşlik, benzerlik ve alan oranını doğru koşulla kullanırım.', 'Dik üçgen ve özel doğrularda verilmeyen uzunluğu bulurum.'],
  lead: 'Önce verilen üçgen türünü ve işaretleri oku; sonra tek uygun bağıntıyı seç.',
  diagram: { image_url: '/lesson-assets/kpss-geometri/dik-ucgen.svg', title: 'Dik üçgende kenarları doğru oku', caption: 'Dik kenarlar 6 ve 8, hipotenüs 10 birimdir. Pisagor yalnız dik üçgende kullanılır.', alt: 'A B C dik üçgeni; A köşesinde dik açı, AB 8, AC 6, BC hipotenüs 10 birim.' },
  introduction: 'Üçgen üç doğru parçasının kapalı bir şekil oluşturmasıdır. İç açıları toplamı 180°, bir dış açısı kendisine komşu olmayan iki iç açının toplamıdır. En büyük açının karşısında en uzun kenar bulunur. Üç kenar için iki küçük kenarın toplamı üçüncüden büyük olmalıdır; eşitlik olursa üçgen oluşmaz.\n\nDik üçgende Pisagor yalnız dik açının karşısındaki kenar hipotenüs olduğunda uygulanır. Eşlikte bütün karşılıklı uzunluklar ve açılar eşit, benzerlikte açılar eşit ve karşılıklı kenarlar sabit orandadır. Benzerlik oranı k ise çevre oranı k, alan oranı k² olur. Bir kenara ait yükseklik o kenara diktir; üçgenin dışında kalabilir. Açıortay karşı kenarı komşu kenarlar oranında böler. Şekle bakıp eş kenar veya dik açı varsayma; işaret ya da soru cümlesi gereklidir.',
  why: { question: '3, 4, 7 uzunlukları niçin üçgen oluşturmaz?', body: '3 ve 4 bir doğru üzerinde uç uca eklenirse uzunlukları tam 7 olur; üçüncü kenarın iki ucu birleşmeden düz çizgi elde edilir. Kapalı üçgen için 3+4>7 olması gerekir; eşitlik yeterli değildir.' },
  concepts: [
    { term: 'Açı ve kenar ilişkisi', body: 'İç açılar toplamı 180°; dış açı uzak iki iç açının toplamıdır. Büyük açının karşısı büyük kenar, eş açıların karşısı eş kenardır.' },
    { term: 'Üçgen eşitsizliği', body: 'Kenarlar a,b,c ise |a−b|<c<a+b. Yalnız en büyük kenarı diğer ikisiyle karşılaştırmak çoğu durumda hızlı kontroldür.' },
    { term: 'Dik üçgen', body: 'Hipotenüs dik açının karşısındaki en uzun kenardır; a²+b²=c². 3-4-5 ve 5-12-13 özel üçlüleri işlemde kısa yol olabilir.' },
    { term: 'Alan ve benzerlik', body: 'Alan=taban×o tabana ait yükseklik/2. Eş yükseklikli üçgenlerin alanları tabanlarıyla orantılıdır. Benzerlikte alan oranı kenar oranının karesidir.' },
  ],
  quickFacts: ['İç açı toplamı 180°.', 'Dış açı iki uzak iç açının toplamı.', '|a−b|<c<a+b.', 'Dik üçgende hipotenüs en uzun kenardır.', 'Alan=taban×yükseklik/2.', 'Benzerlikte alan oranı kenar oranının karesidir.'],
  method: { title: 'Üçgen sorusunu nasıl açarım?', intro: 'İlk satırda açı, kenar ve paralellik işaretlerini topla.', checks: [
    { question: 'Dik açı işareti var mı?', yes: 'Hipotenüsü işaretle; gerekiyorsa Pisagor kullan.', no: 'Açı toplamı ve eş kenar işaretlerini incele.' },
    { question: 'Benzerlik veya paralel doğru var mı?', yes: 'Karşılıklı kenar eşlemesini sırayla kur.', no: 'Eşitsizlik, alan veya açıortay ilişkisini ara.' },
    { question: 'Alan mı soruluyor?', yes: 'Aynı kenara ait yüksekliği bul; benzerlik varsa k² uygula.', no: 'İstenen uzunluk veya açıyı yeniden oku.' },
  ], takeaway: 'Şekilde yazılmayan eşitliği yalnız çizime bakarak kabul etme.' },
  formula: { title: 'Üçgenin kısa bağıntıları', latex: 'A=\\frac{a h_a}{2},\\qquad a^2+b^2=c^2\\ (\\text{dik üçgen})', meaning: 'Alan için seçilen tabana ait dik yüksekliği kullan. Pisagor’da c hipotenüstür.', variables: [{ symbol: 'a', meaning: 'Seçilen taban veya dik kenar' }, { symbol: 'h_a', meaning: 'a tabanına ait yükseklik' }] },
  examples: [
    e(1, 'Üçüncü açıyı bul', 'İç açıları 45° ve 65° olan üçgenin üçüncü açısı?', [['Toplamı kur', '45+65+x=180.'], ['Çöz', 'x=70.']], '70°.', 'İç açılar üçgenin içinde toplam 180° yapar.'),
    e(1, 'Dış açıyı bul', 'Bir dış açının uzak iç açıları 35° ve 60° ise dış açı?', [['Uzak açıları seç', 'Komşu iç açıyı kullanma.'], ['Topla', '35+60=95.']], '95°.', 'Dış açı uzak iki iç açının toplamıdır.'),
    e(2, 'Kenar olasılığını sınırla', 'Kenarları 5 ve 8 olan üçgende üçüncü kenar x tam sayı. x en küçük kaçtır?', [['Eşitsizliği kur', '|8−5|<x<8+5 ⇒ 3<x<13.'], ['Tam sayıyı seç', 'En küçük x=4.']], '4.', '3 olursa üçgen kapanmaz.'),
    e(2, 'İkizkenarda taban açısını bul', 'İkizkenar üçgende tepe açısı 40° ise taban açılarından biri?', [['Kalan toplamı bul', '180−40=140.'], ['Eşit taban açılarına böl', '140/2=70.']], '70°.', 'Eşit kenarların karşısındaki taban açıları eşittir.'),
    e(3, 'Pisagor uygula', 'Dik kenarları 6 ve 8 cm olan üçgenin hipotenüsü?', [['Kareleri topla', '6²+8²=36+64=100.'], ['Karekök al', 'Hipotenüs 10 cm.']], '10 cm.', 'Hipotenüs dik açının karşısındadır.'),
    e(3, 'Alanı yükseklikle bul', 'Tabanı 12 cm, o tabana ait yüksekliği 7 cm olan üçgenin alanı?', [['Çarp', '12×7=84.'], ['İkiye böl', '84/2=42 cm².']], '42 cm².', 'Yükseklik seçilen tabana dik olmalıdır.'),
    e(4, 'Benzerlikte kenarı eşle', 'Benzer iki üçgende küçük/büyük kenar oranı 2/3. Büyük üçgende 15 cm olan karşılık kenar küçükte kaç?', [['Oranı kur', 'x/15=2/3.'], ['Çöz', 'x=10 cm.']], '10 cm.', 'Rastgele kenarlar değil karşılık kenarlar oranlanır.'),
    e(4, 'Alan oranını kareye taşı', 'Benzer iki üçgenin kenar oranı 3/5 ise alan oranı?', [['Oranı tanı', 'Uzunluk oranı 3/5.'], ['Karesini al', '(3/5)²=9/25.']], '9/25.', 'Alan oranı uzunluk oranının kendisi değildir.'),
    e(5, 'Açıortay teoremini kullan', 'Bir üçgende açıortay karşı kenarı 6 ve 9 cm bölüyor. Komşu kenarlardan biri 8 cm ve 6’lık parçanın yanında. Diğeri?', [['Oranı yaz', '8/x=6/9.'], ['Çapraz çarp', '6x=72 ⇒ x=12.']], '12 cm.', 'Hangi kenarın hangi parçaya karşılık geldiğini izle.'),
    e(5, 'İç açı ve kenar sırası', 'Açıları 40°, 60°, 80° olan üçgende en uzun kenar hangi açının karşısındadır?', [['Açıları sırala', 'En büyük 80°.'], ['Karşısını seç', 'En uzun kenar 80°nin karşısındadır.']], '80°nin karşısı.', 'Uzun kenar büyük açıyla karşılıklıdır.'),
  ],
  traps: [
    { title: 'Her üçgende Pisagor kullanma', wrong: 'Üç kenar varsa iki karenin toplamını üçüncüye eşitle.', right: 'Pisagor yalnız dik üçgende geçerlidir.', body: 'Önce dik açı işaretini ara.' },
    { title: 'Benzerlikte alan oranını kenar oranı sanma', wrong: 'Kenar oranı 2/3 ise alan oranı 2/3.', right: 'Alan oranı 4/9 olur.', body: 'Alan iki uzunluğun çarpımıdır.' },
  ],
  checkpoints: [
    { prompt: 'Kenarları 4, 6 ve 10 olan şekil üçgen midir?', hint: 'Küçük ikisinin toplamı büyüğe eşit.', answer: 'Hayır; 4+6=10, üçgen için > gerekir.' },
    { prompt: 'Dik kenarları 5 ve 12 olan üçgenin hipotenüsü kaçtır?', hint: '5²+12²=169.', answer: '13.' },
    { prompt: 'Taban 14, yükseklik 5 ise alan kaçtır?', hint: '14×5/2.', answer: '35 birim².' },
    { prompt: 'Benzerlikte kenar oranı 1/4 ise alan oranı kaçtır?', hint: 'Oranın karesini al.', answer: '1/16.' },
    { prompt: 'İkizkenar üçgende eş taban açıları 50° ise tepe açısı kaçtır?', hint: 'İç açı toplamı.', answer: '180−50−50=80°.' },
  ],
  simulation: { title: 'Üçüncü kenarın tam sayı değeri', passage: 'Bir üçgende iki kenar 7 cm ve 11 cm’dir. Üçüncü kenar x tam sayıdır.', question: 'x kaç farklı değer alabilir?', options: [
    { text: '12', explanation: 'Sınır değerlerinden birini dışlar.' }, { text: '13', explanation: '4<x<18; 5’ten 17’ye 13 tam sayı vardır.' }, { text: '14', explanation: '4 veya 18 sınırını dahil eder.' }, { text: '15', explanation: 'Her iki sınırı dahil eder.' }, { text: '18', explanation: 'Üst sınırı değer sayısı sanır.' },
  ], answer_index: 1, stem_analysis: 'Mutlak fark ile toplam kesin sınırdır; uçlar dahil edilmez.', critical_point: 'x=5,6,…,17.', takeaway: '13 tam sayı değeri.' },
  simulations: [{ title: 'Benzer üçgende alan', passage: 'Benzer iki üçgende küçük üçgenin 6 cm olan kenarı büyükte 9 cm’dir. Küçüğün alanı 24 cm²dir.', question: 'Büyük üçgenin alanı kaç cm²dir?', options: [
    { text: '36', explanation: 'Alanı yalnız 9/6 ile çarpar; kareyi unutur.' }, { text: '48', explanation: 'Alan oranını 2 sanır.' }, { text: '54', explanation: 'Uzunluk oranı 3/2; alan çarpanı 9/4; 24×9/4=54.' }, { text: '72', explanation: 'Uzunluk oranının karesini yanlış uygular.' }, { text: '81', explanation: '9 cm uzunluğun karesini alan sanır.' },
  ], answer_index: 2, stem_analysis: 'Benzerlikte iki boyut da aynı oranda büyür.', critical_point: 'Alan çarpanı (9/6)²=9/4.', takeaway: 'Büyük alan 54 cm².' }],
  quizzes: [
    { question: 'Üçgenin iç açıları toplamı kaçtır?', options: ['90', '180', '270', '360'], answer_index: 1, explanation: 'Üçgenin iç açı toplamı 180°dir.', purpose: 'concept' },
    { question: '3,4,8 kenarları üçgen oluşturur mu?', options: ['Evet', 'Hayır', 'Dikse evet', 'Açıya bağlı'], answer_index: 1, explanation: '3+4<8.', purpose: 'reason' },
    { question: 'Dik kenarlar 3 ve 4 ise hipotenüs?', options: ['4', '5', '6', '7'], answer_index: 1, explanation: '3²+4²=25; hipotenüs 5.', purpose: 'apply' },
    { question: 'Taban 8, yükseklik 5 ise üçgen alanı?', options: ['13', '20', '40', '80'], answer_index: 1, explanation: '8×5/2=20.', purpose: 'apply' },
    { question: 'Benzer üçgenlerde kenar oranı 2 ise alan oranı?', options: ['2', '3', '4', '8'], answer_index: 2, explanation: '2²=4.', purpose: 'reason' },
  ],
  finalFacts: ['İç açı toplamı 180°, dış açı uzak iki iç açının toplamı.', 'Üçgen eşitsizliğinde sınırlar açık.', 'Dik üçgende hipotenüs en uzundur.', 'Alan=taban×yükseklik/2.', 'Benzerlikte çevre oranı k, alan oranı k².', 'Şekildeki görünüşten diklik veya eşitlik varsayma.'],
  next: { body: 'Üçgenin açı ve alan bilgisini dörtgenlere taşı.', topics: ['Çokgenler'] },
})
