import { createKpssMathLesson } from './factory.js'

export default createKpssMathLesson({
  slug: 'kpss-matematik-temel-kavramlar',
  topic: 'Temel Kavramlar',
  order: 1,
  minutes: 65,
  prerequisites: [{ topic: 'Dört işlem ve sayı doğrusu', why: 'İşlem sırası, sıralama ve tam sayı aralıklarını okuyabilmek gerekir.' }],
  outcomes: [
    'Sayı kümesi, işaret ve tek-çift koşullarını birbirine karıştırmadan kullanırım.',
    'Ardışık sayı ifadelerini bir değişkenle kurup istenen değeri bulurum.',
    '“Kesinlikle” yargısını gerekçeyle veya karşı örnekle sınarım.',
  ],
  lead: 'Önce sayı evrenini ve koşulları belirle; sonra kısa işlemi yap.',
  introduction: 'KPSS sayısal akıl yürütmede küçük bir işlem bile birkaç koşulu birlikte okumayı gerektirebilir. “Tam sayı”, “pozitif”, “farklı” ve “ardışık” sözleri çözümün sınırlarını koyar. Bir koşulu atlamak, doğru hesapla yanlış seçeneğe götürür.\n\nÖrneğin 0 bir tam sayı ve çift sayıdır; pozitif değildir. “Pozitif tam sayı” istendiğinde 0 elenir. Dört işlemde de parantez ve üs önce, çarpma ile bölme kendi aralarında soldan sağa, toplama ile çıkarma kendi aralarında soldan sağa uygulanır. Sonucu bulduğunda bütün koşulları yeniden kontrol et.',
  why: {
    question: 'İki tek sayının toplamı neden daima çifttir?',
    body: 'Tek tam sayıları 2a+1 ve 2b+1 biçiminde yaz. Toplamları 2a+2b+2 = 2(a+b+1) olur. Parantez içi tam sayı olduğundan toplam 2’nin katıdır. Tek bir örnek genel kuralı kanıtlamaz; bu temsil bütün tam sayılar için çalışır.',
  },
  concepts: [
    { term: 'Sayı kümesi ve işaret', body: 'Tam sayılar negatif tam sayıları, 0’ı ve pozitif tam sayıları kapsar. 0 ne pozitif ne negatiftir. Doğal sayıların 0’ı içerdiği kabul edilir; “pozitif doğal sayı” denirse 0 dışarıda kalır. Kesirli bir sayı tam sayı olmadıkça tek veya çift diye sınıflandırılmaz.' },
    { term: 'Tek ve çift', body: 'k bir tam sayı iken 2k çift, 2k+1 tek tam sayıdır. İki tek sayının toplamı çift; tek ile çiftin toplamı tek; çarpımda en az bir çift çarpan varsa sonuç çifttir.' },
    { term: 'Ardışıklık', body: 'Ardışık tam sayılar n, n+1, n+2; ardışık çift sayılar 2k, 2k+2, 2k+4 biçiminde yazılır. Ardışık sayıların farkı 1, ardışık çift veya tek sayıların farkı 2’dir.' },
    { term: 'Kesinlik ve karşı örnek', body: '“Her zaman” denilen bir önermeyi doğrulamak için genel gerekçe gerekir. Yanlışlığını göstermek için koşulları sağlayan tek bir karşı örnek yeterlidir. Negatif sayılar, 0 ve eşitlik sınırları iyi kontrol noktalarıdır.' },
  ],
  quickFacts: [
    '0 çift tam sayıdır; pozitif veya negatif değildir.',
    'En küçük pozitif tam sayı 1, en büyük negatif tam sayı -1’dir.',
    'Tek-çift yalnız tam sayılar için söylenir.',
    'Toplam tekse iki tam sayıdan biri tek, diğeri çifttir; çarpımları çifttir.',
    'Çarpma ve bölme eş önceliklidir; soldan sağa ilerlenir.',
    'Ardışık çift sayılarda fark 2’dir; 1 değildir.',
  ],
  method: {
    title: 'Koşulları hangi sırayla okuyacağım?',
    lead: 'Önce izin verilen sayıları daralt, sonra işlemi yap.',
    intro: 'Soru kısa görünse de en az bir sınır veya tür koşulu taşıyabilir.',
    checks: [
      { question: 'Sayıların türü belirtilmiş mi?', yes: 'Tam, pozitif, farklı veya tek-çift koşullarını ayrı yaz.', no: 'Soru tanımındaki evreni ara; varsayım ekleme.' },
      { question: 'Ardışıklık var mı?', yes: 'Tek değişken ve sabit farkla model kur.', no: 'Sayıları ilişki kurulmadan eşitleme.' },
      { question: '“Kesinlikle / her zaman” mı soruluyor?', yes: 'Genel cebirsel gerekçe kur veya karşı örnek ara.', no: 'Verilen özel değerleri işlem sırasıyla hesapla.' },
    ],
    takeaway: 'En sonda bulunan sayının işaret, tamlık ve farklılık koşullarını tek tek denetle.',
  },
  formula: {
    title: 'Tek, çift ve ardışık sayı modeli',
    latex: '2k,\\quad 2k+1,\\quad n,\\;n+1,\\;n+2',
    meaning: 'k ve n tam sayıdır. İlk ikisi çift ve tek sayıyı, son üçü ardışık tam sayıları temsil eder.',
    variables: [{ symbol: 'k,n', meaning: 'Tam sayılar' }],
  },
  examples: [
    {
      title: 'Seviye 1 · İşlem önceliğini koru', prompt: '30 − 18 ÷ 3 × 2 işleminin sonucu kaçtır?',
      steps: [
        { title: 'Eş önceliği soldan sağa uygula', body: '18 ÷ 3 = 6; ardından 6 × 2 = 12.' },
        { title: 'Çıkarmayı bitir', body: '30 − 12 = 18.' },
        { title: 'Yazımı kontrol et', body: 'İfade 30 − ((18 ÷ 3) × 2) biçiminde okunur; 18 ÷ (3 × 2) değildir.' },
      ], answer: '18.',
      takeaway: 'Çarpma, bölmeden üstün değildir; aynı sıradakiler soldan sağa yapılır.',
    },
    {
      title: 'Seviye 2 · Açık ve kapalı sınırı ayır', prompt: '−3 < x ≤ 2 ve x tam sayı ise x kaç farklı değer alır?',
      steps: [
        { title: 'Sol sınırı oku', body: '−3 açık sınırdır; x = −3 alınmaz.' },
        { title: 'Sağ sınırı oku', body: '2 kapalı sınırdır; x = 2 alınır.' },
        { title: 'Listele', body: '−2, −1, 0, 1, 2 olmak üzere beş değer vardır.' },
      ], answer: '5 değer.',
      takeaway: '0’ı atlama; açık ve kapalı uçları ayrı denetle.',
    },
    {
      title: 'Seviye 3 · Ardışık sayıyı tek değişkenle yaz', prompt: 'Ardışık üç tam sayının toplamı 45 ise en büyük sayı kaçtır?',
      steps: [
        { title: 'Model kur', body: 'Sayılar n, n+1 ve n+2 olsun.' },
        { title: 'Toplamı çöz', body: '3n+3 = 45; 3n = 42 ve n = 14.' },
        { title: 'Sorulana dön', body: 'Sayılar 14, 15, 16’dır. En büyüğü 16’dır.' },
      ], answer: '16.',
      takeaway: 'Ortanca sayı toplamın üçte biridir; bu kısa kontrol 15 sonucunu verir.',
    },
    {
      title: 'Seviye 4 · En büyük çarpımı koşulla bul', prompt: 'Toplamları 13 olan iki pozitif tam sayının çarpımı en çok kaçtır?',
      steps: [
        { title: 'Toplama yakın iki sayı seç', body: 'Sabit toplamda çarpım, sayılar birbirine yaklaştıkça büyür; 13’ün yarısına en yakın tam sayılar 6 ve 7’dir.' },
        { title: 'Çarpımı bul', body: '6 × 7 = 42.' },
        { title: 'Komşu çiftle sınırla', body: '5 × 8 = 40 ve 4 × 9 = 36. Yakınlıktan uzaklaşınca çarpım küçülür.' },
      ], answer: '42.',
      takeaway: 'Sabit toplamda pozitif tam sayıların en büyük çarpımı, mümkün olan en yakın ikilidedir.',
    },
    {
      title: 'Seviye 5 · Değer bulmadan kesin sonuca ulaş', prompt: 'a ve b tam sayı, a+b tek ise a×b tek olabilir mi?',
      steps: [
        { title: 'Toplamın tekliğini yorumla', body: 'Toplam tekse sayılardan biri tek, diğeri çifttir.' },
        { title: 'Çarpıma geç', body: 'Çift çarpan içeren her tam sayı çarpımı çifttir.' },
        { title: 'Genel sonucu söyle', body: 'a×b tek olamaz; her geçerli a,b için çifttir.' },
      ], answer: 'Hayır; çarpım kesinlikle çifttir.',
      takeaway: 'Soru yalnız sayı özelliğini soruyorsa sayıları tek tek çözmeye çalışma.',
    },
    {
      title: 'Seviye 2 · İşaret ve üs sırasını ayır', prompt: '−3² + (−3)² işleminin sonucu kaçtır?',
      steps: [
        { title: 'Parantezsiz terimi oku', body: '−3² = −(3²) = −9; üs yalnız 3’e uygulanır.' },
        { title: 'Parantezli terimi oku', body: '(−3)² = (−3)×(−3) = 9.' },
        { title: 'Topla', body: '−9+9 = 0.' },
      ], answer: '0.',
      takeaway: 'Eksi işaretinin üsse girip girmediğine parantez karar verir.',
    },
    {
      title: 'Seviye 3 · Ardışık tek sayıları modelle', prompt: 'Ardışık dört pozitif tek tam sayının toplamı 64 ise en büyüğü kaçtır?',
      steps: [
        { title: 'Sabit farkı yaz', body: 'Sayılar n, n+2, n+4, n+6 olsun; n pozitif tek tam sayıdır.' },
        { title: 'Toplamı çöz', body: '4n+12 = 64; n = 13.' },
        { title: 'Son sayıyı kontrol et', body: '13, 15, 17, 19 toplamı 64’tür. En büyük 19’dur.' },
      ], answer: '19.',
      takeaway: 'Ardışık tek veya çift sayılarda fark 2’dir.',
    },
    {
      title: 'Seviye 3 · Farklılık koşulunu sınırda kullan', prompt: 'Birbirinden farklı üç pozitif çift tam sayının toplamı en az kaçtır?',
      steps: [
        { title: 'Küçükten sırala', body: 'En küçük pozitif çift tam sayılar 2, 4 ve 6’dır.' },
        { title: 'Farklılığı denetle', body: 'Üçü de farklı ve pozitiftir; 2+2+2 kullanılamaz.' },
        { title: 'Alt sınırı bul', body: '2+4+6 = 12. Daha küçük üç farklı pozitif çift tam sayı seçilemez.' },
      ], answer: '12.',
      takeaway: '“Farklı” sözü en küçük/en büyük değer sorularında aday listesini değiştirir.',
    },
    {
      title: 'Seviye 4 · Her zaman iddiasını çürüt', prompt: 'a ve b tam sayı, a+b>0 ise a×b>0 olduğu kesin midir?',
      steps: [
        { title: 'İddianın kapsamını oku', body: '“Kesin” olması için koşulu sağlayan her tam sayı çiftinde çarpım pozitif olmalıdır.' },
        { title: 'Karşı örnek kur', body: 'a=−1, b=3 seçilirse a+b=2>0 olur.' },
        { title: 'Çarpımı sınırla', body: 'a×b=−3<0. Tek geçerli karşı örnek iddiayı çürütür.' },
      ], answer: 'Hayır, kesin değildir.',
      takeaway: '“Her zaman” yargısını sınarken özellikle 0 ve negatif değerleri dene.',
    },
    {
      title: 'Seviye 5 · Tanımlı işlemi iki kez uygula', prompt: 'Tam sayılar için a△b = 2a−b tanımlanıyor. (3△(−2))△4 kaçtır?',
      steps: [
        { title: 'İçteki işlemi bitir', body: '3△(−2) = 2×3−(−2) = 8.' },
        { title: 'Sonucu yeni girdiye taşı', body: 'İfade artık 8△4 biçimindedir.' },
        { title: 'Aynı kuralı yeniden uygula', body: '8△4 = 2×8−4 = 12.' },
      ], answer: '12.',
      takeaway: 'Tanımlı işlemde sembolün yerine verilen kuralı her adımda yeniden yaz.',
    },
  ],
  traps: [
    { title: '0’ı pozitif sanma', wrong: '0 ≥ 0 olduğu için 0 pozitiftir.', right: 'Pozitif olmak x > 0 demektir; 0 pozitif değildir.', body: '“Sıfır veya pozitif” ile “pozitif” farklı koşullardır.' },
    { title: 'Kesri çift sayma', wrong: '1/2 tek değilse çifttir.', right: 'Tek-çift sınıflaması tam sayılara uygulanır; 1/2 ne tek ne çifttir.', body: 'Önce sınıflandırmanın hangi sayı kümesinde geçerli olduğunu kontrol et.' },
  ],
  checkpoints: [
    { prompt: 'Ardışık üç çift pozitif tam sayının toplamı 30 ise en büyüğü kaçtır?', hint: 'Sayıları 2k, 2k+2, 2k+4 yaz.', answer: '6k+6 = 30, k = 4. Sayılar 8, 10, 12; en büyüğü 12’dir. Kontrol: 8+10+12 = 30.' },
    { prompt: '“İki gerçek sayının toplamı her birinden büyüktür” önermesi doğru mu?', hint: 'Negatif bir sayı seçerek sınamayı dene.', answer: 'Yanlıştır. 3 + (−1) = 2, fakat 2 sayısı 3’ten büyük değildir. Koşullara uygun tek karşı örnek yeterlidir.' },
    { prompt: '−4² + (−4)² kaçtır?', hint: 'Parantezsiz ilk terimde üs yalnız 4’e uygulanır.', answer: '−16+16 = 0.' },
    { prompt: 'Birbirinden farklı dört pozitif tek tam sayının toplamı en az kaçtır?', hint: 'En küçük dört pozitif tek sayıyı sırala.', answer: '1+3+5+7 = 16.' },
    { prompt: 'a ve b tam sayı, a+b çift ise a×b her zaman çift midir?', hint: 'İki tek sayının toplamını dene.', answer: 'Hayır. a=1, b=3 için toplam 4 çifttir, çarpım 3 tektir.' },
  ],
  simulation: {
    title: 'Dört ardışık çift sayı',
    passage: 'Dört ardışık çift pozitif tam sayının toplamı 52’dir.',
    question: 'Bu sayıların ortadaki ikisinin çarpımı kaçtır?',
    options: [
      { text: '144', explanation: 'Ortadaki iki sayı 12 ve 14’tür; 12 × 12 almak sayıları eşit sayar.' },
      { text: '156', explanation: '12 × 13 işlemi 13’ü çift sayı gibi kabul eder; ardışık çiftlerde fark 2’dir.' },
      { text: '168', explanation: 'Sayılar 10, 12, 14, 16’dır. Ortadakilerin çarpımı 12 × 14 = 168.' },
      { text: '192', explanation: '12 × 16 çarpımı ortadaki iki sayıyı değil, ikinci ve dördüncü sayıyı kullanır.' },
      { text: '224', explanation: '14 × 16 son iki sayının çarpımıdır; ortadaki ikili 12 ve 14’tür.' },
    ],
    answer_index: 2,
    stem_analysis: '“Ardışık çift” farkın 2 olduğunu, “ortadaki” yalnız ikinci ve üçüncü sayının istendiğini söyler.',
    critical_point: '10+12+14+16 = 52 kontrolünü yap; sonra 12×14’ü hesapla.',
    takeaway: 'Toplamı sağlayan bütün sayıları bulmak, yanlış ikiliyi çarpmayı önler.',
  },
  simulations: [
    {
      title: 'Koşulu koruyarak ardışık sayı çöz',
      passage: 'Ardışık dört pozitif tek tam sayının toplamı 72’dir.',
      question: 'Bu sayıların en büyük ikisinin toplamı kaçtır?',
      options: [
        { text: '36', explanation: 'Ortadaki iki sayının toplamıdır: 17+19.' },
        { text: '38', explanation: 'Ardışık tek sayıların farkını 1 almak bu tür bir sonuca götürebilir; fark 2 olmalıdır.' },
        { text: '40', explanation: 'Sayılar 15, 17, 19, 21’dir; en büyük ikisi 19 ve 21 olduğundan toplam 40’tır.' },
        { text: '42', explanation: '72’yi dört eşit parçaya bölüp sayıları yanlış yerleştirmek üst sınırı büyütür.' },
        { text: '44', explanation: 'Toplamı sağlayan dörtlüde 23 yoktur; 21’den sonraki tek sayı diziye alınmaz.' },
      ],
      answer_index: 2,
      stem_analysis: 'Dört ardışık tek sayı kurulacak, toplam koşulu çözülecek, ardından yalnız en büyük ikisi seçilecek.',
      critical_point: 'Ardışık tek sayılar arasında 2 fark vardır.',
      takeaway: '15+17+19+21=72 ve 19+21=40 kontrolünü ayrı yap.',
    },
  ],
  quizzes: [
    { question: '0 sayısı için hangisi doğrudur?', options: ['Pozitif ve çifttir.', 'Negatif ve çifttir.', 'Çifttir; pozitif veya negatif değildir.', 'Tek tam sayıdır.'], answer_index: 2, explanation: '0 = 2×0 olduğu için çifttir; 0 > 0 ve 0 < 0 koşullarının hiçbirini sağlamaz.', purpose: 'concept' },
    { question: '−4 < x ≤ 1 ve x tam sayı ise kaç değer vardır?', options: ['4', '5', '6', '7'], answer_index: 1, explanation: '−3, −2, −1, 0, 1 olmak üzere beş değer vardır. −4 açık sınır olduğu için alınmaz.', purpose: 'apply' },
    { question: 'a+b tek ve a,b tam sayı ise a×b için ne kesindir?', options: ['Tek', 'Çift', 'Pozitif', 'Sıfır'], answer_index: 1, explanation: 'Toplam tekse sayılardan biri çifttir; çarpımda çift çarpan bulunduğundan sonuç çifttir.', purpose: 'reason' },
    { question: '−2²+(−2)² işleminin sonucu kaçtır?', options: ['−8', '−4', '0', '4'], answer_index: 2, explanation: '−2² = −4, (−2)² = 4; toplam 0’dır.', purpose: 'apply' },
    { question: 'a+b>0 olan tam sayılar için a×b>0 kesin midir?', options: ['Evet, toplam pozitif olduğu için', 'Evet, iki sayı da pozitiftir', 'Hayır; a=−1, b=3 karşı örnektir', 'Hayır; çünkü çarpım her zaman sıfırdır'], answer_index: 2, explanation: '−1+3=2>0 iken çarpım −3’tür.', purpose: 'reason' },
  ],
  finalFacts: [
    'Sayı evreni, çözümden önce gelir: tek-çift yalnız tam sayılardadır.',
    '0 çift; ne pozitif ne negatiftir.',
    'Ardışık tam sayı farkı 1; ardışık tek/çift sayı farkı 2’dir.',
    'Sabit toplamda en büyük pozitif tam sayı çarpımı en yakın ikilide bulunur.',
    '“Her zaman” iddiası için genel gerekçe; yanlışlığı için tek karşı örnek yeter.',
    'İşlem doğru olsa bile son değeri bütün soru koşullarında yeniden sınayarak bitir.',
  ],
  next: { body: 'Bu sayı ve koşul okuma becerisini basamak değeriyle birleştir.', topics: ['Sayı Basamakları'] },
})
