import { createKpssMathLesson } from './factory.js'

export default createKpssMathLesson({
  slug: 'kpss-matematik-sayi-basamaklari',
  topic: 'Sayı Basamakları',
  order: 2,
  minutes: 65,
  prerequisites: [{ topic: 'Temel Kavramlar', why: 'Rakam aralığını, pozitif tam sayıyı ve işlem koşullarını ayırmak gerekir.' }],
  outcomes: [
    'Basamak değerini kullanarak sayı yazılışını denkleme çeviririm.',
    'Ters yazılış, rakam toplamı ve farklı rakam koşullarını birlikte denetlerim.',
    'Bütün sayıyı bulmak gerekmediğinde istenen rakam ilişkisini doğrudan çıkarırım.',
  ],
  lead: 'Rakamları denemeden önce sayıyı basamak değerleriyle aç.',
  introduction: 'Rakam 0’dan 9’a kadar kullanılan yazı işaretlerinden biridir; sayı ise bu işaretlerle gösterilen değerdir. İki basamaklı “ab” yazımı çarpım değildir: 10a+b anlamına gelir. Üç basamaklı “abc” yazımı da 100a+10b+c olur. a yüzler basamağındaysa sıfır olamaz; b ve c sıfır olabilir.\n\nSayı basamakları sorularında en kısa yol çoğu kez bütün sayıları denemek değildir. Ters yazma, rakam toplamı ve bölünebilme koşullarını cebirsel ilişkiye çevirip yalnız gereken bilgiyi bul. Elde edilen rakamların 0–9 aralığında ve baştaki rakamın sıfırdan farklı olduğunu en sonda da kontrol et.',
  why: {
    question: 'İki basamaklı bir sayı ile tersinin farkı neden 9’un katıdır?',
    body: 'ab = 10a+b, ba = 10b+a olarak açılır. Fark (10a+b)−(10b+a) = 9(a−b) olur. a ve b rakam olduğundan a−b tam sayıdır; fark 9’un tam sayı katıdır. “Büyük sayı eksi küçük sayı” deniyorsa 9|a−b| kullanılır. Ters yazılışın da iki basamaklı olması isteniyorsa b sıfır olamaz.',
  },
  concepts: [
    { term: 'Rakam, sayı ve basamak değeri', body: '5072 sayısında 7 rakamının sayı değeri 7, basamak değeri 70’tir. 5 binler, 0 yüzler, 7 onlar, 2 birler basamağındadır. Baştaki sıfır basamak sayısını artırmaz: 047 üç basamaklı bir sayı değildir.' },
    { term: 'Cebirsel çözümleme', body: 'a ve b rakamları için ab = 10a+b; a,b,c rakamları için abc = 100a+10b+c. İki basamaklı sayıda a en az 1, en çok 9’dur; b 0–9 arasında olabilir. Üç basamaklı sayıda a için aynı sınır geçerlidir.' },
    { term: 'Ters yazılış', body: 'ab ile ba’nın toplamı 11(a+b), farkı 9(a−b)’dir. abc ile cba’nın farkı 99(a−c)’dir; ortadaki b yok olur. c = 0 ise “cba” üç basamaklı sayı olmaz, fakat ters yazılan rakam dizisi yine yorumlanabilir; soru ifadesini kontrol et.' },
    { term: 'Rakam koşulları', body: '“Rakamları farklı” denmedikçe tekrar serbesttir. “Rakamları toplamı” bütün sayının rakam değerlerinin toplamıdır; basamak değerlerinin toplamı değildir. Bölünebilme kuralı verilmişse koşullar birlikte uygulanır.' },
  ],
  quickFacts: [
    'İki basamaklı ab = 10a+b; a ≠ 0 ve a,b rakamdır.',
    'Üç basamaklı abc = 100a+10b+c; yalnız ilk rakam zorunlu olarak sıfırdan farklıdır.',
    'ab+ba = 11(a+b); ab−ba = 9(a−b).',
    'abc−cba = 99(a−c); orta basamak farkta yok olur.',
    'Rakamları farklı denmediyse aynı rakam birden çok kez kullanılabilir.',
    'En küçük/en büyük sayıyı kurarken soldan sağa karar ver; ilk basamağa 0 koyma.',
  ],
  method: {
    title: 'Denemeye ne zaman geçeceğim?',
    lead: 'Önce basamak çözümlemesi, sonra sınır ve liste.',
    intro: 'Sayı biçimi, denklem ve rakam koşulları aynı anda taşınmalıdır.',
    checks: [
      { question: 'Sayı ters çevriliyor veya rakamlar yer değiştiriyor mu?', yes: 'Her yazılışı basamak değerleriyle aç; ortak terimleri sadeleştir.', no: 'Verilen sayı biçimini doğrudan çözümle.' },
      { question: 'Rakamların toplamı, farklılığı veya bölünebilme koşulu var mı?', yes: 'Her birini ayrı denklem veya filtre olarak yaz.', no: 'Ek koşul uydurma.' },
      { question: 'Kalan olasılıklar az mı?', yes: 'Rakam sınırları içinde sistematik listele ve tüm koşulları denetle.', no: 'Önce cebirsel ilişkiyi biraz daha sadeleştir.' },
    ],
    takeaway: 'İlk rakamın sıfır olamayacağını ve sonucun istenen basamak sayısını koruduğunu doğrula.',
  },
  formula: {
    title: 'Üç basamaklı sayının çözümlemesi',
    latex: '\\overline{abc}=100a+10b+c',
    meaning: 'a yüzler, b onlar, c birler basamağındaki rakamdır. a = 1,…,9; b ve c = 0,…,9 olabilir.',
    variables: [{ symbol: 'a,b,c', meaning: '0–9 arası tam sayı rakamlar; a sıfır değildir' }],
  },
  examples: [
    {
      title: 'Seviye 1 · Rakam değeri ile basamak değerini ayır', prompt: '4267 sayısında 2 rakamının basamak değeri kaçtır?',
      steps: [
        { title: 'Konumu bul', body: '2, yüzler basamağındadır.' },
        { title: 'Basamak değerini hesapla', body: '2 × 100 = 200.' },
        { title: 'Sayı değerinden ayır', body: 'Rakamın sayı değeri 2, basamak değeri 200’dür.' },
      ], answer: '200.',
      takeaway: 'Basamak değeri rakamla basamağın 10 kuvvetinin çarpımıdır.',
    },
    {
      title: 'Seviye 2 · Sayıyı bulmadan toplamı çıkar', prompt: 'ab ve ba iki basamaklı, ab+ba = 110 ise a+b kaçtır?',
      steps: [
        { title: 'İki sayıyı aç', body: '(10a+b)+(10b+a) = 11(a+b).' },
        { title: 'İstenen ilişkiyi çöz', body: '11(a+b) = 110 olduğundan a+b = 10.' },
        { title: 'Rakam sınırını denetle', body: 'Örneğin a=4, b=6 geçerlidir: 46+64 = 110.' },
      ], answer: '10.',
      takeaway: 'Sorulan rakam toplamıysa tek tek sayı arama.',
    },
    {
      title: 'Seviye 3 · Ters üç basamaklı sayının farkını kullan', prompt: 'abc ve cba üç basamaklı, abc−cba = 198 ise a−c kaçtır?',
      steps: [
        { title: 'Basamakları aç', body: '(100a+10b+c)−(100c+10b+a) = 99(a−c).' },
        { title: 'Farkı çöz', body: '99(a−c) = 198; dolayısıyla a−c = 2.' },
        { title: 'Gereksiz bilinmeyeni bırak', body: 'b iki tarafta da silinir; b’nin değerini bulmak gerekmez.' },
      ], answer: '2.',
      takeaway: 'Ters üç basamaklı sayıların farkında orta rakam sonucu etkilemez.',
    },
    {
      title: 'Seviye 4 · Rakam aralığıyla bölünebilme', prompt: '5a3 sayısı 9 ile tam bölünüyorsa a hangi rakamdır?',
      steps: [
        { title: 'Rakam toplamını kur', body: '5+a+3 = a+8.' },
        { title: 'Uygun 9 katını seç', body: 'a bir rakam olduğundan a+8, 8 ile 17 arasındadır; bu aralıktaki tek 9 katı 9’dur.' },
        { title: 'Rakamı ve sayıyı kontrol et', body: 'a+8 = 9, a = 1. 513 ÷ 9 = 57 tam sayıdır.' },
      ], answer: '1.',
      takeaway: 'Bölünebilme kuralını rakamın 0–9 sınırıyla birlikte kullan.',
    },
    {
      title: 'Seviye 5 · Eksiksiz ve kısa liste kur', prompt: 'Rakamları farklı, rakamları toplamı 4 olan kaç üç basamaklı doğal sayı vardır?',
      steps: [
        { title: 'Yüzler basamağını sınırla', body: 'a≥1 ve a+b+c=4. Olası a değerleri 1, 2, 3, 4’tür.' },
        { title: 'Tekrarları ele', body: 'a=1 için 103 ve 130; a=2 için geçerli sayı yok; a=3 için 301 ve 310; a=4 için 400 tekrar içerir.' },
        { title: 'Listeyi kontrol et', body: '103, 130, 301, 310 sayılarının her birinde rakamlar farklı ve toplam 4’tür.' },
      ], answer: '4 sayı.',
      takeaway: 'Küçük kalan evrende kontrollü liste, rastgele denemeden güvenilirdir.',
    },
    {
      title: 'Seviye 2 · Yer değiştirmede sabiti gör', prompt: 'Üç basamaklı 4a7 sayısının yüzler ve birler basamağı yer değiştiriliyor. Yeni sayı ilkinden kaç fazladır?',
      steps: [
        { title: 'İki sayıyı çözümle', body: 'İlk sayı 407+10a, yeni sayı 704+10a’dır.' },
        { title: 'Ortak basamağı çıkar', body: '(704+10a)−(407+10a) = 297.' },
        { title: 'Yönü denetle', body: '7 yüzler basamağına geçtiği için yeni sayı büyüktür.' },
      ], answer: '297.',
      takeaway: 'Yalnız iki basamak yer değiştiriyorsa değişmeyen basamak farkta sadeleşir.',
    },
    {
      title: 'Seviye 3 · Rakam koşullarını sırayla daralt', prompt: 'İki basamaklı bir sayının rakamları toplamı 7, rakamları çarpımı 12’dir. Sayı 40’tan büyükse kaçtır?',
      steps: [
        { title: 'Rakam çiftini bul', body: 'Toplamı 7 ve çarpımı 12 olan rakamlar 3 ile 4’tür.' },
        { title: 'İki yazılışı ayır', body: 'Olası sayılar 34 ve 43’tür.' },
        { title: 'Son koşulu uygula', body: '40’tan büyük olan 43’tür.' },
      ], answer: '43.',
      takeaway: 'Rakamları bulmak sayıyı bulmak değildir; sıra koşulunu ayrıca uygula.',
    },
    {
      title: 'Seviye 4 · En küçük sayıyı soldan kur', prompt: 'Rakamları birbirinden farklı ve rakamları toplamı 8 olan en küçük üç basamaklı sayı kaçtır?',
      steps: [
        { title: 'Yüzler basamağını küçült', body: 'En küçük geçerli yüzler rakamı 1’dir.' },
        { title: 'Onlar basamağını küçült', body: '0 seçilebilir; kalan rakam 8−1−0 = 7 olur.' },
        { title: 'Tüm koşulları denetle', body: '107 üç basamaklıdır; 1, 0, 7 farklıdır ve toplamları 8’dir.' },
      ], answer: '107.',
      takeaway: 'En küçük sayı için soldan sağa karar ver; ilk basamağa sıfır koyma.',
    },
    {
      title: 'Seviye 5 · Olasılıkları düzenli say', prompt: '0, 2, 5 ve 7 rakamlarıyla, rakamları farklı, 500’den büyük kaç üç basamaklı sayı yazılabilir?',
      steps: [
        { title: 'Yüzler basamağını sınırla', body: '500’den büyük olmak için yüzler basamağı 5 veya 7 olmalıdır.' },
        { title: 'Her durumdaki seçenekleri say', body: 'Yüzler rakamı seçilince kalan üç rakamdan onlar için 3, birler için 2 seçenek vardır: 3×2 = 6.' },
        { title: 'Ayrık durumları topla', body: '5 ile başlayan 6, 7 ile başlayan 6 sayı vardır; toplam 12.' },
      ], answer: '12 sayı.',
      takeaway: 'Baştaki rakamı seçtikten sonra kalan basamakları çarpma ilkesiyle say.',
    },
    {
      title: 'Seviye 5 · Bir rakamın kaç kez yazıldığını say', prompt: '1’den 99’a kadar doğal sayılar yazıldığında 2 rakamı toplam kaç kez kullanılır?',
      steps: [
        { title: 'Onlar basamağını say', body: '20, 21, …, 29 sayılarında onlar basamağında 2 on kez görünür.' },
        { title: 'Birler basamağını say', body: '2, 12, 22, …, 92 sayılarında birler basamağında 2 on kez görünür.' },
        { title: 'Görünme sayısını topla', body: 'Toplam 10+10 = 20. 22’de iki adet 2 bulunduğu için iki kez sayılması doğrudur.' },
      ], answer: '20 kez.',
      takeaway: 'Rakamın geçtiği sayı adedini değil, yazılan rakam adedini say.',
    },
  ],
  traps: [
    { title: 'Yanyana yazımı çarpım sanma', wrong: 'ab sayısını a×b olarak yazdım.', right: 'İki basamaklı ab = 10a+b’dir.', body: 'a=2, b=3 için 23 sayısı 6 değildir; basamak değeri korunmalıdır.' },
    { title: 'Başa sıfır koyma', wrong: '047’yi üç basamaklı sayı saydım.', right: '047 yazılışı 47 değerindedir ve iki basamaklıdır.', body: 'İlk basamağın sıfırdan farklı olması, yalnız biçim değil sayının basamak sayısı koşuludur.' },
  ],
  checkpoints: [
    { prompt: 'ab−ba = 27 ise a−b kaçtır? ab ve ba iki basamaklıdır.', hint: 'Farkı 9(a−b) biçiminde yaz.', answer: '9(a−b)=27; a−b=3. Örneğin 52−25=27 koşulu sağlar.' },
    { prompt: 'Rakamları farklı en küçük üç basamaklı pozitif sayı nedir?', hint: 'Önce yüzler basamağını, sonra onlar basamağını küçült.', answer: '102. Yüzler 1, onlar kullanılmamış en küçük rakam 0, birler 0 ve 1’den farklı en küçük rakam 2’dir. 100 ve 101 farklı rakam koşulunu sağlamaz.' },
    { prompt: '3a8 sayısının yüzler ve birler basamağı yer değiştirildiğinde yeni sayı kaç artar?', hint: 'İki sayıyı 308+10a ve 803+10a biçiminde yaz.', answer: '(803+10a)−(308+10a) = 495 artar.' },
    { prompt: '0, 1, 4 ve 8 rakamlarıyla rakamları farklı, 400’den büyük kaç üç basamaklı sayı yazılır?', hint: 'Yüzler basamağı yalnız 4 veya 8 olabilir.', answer: 'Her yüzler seçimi için 3×2 = 6 sayı vardır. İki seçim toplam 12 sayı verir.' },
    { prompt: '1’den 99’a kadar yazılan sayılarda 5 rakamı kaç kez geçer?', hint: 'Onlar ve birler basamağını ayrı say; 55’i iki kez say.', answer: '50–59 arasında onlar basamağında 10, 5,15,…,95 arasında birler basamağında 10 kez; toplam 20 kez.' },
  ],
  simulation: {
    title: 'Ters sayı ile iki koşul',
    passage: 'ab ve ba iki basamaklı doğal sayılardır. ab−ba = 36 ve a+b = 10’dur.',
    question: 'ab sayısı kaçtır?',
    options: [
      { text: '37', explanation: '37 ters yöndeki yazılıştır; 37−73 = −36 olur.' },
      { text: '64', explanation: '6+4=10 sağlanır; fakat 64−46 = 18 olduğundan fark koşulu sağlanmaz.' },
      { text: '73', explanation: '9(a−b)=36, a−b=4. a+b=10 ile a=7, b=3; ab=73.' },
      { text: '82', explanation: '8+2=10 sağlanır; fakat 82−28 = 54 olur.' },
      { text: '91', explanation: '9+1=10 sağlanır; fakat 91−19 = 72 olur.' },
    ],
    answer_index: 2,
    stem_analysis: 'İlk koşul rakamların farkını, ikinci koşul toplamını verir. İki denklemden rakamlar çıkar.',
    critical_point: 'ab ile ba çarpım değildir; 10a+b ve 10b+a olarak aç.',
    takeaway: 'Bulduğun 73 sayısını iki koşulda da kontrol et: 73−37=36 ve 7+3=10.',
  },
  simulations: [
    {
      title: 'Kodun iki koşulunu birlikte say',
      passage: '0, 2, 4 ve 7 rakamları birer kez kullanılarak dört basamaklı sayılar oluşturuluyor. Sayı 4000’den büyük ve birler basamağı 2’dir.',
      question: 'Bu koşulları sağlayan kaç farklı sayı vardır?',
      options: [
        { text: '0', explanation: '0 yalnız ilk basamağa konamaz; ortadaki basamaklarda kullanılabilir.' },
        { text: '2', explanation: 'Yüzler ve onlar basamağındaki iki farklı sıralamadan yalnız birini sayar.' },
        { text: '4', explanation: 'Binler basamağı 4 veya 7 olur. Her seçimden sonra kalan iki rakam iki sırayla yazılır: 2×2=4.' },
        { text: '6', explanation: 'Binler basamağını sabitlemeden 3×2 saymak 4000’den büyük olma koşulunu korumaz.' },
        { text: '8', explanation: 'Birler basamağını 2’ye sabitlemeyip başka bitişleri de sayar.' },
      ],
      answer_index: 2,
      stem_analysis: 'Birler basamağı sabit; binler basamağı 4 veya 7; ortadaki rakamlar sıralanır.',
      critical_point: '0 ortadaki basamaklarda kullanılabilir, ilk basamakta kullanılamaz.',
      takeaway: '4 ile ve 7 ile başlayan durumları ayrı say; son basamağı 2 olarak sabit tut.',
    },
  ],
  quizzes: [
    { question: 'Üç basamaklı abc sayısının çözümlemesi hangisidir?', options: ['a+b+c', '100a+10b+c', '10a+10b+c', 'a×b×c'], answer_index: 1, explanation: 'Yüzler basamağı 100a, onlar 10b, birler c değerini taşır.', purpose: 'concept' },
    { question: 'ab ve ba iki basamaklıysa ab−ba hangi ifadeye eşittir?', options: ['a−b', '9(a−b)', '11(a+b)', '10(a−b)'], answer_index: 1, explanation: '(10a+b)−(10b+a)=9(a−b).', purpose: 'apply' },
    { question: 'Rakamları farklı en küçük üç basamaklı sayı hangisidir?', options: ['100', '101', '102', '110'], answer_index: 2, explanation: '100, 101 ve 110 tekrar eden rakam içerir. 102 hem üç basamaklı hem farklı rakamlıdır.', purpose: 'error' },
    { question: '2a9 sayısının yüzler ve birler basamağı yer değişince sayı kaç artar?', options: ['99', '297', '693', '900'], answer_index: 2, explanation: '9a2−2a9 = (902+10a)−(209+10a) = 693.', purpose: 'apply' },
    { question: '0, 3 ve 6 rakamlarıyla rakamları farklı kaç üç basamaklı sayı yazılır?', options: ['2', '3', '4', '6'], answer_index: 2, explanation: 'İlk basamak 3 veya 6 olur; kalan iki basamak 2 farklı sırayla yazılır: 2×2=4.', purpose: 'reason' },
  ],
  finalFacts: [
    'Rakam 0–9 arası semboldür; sayı bu rakamların yer değerleriyle oluşur.',
    'ab = 10a+b; abc = 100a+10b+c.',
    'İlk rakam sıfır olamaz; diğer basamaklarda sıfır olabilir.',
    'ab+ba = 11(a+b), ab−ba = 9(a−b).',
    'abc−cba = 99(a−c); orta basamak sadeleşir.',
    '“Farklı rakam” koşulunu işlemden sonra yeniden denetle.',
  ],
  next: { body: 'Basamak çözümlemesini bölünebilme ve kalan ilişkileriyle birleştir.', topics: ['Bölme ve Bölünebilme'] },
})
