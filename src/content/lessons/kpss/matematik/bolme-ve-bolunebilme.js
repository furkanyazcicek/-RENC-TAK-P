import { createKpssMathLesson } from './factory.js'

export default createKpssMathLesson({
  slug: 'kpss-matematik-bolme-ve-bolunebilme',
  topic: 'Bölme ve Bölünebilme',
  order: 3,
  minutes: 70,
  prerequisites: [
    { topic: 'Temel Kavramlar', why: 'Tam sayı, çarpan ve eşitlik koşullarını ayırmak gerekir.' },
    { topic: 'Sayı Basamakları', why: 'Rakam toplamı ve son basamak koşullarını okuyabilmek gerekir.' },
  ],
  outcomes: [
    'Bölünen = bölen × bölüm + kalan eşitliğini kalan sınırıyla birlikte kullanırım.',
    'Bölünebilme kuralını rakam koşuluna çevirip geçerli rakamları seçerim.',
    'Toplam, çarpım ve büyük sayılarda kalanı sayıların kendisini bulmadan hesaplarım.',
  ],
  lead: 'Bölme eşitliğini kur; kalanı ve rakam sınırlarını ayrıca denetle.',
  introduction: 'Bir tam sayının pozitif d sayısına bölümünde sayı d·q+r biçiminde yazılır. Burada q tam sayı, kalan r ise 0 ≤ r < d koşulunu sağlar. İşlem doğru görünse bile kalan bölen kadar büyükse “bölme sonucu” geçerli değildir. Tam bölünmede kalan sıfırdır.\n\nBölünebilme kuralları rakamları rastgele denemek için değil, olasılıkları hızlı daraltmak içindir. 3 ve 9 için rakam toplamı; 4 için son iki, 8 için son üç basamak; 2, 5 ve 10 için son basamak kullanılır. Birden çok koşul varsa her birini aynı sayıda yeniden kontrol et.',
  why: {
    question: 'Bir sayıya 3 ekleyince kalan neden 3 artar gibi görünür?',
    body: 'n = d·q+r ise n+3 = d·q+(r+3) olur. r+3 < d olduğunda yeni kalan doğrudan r+3’tür. r+3 ≥ d ise bir d daha bölüme aktarılır ve kalan r+3−d olur. Dolayısıyla kalanlar d’ye göre değerlendirilir; kalanı d veya daha büyük bırakmayız.',
  },
  concepts: [
    { term: 'Bölme eşitliği ve kalan sınırı', body: 'Pozitif d için n=dq+r ve 0≤r<d. “Kalan 5” deniyorsa bölen en az 6’dır. Negatif bölünenlerde de kalan bu aralıkta seçilir: −17=5·(−4)+3.' },
    { term: 'Son basamağa bakan kurallar', body: '2’ye bölünme için son rakam çift; 5 için 0 veya 5; 10 için 0 olmalıdır. 4 için son iki, 8 için son üç basamağın oluşturduğu sayı incelenir. 6’ya tam bölünme, hem 2’ye hem 3’e tam bölünmeyi gerektirir.' },
    { term: 'Rakam toplamı ve 11', body: '3 ve 9’a bölünmede rakam toplamı kullanılır. 11’de sağdan başlayarak birer atlayarak alınan rakamların toplamları farkı 11’in katı olmalıdır; 0 da 11’in katıdır.' },
    { term: 'Kalanla işlem', body: 'a sayısı d ile bölümden r, b sayısı s kalanını veriyorsa a+b için r+s, ab için rs bulunur; sonuç d’ye göre yeniden kalan hâline getirilir. d’ye tam bölünen terimler kalanı değiştirmez.' },
  ],
  quickFacts: [
    'Kalan her zaman 0 ile bölen−1 arasındadır; bölen pozitif alınır.',
    'Tam bölünme, kalan 0 demektir.',
    '3 ve 9 rakam toplamına; 4 son iki, 8 son üç basamağa bakar.',
    '6’ya bölünme için 2 ve 3 koşullarının ikisi de gerekir.',
    'Bir sayının 11’e bölünmesinde dönüşümlü rakam toplamları farkı kullanılır.',
    'Kalanları topladıktan veya çarptıktan sonra tekrar bölene göre indir.',
  ],
  method: {
    title: 'Hangi bilgiyi önce kullanacağım?',
    intro: 'Önce bölüm-kalan eşitliği mi, rakam koşulu mu verildiğini ayır.',
    checks: [
      { question: 'Bölüm ve kalan birlikte verilmiş mi?', yes: 'n=dq+r yaz; r<d koşulunu ayrıca denetle.', no: 'Sayıyı gereksiz yere bölmeye başlama.' },
      { question: 'Bilinmeyen rakam ve bölünebilme var mı?', yes: 'En seçici son basamak veya rakam toplamı kuralıyla adayları daralt.', no: 'Kalanı cebirsel biçimde taşı.' },
      { question: 'Birden çok sayı veya büyük üs var mı?', yes: 'Her parçanın yalnız kalanını bul; toplam veya çarpımı bölene göre indir.', no: 'Doğrudan bölme yeterliyse kısa işlemi yap.' },
    ],
    takeaway: 'Son adayın hem bütün bölünebilme koşullarını hem de rakam ve kalan sınırlarını sağladığını göster.',
  },
  formula: {
    title: 'Bölme algoritması',
    latex: 'n=dq+r,\\qquad 0\\le r<d\\quad(d>0)',
    meaning: 'n bölünen, d pozitif bölen, q tam sayı bölüm, r kalandır. Tam bölünmede r=0 olur.',
    variables: [
      { symbol: 'n,d,q,r', meaning: 'Sırasıyla bölünen, bölen, bölüm ve kalan' },
    ],
  },
  examples: [
    {
      title: 'Seviye 1 · Bölme eşitliğini kur', prompt: '247 sayısının 9 ile bölümünden bölüm ve kalan kaçtır?',
      steps: [
        { title: 'En yakın küçük katı bul', body: '9×27=243; sonraki kat 252 sayıyı aşar.' },
        { title: 'Kalanı çıkar', body: '247−243=4, yani 247=9×27+4.' },
        { title: 'Sınırı denetle', body: '0≤4<9; bölüm 27 ve kalan 4 geçerlidir.' },
      ], answer: 'Bölüm 27, kalan 4.', takeaway: 'Kalanı yazdıktan sonra bölenle karşılaştır.',
    },
    {
      title: 'Seviye 2 · Böleni kalandan bul', prompt: '71 sayısı pozitif d sayısına bölündüğünde bölüm 5, kalan 6’dır. d kaçtır?',
      steps: [
        { title: 'Eşitliği yaz', body: '71=5d+6.' },
        { title: 'Böleni çöz', body: '65=5d olduğundan d=13.' },
        { title: 'Geçerliliği sınırla', body: '6<13 olduğu için verilen kalan mümkündür.' },
      ], answer: '13.', takeaway: 'Bölme eşitliğinden çıkan bölen, kalandan büyük olmalıdır.',
    },
    {
      title: 'Seviye 2 · Rakam toplamını kullan', prompt: '5a2 sayısı 3’e tam bölünüyorsa a hangi rakamlar olabilir?',
      steps: [
        { title: 'Toplamı kur', body: 'Rakam toplamı 5+a+2=a+7’dir.' },
        { title: '3 katlarını seç', body: 'a+7, 7 ile 16 arasındadır. Bu aralıktaki 3 katları 9, 12 ve 15’tir.' },
        { title: 'Rakamları bul', body: 'a sırasıyla 2, 5 veya 8 olabilir; hepsi 0–9 aralığındadır.' },
      ], answer: '2, 5 ve 8.', takeaway: 'Rakam aralığını kullanarak yalnız olası katları dene.',
    },
    {
      title: 'Seviye 3 · İki kuralı birlikte uygula', prompt: '3a5b sayısı hem 10’a hem 9’a tam bölünüyorsa a ve b kaçtır?',
      steps: [
        { title: 'Son rakamı sabitle', body: '10’a bölünebilmesi için b=0 olmalıdır.' },
        { title: 'Rakam toplamını kur', body: '3+a+5+0=a+8. 8–17 aralığındaki tek 9 katı 9’dur.' },
        { title: 'Adayı kontrol et', body: 'a=1 ve b=0; 3150’nin rakam toplamı 9, son rakamı 0’dır.' },
      ], answer: 'a=1, b=0.', takeaway: 'Kurallar bağımsız uygulanır, son sayı ikisini birden sağlamalıdır.',
    },
    {
      title: 'Seviye 3 · Son iki basamağı oku', prompt: '72a4 sayısı 4’e tam bölünüyorsa a kaç farklı rakam olabilir?',
      steps: [
        { title: 'İlgili parçayı al', body: '4 kuralı için yalnız a4 son iki basamağı incelenir.' },
        { title: 'Olasılıkları sırala', body: '04, 24, 44, 64 ve 84; 4’ün katıdır. a=0,2,4,6,8 olur.' },
        { title: 'Sayı koşulunu denetle', body: 'İlk rakam 7 olduğundan a=0 da dört basamaklı sayıyı bozmaz.' },
      ], answer: '5 farklı rakam.', takeaway: 'Son iki basamaktaki sıfır kullanılabilir; ilk basamak koşuluyla karıştırma.',
    },
    {
      title: 'Seviye 3 · Kalanları çarp', prompt: 'x sayısının 6 ile bölümünden kalan 4, y sayısının kalanı 5 ise xy’nin kalanı kaçtır?',
      steps: [
        { title: 'Sayıları kalanla yaz', body: 'x=6a+4 ve y=6b+5.' },
        { title: 'Kalan çarpımını bul', body: 'Çarpımın 6’ya bölünmeyen kısmı 4×5=20’dir.' },
        { title: 'Yeniden indir', body: '20=6×3+2; xy’nin kalanı 2’dir.' },
      ], answer: '2.', takeaway: 'Kalanların çarpımı böleni aşarsa yeniden kalan bul.',
    },
    {
      title: 'Seviye 4 · Negatif sayıda kalanı doğru seç', prompt: '−17 sayısının 5 ile bölümünden kalan kaçtır? Kalan 0 ile 4 arasında seçilecektir.',
      steps: [
        { title: 'Pozitif kalanlı eşitlik ara', body: '−17=5×(−4)+3.' },
        { title: 'Sınırı denetle', body: '0≤3<5; bu yüzden kalan 3’tür.' },
        { title: 'Yanlış kısa yolu ele', body: '−17=5×(−3)−2 yazımı kalan −2 verdiği için istenen kalan tanımına uymaz.' },
      ], answer: '3.', takeaway: 'Negatif bölünen için de kalan negatif olmaz; bölüm değişebilir.',
    },
    {
      title: 'Seviye 4 · 11 kuralında sıfırı unutma', prompt: '4a2 sayısı 11’e tam bölünüyorsa a kaçtır?',
      steps: [
        { title: 'Dönüşümlü toplamları ayır', body: 'Dıştaki basamakların toplamı 4+2=6; ortadaki rakam a’dır.' },
        { title: 'Farkı kullan', body: '6−a, −3 ile 6 arasındadır; bu aralıktaki tek 11 katı 0’dır.' },
        { title: 'Kontrol et', body: 'a=6, sayı 462 olur; 462=11×42.' },
      ], answer: '6.', takeaway: '11 kuralında dönüşümlü toplamların farkı 0 da olabilir.',
    },
    {
      title: 'Seviye 5 · Ardışık sayıların ortak katını kanıtla', prompt: 'n bir tam sayıysa n(n+1)(n+2) çarpımı neden daima 6’ya bölünür?',
      steps: [
        { title: '2 koşulunu göster', body: 'Ardışık üç sayıdan en az biri çifttir.' },
        { title: '3 koşulunu göster', body: 'Ardışık üç sayıdan tam biri 3’e bölünür.' },
        { title: 'Koşulları birleştir', body: 'Çarpım hem 2’ye hem 3’e bölünür. 2 ve 3 aralarında asal olduğundan 6’ya da bölünür.' },
      ], answer: 'Çarpım her tam sayı n için 6’nın katıdır.', takeaway: 'Birkaç örnek denemek yerine bütün ardışık üçlüleri kapsayan gerekçe kur.',
    },
    {
      title: 'Seviye 5 · Büyük üssün yalnız kalanını taşı', prompt: '10⁶+1 sayısının 7 ile bölümünden kalan kaçtır?',
      steps: [
        { title: 'Küçük eşdeğeri bul', body: '1001=7×143 olduğundan 1000 sayısı 7’ye göre −1 kalanını temsil eder.' },
        { title: 'Üsse uygula', body: '10⁶=1000²; kalan davranışı (−1)²=1 olur.' },
        { title: 'Son terimi ekle', body: '10⁶+1 için kalan 1+1=2’dir.' },
      ], answer: '2.', takeaway: 'Büyük sayıyı yazmadan uygun küçük parçanın kalanını kullan.',
    },
  ],
  traps: [
    { title: 'Kalanı bölen kadar bırakma', wrong: '29=5×4+9 yazıp kalanı 9 buldum.', right: '29=5×5+4; kalan 4’tür.', body: '9, bölen 5’ten büyük olduğu için bir 5 daha bölüme aktarılır.' },
    { title: '6 kuralını yalnız 3 sanma', wrong: 'Rakam toplamı 3’ün katıysa sayı kesin 6’ya bölünür.', right: '6 için sayı hem çift hem 3’ün katı olmalıdır.', body: '15’in rakam toplamı 6’dır; fakat 15 tek olduğundan 6’ya bölünmez.' },
  ],
  checkpoints: [
    { prompt: '89 sayısı d’ye bölününce bölüm 6, kalan 5 ise d kaçtır?', hint: '89=6d+5 yaz; sonra 5<d mi bak.', answer: '84=6d, d=14. Kalan 5<14 koşulunu sağlar.' },
    { prompt: '6a8 sayısı 9’a tam bölünüyorsa a kaçtır?', hint: 'Rakam toplamı 14+a’dır.', answer: '14+a aralığı 14–23; tek uygun 9 katı 18’dir. a=4.' },
    { prompt: 'a sayısı 8 ile bölümünden 6, b sayısı 8 ile bölümünden 7 kalanını veriyor. a+b’nin kalanı kaçtır?', hint: '6+7=13 sayısını 8’e göre indir.', answer: '13=8+5 olduğundan a+b’nin 8 ile bölümünden kalan 5’tir.' },
    { prompt: '4a6 sayısı 6’ya tam bölünüyorsa a hangi rakamlar olabilir?', hint: 'Sayı zaten çift; rakam toplamını 3’e göre incele.', answer: '4+a+6=10+a, 3’ün katı olmalı. 10–19 aralığındaki 12,15,18 değerleri a=2,5,8 verir.' },
    { prompt: '−23 sayısının 6 ile bölümünden kalan kaçtır? Kalan negatif olamaz.', hint: '−23=6q+r ve 0≤r<6 yaz.', answer: '−23=6×(−4)+1; kalan 1’dir.' },
  ],
  simulation: {
    title: 'İki bölünebilme koşulundan rakam seç',
    passage: '3a6 üç basamaklı sayısı hem 9’a hem 4’e tam bölünmektedir. a bir rakamdır.',
    question: 'a kaçtır?',
    options: [
      { text: '0', explanation: 'Rakam toplamı 9’dur; ancak 306’nın son iki basamağı 06, 4’e bölünmez.' },
      { text: '3', explanation: 'Rakam toplamı 12 olduğundan 9 koşulu sağlanmaz.' },
      { text: '6', explanation: '366’nın son iki basamağı 66, 4’e bölünmez; rakam toplamı da 15’tir.' },
      { text: '8', explanation: '386’nın rakam toplamı 17’dir; 9 koşulu sağlanmaz.' },
      { text: '9', explanation: 'Rakam toplamı 18, son iki basamak 96’dır; 396 hem 9’a hem 4’e bölünür.' },
    ],
    answer_index: 4,
    stem_analysis: '9 kuralı a için 0 veya 9 adayını verir; 4 kuralı son iki basamak üzerinden birini eler.',
    critical_point: 'Bir koşuldan çıkan adayı diğer koşulda tekrar denetle.',
    takeaway: 'a=9 için 396÷9=44 ve 396÷4=99; iki koşul birlikte sağlanır.',
  },
  simulations: [
    {
      title: 'Kalanı sayıyı bulmadan hesapla',
      passage: 'n pozitif tam sayısının 7 ile bölümünden kalan 5’tir.',
      question: '3n+4 sayısının 7 ile bölümünden kalan kaçtır?',
      options: [
        { text: '1', explanation: 'Yalnız 3+4 işlemini kalan gibi almak, n’nin verilen kalanını kullanmaz.' },
        { text: '2', explanation: '19’un 7’ye bölünmesinde iki tam yedili çıktıktan sonra 5 kalır; 2 bölümle karıştırılmıştır.' },
        { text: '3', explanation: 'n yerine bölümü veya rastgele bir sayı koymak verilen 5 kalanını korumaz.' },
        { text: '5', explanation: 'n=7k+5 ise 3n+4=21k+19=7(3k+2)+5.' },
        { text: '6', explanation: '3×5+4=19’un 7’ye bölümünde kalan 6 değil 5’tir.' },
      ],
      answer_index: 3,
      stem_analysis: 'n’nin kendisi bilinmez; n=7k+5 yazmak yeterlidir.',
      critical_point: 'Yeni kalan 0–6 aralığında olmalıdır.',
      takeaway: '3n+4 için yalnız 3×5+4=19 sayısını 7’ye göre indir.',
    },
  ],
  quizzes: [
    { question: 'Bölme eşitliğinde bölen 8 ise kalan hangisi olabilir?', options: ['−1', '7', '8', '11'], answer_index: 1, explanation: 'Kalan 0≤r<8 koşulunu sağlar; seçeneklerden yalnız 7 uygundur.', purpose: 'concept' },
    { question: '7a2 sayısı 3’e tam bölünüyorsa a aşağıdakilerden hangisi olabilir?', options: ['1', '2', '3', '5'], answer_index: 2, explanation: 'Rakam toplamı 9+a’dır; a=3 için 12, 3’ün katıdır.', purpose: 'apply' },
    { question: 'Bir sayının 6’ya tam bölünmesi için hangisi yeterlidir?', options: ['Yalnız 2’ye bölünmesi', 'Yalnız 3’e bölünmesi', 'Hem 2’ye hem 3’e bölünmesi', 'Rakam toplamının çift olması'], answer_index: 2, explanation: '6=2×3 ve 2 ile 3 aralarında asaldır; iki koşul birlikte gerekir.', purpose: 'error' },
    { question: 'x’in 5 ile bölümünden kalan 4 ise 2x+3’ün kalanı kaçtır?', options: ['0', '1', '2', '4'], answer_index: 1, explanation: '2×4+3=11; 11’in 5 ile bölümünden kalan 1’dir.', purpose: 'apply' },
    { question: '11’e tam bölünebilme denetiminde 572 sayısı için dönüşümlü toplamların farkı kaçtır?', options: ['0', '2', '4', '14'], answer_index: 0, explanation: '(5+2)−7=0; bu nedenle 572, 11’e tam bölünür.', purpose: 'reason' },
  ],
  finalFacts: [
    'n=dq+r yaz; d>0 ve 0≤r<d koşulunu hiçbir zaman atlama.',
    '3 ve 9’da rakam toplamı; 4’te son iki, 8’de son üç basamak kullanılır.',
    '6’ya bölünme için hem 2 hem 3 gerekir.',
    '11 kuralında dönüşümlü rakam toplamları farkı 0 da olabilir.',
    'Toplam ve çarpımın kalanını, parçaların kalanlarını kullanarak bul; yeniden d’ye göre indir.',
    'Bilinmeyen rakam bulunduğunda başlangıçtaki bütün bölünebilme koşullarında kontrol et.',
  ],
  next: { body: 'Bölünebilme ve ortak çarpan bilgisini en büyük ortak bölen ve en küçük ortak kata taşı.', topics: ['OBEB - OKEK'] },
})
