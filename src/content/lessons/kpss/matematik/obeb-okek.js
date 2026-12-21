import { createKpssMathLesson } from './factory.js'

export default createKpssMathLesson({
  slug: 'kpss-matematik-obeb-okek',
  topic: 'OBEB - OKEK',
  order: 4,
  minutes: 70,
  prerequisites: [{ topic: 'Bölme ve Bölünebilme', why: 'Bir sayının bölenini ve katını ayırmak gerekir.' }],
  outcomes: [
    'Ortak bölen ile ortak katı problem bağlamından ayırırım.',
    'Asal çarpanlarda küçük/büyük üs seçimini gerekçesiyle uygularım.',
    'Eşit paket ve tekrar buluşma sorularında sonucu koşullarla kontrol ederim.',
  ],
  lead: 'Eşit parçalara ayırırken OBEB; ortak zamanda veya miktarda buluştururken OKEK ara.',
  introduction: 'OBEB (EBOB), verilen pozitif tam sayıların ortak bölenlerinin en büyüğüdür. OKEK (EKOK), pozitif ortak katlarının en küçüğüdür. “En büyük eşit parça” sorusu ortak bölen, “ilk kez birlikte” sorusu ortak kat ister. Sadece “en büyük/en küçük” sözüne bakıp seçim yapma; aranan sayının verilenleri bölen mi, onların katı mı olduğunu yaz.\n\nİki pozitif tam sayının çarpımı, OBEB ile OKEK çarpımına eşittir. Bu bağıntı yalnız iki sayı için doğrudan kullanılmalıdır. Asal çarpanlara ayırmada ortak asal çarpanların küçük üsleri OBEB’i, görülen bütün asal çarpanların büyük üsleri OKEK’i kurar.',
  why: {
    question: 'Neden 12 ve 18 dakikada bir çalan iki zil 36 dakika sonra yeniden birlikte çalar?',
    body: 'Birinci zilin tekrar zamanları 12,24,36,…; ikincinin 18,36,… dakikalardır. İkisinin ortak pozitif zamanlarının ilki 36’dır. Bu, 12 ve 18’in OKEK’idir. Başlangıç anı ortak kabul edilse bile “yeniden/sonraki” sözü sıfırıncı dakikayı cevap yapmaz.',
  },
  concepts: [
    { term: 'Ortak bölen ve OBEB', body: 'd hem a’yı hem b’yi kalansız bölüyorsa ortak bölandır. En büyük pozitif ortak bölen OBEB(a,b)’dir. 24 ve 36 için ortak bölenlerin en büyüğü 12’dir.' },
    { term: 'Ortak kat ve OKEK', body: 'm hem a’nın hem b’nin pozitif katıysa ortak kattır. En küçük pozitif ortak kat OKEK(a,b)’dir. 12 ve 18’in ilk ortak pozitif katı 36’dır.' },
    { term: 'Asal üsleri', body: 'a=2³·3² ve b=2·3²·5 ise OBEB=2·3²=18, OKEK=2³·3²·5=360. OBEB’de yalnız ortak asalların küçük, OKEK’te bütün asalların büyük üsleri alınır.' },
    { term: 'Aralarında asallık ve çarpım ilişkisi', body: 'OBEB(a,b)=1 ise sayılar aralarında asaldır; ikisinin ayrı ayrı asal olması gerekmez. İki pozitif sayı için OBEB(a,b)·OKEK(a,b)=a·b. Biri diğerini bölüyorsa OBEB küçük, OKEK büyük sayıdır.' },
  ],
  quickFacts: [
    'OBEB her iki sayıyı böler; OKEK her iki sayının katıdır.',
    'İki pozitif sayı için OBEB×OKEK = sayıların çarpımı.',
    'Aralarında asal sayılarda OBEB=1, OKEK=çarpım.',
    'Biri diğerini bölüyorsa OBEB küçük, OKEK büyük sayıdır.',
    'Eşit ve artıksız paket/parça: çoğunlukla OBEB; ilk ortak tekrar: OKEK.',
    '“Yeniden birlikte” sorusunda başlangıç anını cevap sayma.',
  ],
  method: {
    title: 'OBEB mi OKEK mi?',
    intro: 'Aranan sayının verilenleri bölüp bölmediğine karar ver.',
    checks: [
      { question: 'Var olan miktarlar eşit ve artıksız parçalara mı ayrılıyor?', yes: 'Aranan parça veya paket sayısı ortak bölen olmalı; en büyüğü OBEB’dir.', no: 'Tekrar veya ortak miktar ilişkisini ara.' },
      { question: 'Döngüler ilk kez aynı anda mı gerçekleşecek?', yes: 'Aranan süre her sürenin katı olmalı; ilki OKEK’tir.', no: 'Soru koşulunu denklemle yaz.' },
      { question: 'Sayı bilinmeyeni veya artan miktar var mı?', yes: 'OBEB×OKEK=a×b ya da n=OKEK·k+r ilişkisini kullan; en küçük pozitif k’yi sınırla.', no: 'Asal çarpanlar veya kısa kat listesi yeterlidir.' },
    ],
    takeaway: 'Sonucun OBEB ise verilen sayıların böleni, OKEK ise katı olduğunu doğrudan kontrol et.',
  },
  formula: {
    title: 'İki sayı için çarpım bağıntısı',
    latex: '\\operatorname{OBEB}(a,b)\\cdot\\operatorname{OKEK}(a,b)=a\\cdot b',
    meaning: 'a ve b pozitif tam sayıdır. Bu eşitlik iki sayı için kullanılır; üç sayıya aynı biçimde genellenmez.',
    variables: [{ symbol: 'a,b', meaning: 'Pozitif tam sayılar' }],
  },
  examples: [
    { title: 'Seviye 1 · Ortak böleni bul', prompt: '24 ve 36’nın OBEB’i kaçtır?', steps: [
      { title: 'Bölenleri karşılaştır', body: '24’ün bölenleri arasında 1,2,3,4,6,8,12,24; 36’nın bölenleri arasında 1,2,3,4,6,9,12,18,36 vardır.' },
      { title: 'En büyüğü seç', body: 'Ortakların en büyüğü 12’dir; 24÷12=2 ve 36÷12=3.' },
    ], answer: '12.', takeaway: 'OBEB bulunan sayıları kalansız bölmelidir.' },
    { title: 'Seviye 2 · İlk ortak katı bul', prompt: '12 ve 18’in OKEK’i kaçtır?', steps: [
      { title: 'Katları karşılaştır', body: '12’nin pozitif katları 12,24,36,…; 18’in 18,36,… biçimindedir.' },
      { title: 'İlk ortak değeri seç', body: '36 ikisinin de katıdır ve daha küçük ortak pozitif kat yoktur.' },
    ], answer: '36.', takeaway: 'OKEK pozitif ortak katların en küçüğüdür; 0 alınmaz.' },
    { title: 'Seviye 2 · Kat olma durumunu fark et', prompt: '15 ve 45 sayılarının OBEB’i ile OKEK’i sırasıyla kaçtır?', steps: [
      { title: 'İlişkiyi gör', body: '45=15×3; yani küçük sayı büyüğü böler.' },
      { title: 'İkisini belirle', body: 'En büyük ortak bölen 15, en küçük ortak kat 45’tir.' },
    ], answer: '15 ve 45.', takeaway: 'Sayıların biri diğerinin katıysa uzun asal çarpan işlemi gerekmez.' },
    { title: 'Seviye 3 · Asal üsleri ayır', prompt: '72=2³·3² ve 90=2·3²·5 ise OBEB ve OKEK kaçtır?', steps: [
      { title: 'Küçük üsleri al', body: 'Ortak asallar 2 ve 3’tür: OBEB=2·3²=18.' },
      { title: 'Büyük üsleri al', body: 'Bütün asal çarpanlar: OKEK=2³·3²·5=360.' },
      { title: 'Çarpımla denetle', body: '18×360=6480 ve 72×90=6480.' },
    ], answer: 'OBEB 18, OKEK 360.', takeaway: 'OBEB’de ortak ve küçük üs; OKEK’te tüm asallar ve büyük üs.' },
    { title: 'Seviye 3 · Aralarında asal sayıları tanı', prompt: '8 ve 15’in OBEB’i ile OKEK’i kaçtır?', steps: [
      { title: 'Ortak böleni incele', body: '8=2³, 15=3·5; ortak asal çarpan yoktur, OBEB=1.' },
      { title: 'Ortak katı bul', body: 'Aralarında asal iki sayının OKEK’i çarpımlarıdır: 8×15=120.' },
    ], answer: '1 ve 120.', takeaway: 'Aralarında asal olmak, sayıların ayrı ayrı asal olmasını gerektirmez.' },
    { title: 'Seviye 3 · Eşit paket sayısını belirle', prompt: '42 kalem ve 56 silgi, her pakette aynı sayıda kalem ve aynı sayıda silgi olacak biçimde artıksız en çok kaç pakete ayrılır?', steps: [
      { title: 'Paket sayısının görevini yaz', body: 'Paket sayısı hem 42’yi hem 56’yı bölmelidir.' },
      { title: 'En büyük ortak böleni bul', body: 'OBEB(42,56)=14. Her pakete 3 kalem ve 4 silgi düşer.' },
    ], answer: '14 paket.', takeaway: 'Bu soruda OBEB paket sayısını verir; parça içeriği ayrıca bölünerek bulunur.' },
    { title: 'Seviye 4 · Çarpım bağıntısından bilinmeyeni çıkar', prompt: 'İki pozitif tam sayının OBEB’i 6, OKEK’i 180’dir. Sayılardan biri 30 ise diğeri kaçtır?', steps: [
      { title: 'Çarpım eşitliğini kur', body: 'Sayıların çarpımı 6×180=1080’dir.' },
      { title: 'Diğer sayıyı bul', body: '1080÷30=36.' },
      { title: 'Koşulu denetle', body: 'OBEB(30,36)=6 ve OKEK(30,36)=180.' },
    ], answer: '36.', takeaway: 'Çarpım bağıntısını kullandıktan sonra bulunan ikilinin OBEB ve OKEK’ini doğrula.' },
    { title: 'Seviye 4 · Ortak tekrarın zamanını bul', prompt: 'Biri 14, diğeri 21 dakikada bir çalan iki zil saat 08.00’de birlikte çaldı. Sonraki ortak çalma saat kaçtadır?', steps: [
      { title: 'Sürelerin ilk ortak katını bul', body: '14=2·7 ve 21=3·7; OKEK=2·3·7=42 dakika.' },
      { title: 'Başlangıca ekle', body: '08.00’dan 42 dakika sonra saat 08.42 olur.' },
    ], answer: '08.42.', takeaway: '“Sonraki” sözü başlangıç anını dışarıda bırakır.' },
    { title: 'Seviye 5 · Eş kalanlı en küçük sayıyı kur', prompt: '8 ve 12 ile bölündüğünde her seferinde 2 kalanını veren, 12’den büyük en küçük pozitif tam sayı kaçtır?', steps: [
      { title: 'Kalanı çıkar', body: 'n−2, hem 8’in hem 12’nin katıdır.' },
      { title: 'Ortak katı bul', body: 'OKEK(8,12)=24; n=24k+2.' },
      { title: 'Sınırı uygula', body: 'k=0 için n=2 küçüktür; k=1 için n=26 hem koşulu hem 12’den büyük olmayı sağlar.' },
    ], answer: '26.', takeaway: 'Kalanlı soruda ortak kat n’nin değil n−kalanın üzerindedir.' },
    { title: 'Seviye 5 · Ortak katın aralıktaki değerlerini say', prompt: '12 ve 18’in ortak katı olan, 100 ile 150 arasındaki tam sayılar nelerdir?', steps: [
      { title: 'Temel periyodu bul', body: 'OKEK(12,18)=36; ortak katlar 36k biçimindedir.' },
      { title: 'Aralığı tara', body: '36×3=108 ve 36×4=144 aralıktadır; 36×2=72, 36×5=180 dışarıdadır.' },
    ], answer: '108 ve 144.', takeaway: 'Aralıklı soruda yalnız OKEK’i söylemek yetmez; katlarını sınırla.' },
  ],
  traps: [
    { title: 'En büyük sözünü otomatik OBEB sanma', wrong: '“En büyük ortak zaman” ifadesini görüp OBEB seçtim.', right: 'Zamanın verilen sürelerin katı mı, böleni mi olması gerektiğine bak.', body: 'İlk ortak tekrar OKEK’tir; “en büyük” sözü tek başına yöntem belirlemez.' },
    { title: 'Üç sayıya çarpım bağıntısını taşıma', wrong: 'Üç sayının çarpımı = OBEB×OKEK dedim.', right: 'Bu basit çarpım eşitliği yalnız iki pozitif tam sayı için geçerlidir.', body: 'Üç sayı için doğrudan kullanmak yanlış sonuç verebilir.' },
  ],
  checkpoints: [
    { prompt: '18 ve 30’un OBEB’i ile OKEK’i kaçtır?', hint: '18=2·3², 30=2·3·5.', answer: 'OBEB=2·3=6; OKEK=2·3²·5=90. Kontrol: 6×90=18×30.' },
    { prompt: '36 m ve 48 m uzunluğundaki iki ip, hiç artmadan eşit uzunlukta en uzun parçalara ayrılırsa parça uzunluğu kaç metredir?', hint: 'Parça uzunluğu iki uzunluğu da bölmeli.', answer: 'OBEB(36,48)=12 metredir; sırasıyla 3 ve 4 parça çıkar.' },
    { prompt: '8 ve 20 dakikada bir hareket eden iki servis birlikte hareket ettikten kaç dakika sonra yeniden birlikte kalkar?', hint: 'İlk ortak pozitif katı bul.', answer: 'OKEK(8,20)=40 dakika.' },
    { prompt: 'OBEB(a,b)=4, OKEK(a,b)=60 ve a=12 ise b kaçtır?', hint: 'İki sayı için a×b=OBEB×OKEK.', answer: '12b=4×60=240, b=20. OBEB(12,20)=4 ve OKEK=60.' },
    { prompt: '6 ve 10 ile bölündüğünde 1 kalanını veren 10’dan büyük en küçük sayı kaçtır?', hint: 'n−1, 6 ve 10’un ortak katı.', answer: 'OKEK(6,10)=30; n=30+1=31.' },
  ],
  simulation: {
    title: 'Artıksız en çok paket',
    passage: '54 kırmızı ve 72 mavi kalem, her pakette aynı sayıda kırmızı ve aynı sayıda mavi kalem olacak biçimde hiç artmadan paketleniyor.',
    question: 'En çok kaç paket hazırlanabilir?',
    options: [
      { text: '9', explanation: '9 iki miktarı da böler; fakat en büyük ortak bölen değildir.' },
      { text: '12', explanation: '54 sayısı 12’ye tam bölünmediği için 12 paket artıksız oluşturulamaz.' },
      { text: '18', explanation: 'OBEB(54,72)=18; her pakete 3 kırmızı, 4 mavi kalem düşer.' },
      { text: '24', explanation: '54 sayısı 24’e tam bölünmez; paket sayısı iki miktarı da bölmelidir.' },
      { text: '36', explanation: '72, 36’ya bölünse de 54 bölünmez.' },
    ],
    answer_index: 2,
    stem_analysis: 'Aranan paket sayısı her iki kalem sayısının ortak böleni olmalıdır.',
    critical_point: 'En çok paket, ortak bölenlerin en büyüğüdür.',
    takeaway: '18 paketin her birinde 54÷18=3 kırmızı, 72÷18=4 mavi kalem bulunur.',
  },
  simulations: [{
    title: 'İki periyodu yeniden buluştur',
    passage: 'Bir ekranda A uyarısı 12 dakikada, B uyarısı 18 dakikada bir beliriyor. İki uyarı saat 09.00’da birlikte göründü.',
    question: 'Saat 09.00’dan sonra üçüncü kez birlikte görünmeleri saat kaçtadır?',
    options: [
      { text: '09.36', explanation: '09.36 başlangıçtan sonraki ilk ortak görünmedir; üçüncü değil.' },
      { text: '10.00', explanation: '60 dakika, 18’in katı değildir; iki uyarı birlikte görünmez.' },
      { text: '10.12', explanation: 'OKEK(12,18)=36. Sonraki ortak görünümler 09.36, 10.12, 10.48’dir; 10.12 ikincidir.' },
      { text: '10.48', explanation: 'Başlangıçtan sonraki ortak görünümler 36,72,108. dakikalardır; üçüncü 10.48’dir.' },
      { text: '11.00', explanation: '120, 18’in katı değildir; ortak görünme zamanı değildir.' },
    ],
    answer_index: 3,
    stem_analysis: 'Başlangıçtan sonraki birlikte görünümler 36’nın pozitif katlarındadır.',
    critical_point: '“09.00’dan sonra üçüncü kez” ifadesi 09.00’ı saymaz.',
    takeaway: '3×36=108 dakika; 09.00+1 saat 48 dakika=10.48.',
  }],
  quizzes: [
    { question: '20 ve 30’un OBEB’i hangisidir?', options: ['5', '10', '30', '60'], answer_index: 1, explanation: '20 ve 30’u bölen en büyük pozitif tam sayı 10’dur.', purpose: 'concept' },
    { question: '12 ve 15’in OKEK’i hangisidir?', options: ['3', '30', '60', '180'], answer_index: 2, explanation: '12=2²·3, 15=3·5; OKEK=2²·3·5=60.', purpose: 'apply' },
    { question: 'OBEB(9,10) ve OKEK(9,10) sırasıyla kaçtır?', options: ['1 ve 90', '1 ve 19', '9 ve 10', '10 ve 90'], answer_index: 0, explanation: '9 ile 10 aralarında asaldır; OBEB=1 ve OKEK=9×10=90.', purpose: 'reason' },
    { question: '24 ve 40 cm’lik iki çubuk eşit en uzun parçalara ayrılıyor. Bir parça kaç cm olur?', options: ['4', '8', '16', '120'], answer_index: 1, explanation: 'Parça uzunluğu ortak bölen olmalı; OBEB(24,40)=8.', purpose: 'apply' },
    { question: '8 ve 12 ile bölümden 3 kalanını veren 12’den büyük en küçük sayı kaçtır?', options: ['15', '24', '27', '30'], answer_index: 2, explanation: 'n−3, OKEK(8,12)=24’ün katı; 12’den büyük ilk değer 24+3=27.', purpose: 'error' },
  ],
  finalFacts: [
    'OBEB ortak bölenin en büyüğü; OKEK pozitif ortak katın en küçüğüdür.',
    'Eşit artıksız bölmede aranan sayı ortak bölen; ilk ortak tekrarda ortak kattır.',
    'İki pozitif sayı için OBEB×OKEK=a×b.',
    'Aralarında asal sayılarda OBEB=1, OKEK=a×b.',
    'Biri diğerini bölüyorsa OBEB küçük, OKEK büyük sayıdır.',
    'Aynı kalan r veriliyorsa n−r ortak kat koşulunu taşır.',
  ],
  next: { body: 'Bölme ve ortak kat bilgisini kesirlerin payda eşitleme ve işlem kurallarına taşı.', topics: ['Rasyonel Sayılar'] },
})
