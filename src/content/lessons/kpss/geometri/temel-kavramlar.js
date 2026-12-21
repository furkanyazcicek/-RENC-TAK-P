import { createKpssMathLesson } from '../matematik/factory.js'
const e = (n, title, prompt, steps, answer, takeaway) => ({ title: 'Seviye ' + n + ' · ' + title, prompt, steps: steps.map(([title, body]) => ({ title, body })), answer, takeaway })
export default createKpssMathLesson({
  slug: 'kpss-geometri-temel-kavramlar', subject: 'Geometri', topic: 'Temel Kavramlar', order: 1, minutes: 70,
  prerequisites: [{ topic: 'Matematik > Temel Kavramlar', why: 'Sayı ve eşitlik ilişkileri açı ölçüsü hesabında kullanılır.' }],
  outcomes: ['Doğru, ışın, doğru parçası ve açı türlerini ayırırım.', 'Komşu, ters, tümler ve bütünler açı ilişkilerini kullanırım.', 'Paralel doğrularda yöndeş, iç ters ve aynı yanda iç açıları belirlerim.'],
  lead: 'Şekilde önce doğruları ve eş açıları işaretle; sonra denklemi kur.',
  diagram: { image_url: '/lesson-assets/kpss-geometri/ters-acilar.svg', title: 'Ters açı ve bütünler açı', caption: 'Kesişen doğrularda karşı açılar eşittir; yan yana açılar 180°yi tamamlar.', alt: 'Kesişen iki doğru: karşılıklı açılar 50 derece, komşu açılar 130 derece.' },
  introduction: 'Geometride çizimin görünüşü ölçü kanıtı değildir. Bir açı dar gibi görünse de soru 90° diyorsa dik açıdır. Doğru iki yöne sonsuz, ışın bir yöne sonsuz uzanır; doğru parçasının iki ucu vardır. Nokta, doğru ve düzlem ilk kavramlardır. Açı iki ışının ortak başlangıçta oluşturduğu açıklıktır; dereceyle ölçülür.\n\nAçı sorusunda ilk önce hangi doğruların kesiştiğini ve paralellik işaretlerini oku. Bir doğru üzerindeki komşu açılar 180°, bir nokta çevresindeki açılar 360° yapar. Kesişen doğrularda karşılıklı ters açılar eşittir. Paralel iki doğruyu üçüncü doğru kestiğinde yöndeş ve iç ters açılar eşit; aynı yandaki iç açılar bütünlerdir. Bu ilişkileri çizime göre tahmin ederek değil konumlarını izleyerek kullan. Denklemi kurduktan sonra bulunan değerin açı türüne uyup uymadığını denetle.',
  why: { question: 'Kesişen iki doğruda ters açılar neden eşittir?', body: 'Yan yana iki açının toplamı 180°dir. Karşıdaki açı da aynı komşu açıyla 180°yi tamamlar. Aynı açıdan 180°ye tamamlanan iki açı eşit olur. Bu gerekçe şeklin simetrik çizilmesine bağlı değildir.' },
  concepts: [
    { term: 'Açı türleri', body: '0° ile 90° arası dar; 90° dik; 90° ile 180° arası geniş; 180° doğru; 360° tam açıdır. Sıfır ve sınır değerleri hangi aralığa ait olduklarıyla oku.' },
    { term: 'Tümler ve bütünler', body: 'Toplamı 90° olan iki açı tümler, 180° olan iki açı bütünlerdir. Komşu olmaları şart değildir. Aynı doğru üzerindeki komşu açılar ayrıca bütünlerdir.' },
    { term: 'Ters açılar', body: 'İki doğru kesişince karşı karşıya duran açı çifti eşittir. Yan yana açılar ters değil, doğrusal komşudur ve toplamları 180°dir.' },
    { term: 'Paralellikte açılar', body: 'Yöndeş ve iç ters açılar eşittir. Aynı yanda iç açılar 180°yi tamamlar. İlişkiyi kullanmadan önce iki doğrunun gerçekten paralel verildiğini kontrol et.' },
  ],
  quickFacts: ['Doğru üzeri 180°, nokta çevresi 360°.', 'Tümler toplamı 90°, bütünler toplamı 180°.', 'Ters açılar eşittir.', 'Paralellik verilmeden yöndeş eşitliği kurma.', 'Açı ölçüsü negatif olamaz.', 'Şekil ölçeksiz çizilmiş olabilir.'],
  method: { title: 'Açı sorusuna nereden başlanır?', intro: 'Şekilde verilen işaretler matematiksel veridir; görüntü yalnız rehberdir.', checks: [
    { question: 'Doğrular kesişiyor mu?', yes: 'Ters eşitlik ve komşu 180° ilişkilerini işaretle.', no: 'Paralel ve üçgen işaretlerine bak.' },
    { question: 'Paralellik verilmiş mi?', yes: 'Yöndeş, iç ters veya aynı yanda iç konumunu belirle.', no: 'Eşitlik varsayma.' },
    { question: 'Açı türüyle ilgili ek sınır var mı?', yes: 'Bulduğun x’in 0°–360° ve dar/geniş koşuluna uyduğunu denetle.', no: 'Sonucu toplamlarla geri kontrol et.' },
  ], takeaway: 'Denklemi kurmadan önce hangi açı çiftinin ilişkili olduğunu adlandır.' },
  formula: { title: 'Temel açı toplamları', latex: '\\text{doğru açı}=180^\\circ,\\qquad \\text{tam açı}=360^\\circ', meaning: 'Bir doğru üzerindeki parçalı açılar toplamı 180°, bir noktadakiler toplamı 360°dir.', variables: [] },
  examples: [
    e(1, 'Tümleri bul', '34°lik açının tümleri kaç derecedir?', [['Toplamı yaz', 'Tümler toplamı 90°dir.'], ['Çıkar', '90−34=56.']], '56°.', 'Tümleri bulurken 180 değil 90 kullan.'),
    e(1, 'Bütünleri bul', '118°lik açının bütünleri kaç derecedir?', [['Toplamı yaz', 'Bütünler toplamı 180°dir.'], ['Çıkar', '180−118=62.']], '62°.', 'Geniş açının bütünleri dar olabilir.'),
    e(2, 'Ters açıyı tanı', 'Kesişen iki doğrunun oluşturduğu açılardan biri 73° ise karşısındaki açı kaçtır?', [['Konumu belirle', 'Karşılıklı açılar ters açıdır.'], ['Eşitle', 'Ters açı da 73°dir.']], '73°.', 'Yanındaki açı 107° olur; karıştırma.'),
    e(2, 'Doğrusal komşuları çöz', 'Bir doğru üzerindeki komşu iki açı 2x ve x ise x kaç derecedir?', [['Toplamı kur', '2x+x=180.'], ['Çöz', '3x=180 ⇒ x=60.']], '60°.', 'Açıların kendisi 120° ve 60°dir.'),
    e(3, 'Nokta çevresini tamamla', 'Bir nokta çevresindeki üç açı 80°, 125° ve x. x kaçtır?', [['Tam açı toplamı', '80+125+x=360.'], ['Çöz', 'x=155.']], '155°.', 'Nokta çevresinde 180 değil 360 kullan.'),
    e(3, 'İç ters açıyı oku', 'Paralel iki doğruyu kesen doğruda iç ters açılardan biri 68°. Diğeri kaçtır?', [['Paralelliği doğrula', 'İki doğru paralel verilmiş.'], ['Eşitliği uygula', 'İç ters açılar eşittir; 68°.']], '68°.', 'İç ters çift doğru arasında ve kesenin karşı yanlarındadır.'),
    e(4, 'Aynı yanda iç açıyı bul', 'Paralel doğrularda aynı yandaki iç açılardan biri 112°. Diğeri kaçtır?', [['İlişkiyi seç', 'Aynı yanda iç açılar bütünlerdir.'], ['Çıkar', '180−112=68.']], '68°.', 'İç ters eşitliğiyle karıştırma.'),
    e(4, 'Açı türünden sınır çıkar', '2x+10° açısı dar açı ise x tam sayı ve pozitifken x en çok kaç olur?', [['Dar açı koşulu', '0<2x+10<90.'], ['Üst sınırı çöz', '2x<80 ⇒ x<40.'], ['Tam sayıyı seç', 'En büyük pozitif tam sayı 39.']], '39.', '90° dar açı değildir.'),
    e(5, 'Tümlerden denklem kur', 'Bir açının tümleri kendisinin iki katından 6° eksik. Açının ölçüsü kaçtır?', [['Açıyı x yaz', 'Tümleri 90−x.'], ['Denklem kur', '90−x=2x−6.'], ['Çöz', '3x=96 ⇒ x=32.']], '32°.', 'Tümleri 58°; 2×32−6=58° ile doğrula.'),
    e(5, 'Birden çok açı ilişkisini birleştir', 'Bir doğru üzerindeki yan yana açılar x+20° ve 2x−5°. Büyük açı kaçtır?', [['Doğru toplamı', '(x+20)+(2x−5)=180.'], ['x’i bul', '3x+15=180 ⇒ x=55.'], ['Açıları hesapla', '75° ve 105°; büyük 105°.']], '105°.', 'x ile istenen açıyı ayır.'),
  ],
  traps: [
    { title: 'Şeklin görünüşünü kanıt sanma', wrong: 'Çizimde paralel görünüyor, yöndeşler eşittir.', right: 'Paralellik işareti veya bilgi verilmelidir.', body: 'Geometri sorusunda çizim ölçekli olmak zorunda değildir.' },
    { title: 'Ters ile komşuyu karıştırma', wrong: 'Kesişen doğruda yan yana açılar eşittir.', right: 'Karşılıklı tersler eşit, yan yana doğrusal komşular toplam 180°dir.', body: 'Açıların konumunu gözle izle.' },
  ],
  checkpoints: [
    { prompt: '41° açının tümleri ve bütünleri kaçtır?', hint: 'Ayrı ayrı 90 ve 180’den çıkar.', answer: 'Tümleri 49°, bütünleri 139°.' },
    { prompt: 'Bir doğru üzerindeki üç açı 30°, 2x ve x. x kaçtır?', hint: 'Toplam 180°.', answer: '30+3x=180 ⇒ x=50°.' },
    { prompt: 'Paralel doğrularda aynı yanda iç açılardan biri 74°. Öbürü?', hint: 'Toplam 180°.', answer: '106°.' },
    { prompt: 'Bir nokta çevresinde 90°, 80° ve x varsa x kaçtır? Neden 180 değil 360 kullanılır?', hint: 'Tam açıyı tamamla.', answer: 'x=190°. Açılar bir noktanın bütün çevresini kaplar.' },
  ],
  simulation: { title: 'Doğrusal açılar', passage: 'Bir doğru üzerindeki komşu iki açı 3x+10° ve 2x−5° olarak verilmiştir.', question: 'Büyük açı kaç derecedir?', options: [
    { text: '35', explanation: 'Bulunan x değeridir, istenen açı değildir.' }, { text: '65', explanation: '2x−5=65° küçük açıdır.' }, { text: '105', explanation: '3x+10=115° olduğundan 105° yanlıştır.' }, { text: '115', explanation: '5x+5=180 ⇒ x=35; büyük açı 3×35+10=115°.' }, { text: '180', explanation: 'Bu iki açının toplamıdır.' },
  ], answer_index: 3, stem_analysis: 'Komşu açılar bir doğru üzerinde olduğundan toplamları 180°dir.', critical_point: 'x=35 bulununca büyük açıyı ayrıca hesapla.', takeaway: 'Açılar 115° ve 65°dir.' },
  simulations: [{ title: 'Paralellikte tamamlayıcı açı', passage: 'Paralel iki doğruyu bir kesen kesmektedir. Aynı yandaki iç açılardan biri diğerinin 2 katıdır.', question: 'Küçük açı kaç derecedir?', options: [
    { text: '45', explanation: 'Açıların toplamını 135° sanır.' }, { text: '60', explanation: 'x+2x=180 ⇒ x=60°.' }, { text: '90', explanation: 'İki açıyı eşit sanır.' }, { text: '120', explanation: 'Bu büyük açıdır.' }, { text: '180', explanation: 'Bu iki açının toplamıdır.' },
  ], answer_index: 1, stem_analysis: 'Aynı yandaki iç açılar eşit değil, bütünlerdir.', critical_point: 'x ve 2x olarak yaz.', takeaway: 'Küçük açı 60°, büyük 120°.' }],
  quizzes: [
    { question: '25° açının tümleri kaçtır?', options: ['25', '65', '90', '155'], answer_index: 1, explanation: '90−25=65°.', purpose: 'concept' },
    { question: '140° açının bütünleri kaçtır?', options: ['40', '50', '140', '220'], answer_index: 0, explanation: '180−140=40°.', purpose: 'apply' },
    { question: 'Kesişen doğruda ters açılar nasıl ilişkilidir?', options: ['Toplamları 90°', 'Eşitler', 'Toplamları 360°', 'İlişkisizler'], answer_index: 1, explanation: 'Karşılıklı ters açılar eşittir.', purpose: 'concept' },
    { question: 'Bir nokta çevresindeki açıların toplamı kaç derecedir?', options: ['90', '180', '270', '360'], answer_index: 3, explanation: 'Tam açı 360°dir.', purpose: 'apply' },
    { question: 'Paralel doğrularda aynı yandaki iç açılar toplamı kaçtır?', options: ['90', '120', '180', '360'], answer_index: 2, explanation: 'Bu açılar bütünlerdir.', purpose: 'reason' },
  ],
  finalFacts: ['Şekildeki işaret, çizimin görünüşünden üstündür.', 'Doğru 180°, nokta çevresi 360°.', 'Tümler 90°, bütünler 180°.', 'Ters açılar eşittir.', 'Paralelde iç ters ve yöndeşler eşit; aynı yanda içler bütünlerdir.', 'Bulduğun x’i istenen açıya geri koy.'],
  next: { body: 'Açı ilişkilerini üçgen iç ve dış açılarında kullan.', topics: ['Üçgenler'] },
})
