import { createKpssMathLesson } from './factory.js'

export default createKpssMathLesson({
  slug: 'kpss-matematik-rasyonel-sayilar',
  topic: 'Rasyonel Sayılar',
  order: 5,
  minutes: 70,
  prerequisites: [{ topic: 'Bölme ve Bölünebilme', why: 'Sadeleştirme ve ortak kat ile payda eşitleme kullanılır.' }],
  outcomes: [
    'Pay ve paydanın görevini, sıfır payda yasağını ve eşdeğer kesirleri ayırırım.',
    'Kesir işlemlerinde uygun ortak paydayı kurup işaretleri korurum.',
    'Bir bütüne ait payı, kalan üzerinden alınan paydan ayırırım.',
  ],
  lead: 'Önce bütünü ve paydayı belirle; sonra işlemi en kısa ortak paydada yap.',
  introduction: 'Rasyonel sayı, a ve b tam sayı ve b≠0 olmak üzere a/b biçiminde yazılabilen sayıdır. Payda kaç eş parçaya bölündüğünü, pay bu parçalardan kaçını aldığını gösterir. Kesirde payda sıfır olamaz. Pay sıfırsa ve payda sıfır değilse kesrin değeri sıfırdır.\n\nToplama ve çıkarmada paydalar eşitlenir; çarpma ve bölmede eşitleme yapılmaz. Bölmede ikinci kesrin sıfırdan farklı olması gerekir ve onun tersiyle çarpılır. Sözel soruda “kalanın üçte biri” dendiğinde önce kalan miktarı bul; bütünün üçte biriyle karıştırma.',
  why: {
    question: 'Neden 1/2 ile 1/3 toplanınca 2/5 olmaz?',
    body: 'Yarım ile üçte birlik parçalar aynı büyüklükte değildir. Altı eş parça kullanılırsa 1/2=3/6, 1/3=2/6 olur; toplam 5/6’dır. Pay ve paydayı ayrı ayrı toplamak parçaların birimini değiştirdiği için yanlış sonuç verir.',
  },
  concepts: [
    { term: 'Rasyonel sayı ve tanım kümesi', body: 'a/b yazımında a,b tam sayı ve b≠0’dır. Negatif işaret payda veya payda taşınabilir: −a/b=a/(−b). İki negatif işaret birbirini götürür. 0/b=0 (b≠0); b/0 tanımsızdır.' },
    { term: 'Eşdeğer kesir ve sadeleştirme', body: 'Pay ve paydayı aynı sıfırdan farklı sayıyla çarpmak veya bölmek değeri değiştirmez. 36/48=3/4; yalnız payı veya yalnız paydayı değiştirmek eşdeğerlik sağlamaz.' },
    { term: 'İşlem kuralları', body: 'Toplama ve çıkarmada ortak payda kullanılır. Çarpımda paylar ve paydalar çarpılır; bölmede ikinci kesrin tersiyle çarpılır. Tam sayıyı paydası 1 olan kesir gibi düşünebilirsin.' },
    { term: 'Karşılaştırma ve bütün', body: 'Pozitif paydalı kesirleri ortak paydada karşılaştır. Bir miktarın a/b’si için miktar×a/b kullan. “Kalanın a/b’si” ifadesinde çarpılacak miktar başlangıç bütünü değildir.' },
  ],
  quickFacts: [
    'Payda 0 olamaz; 0/payda ise payda 0 değilse sıfırdır.',
    'Toplama ve çıkarmada payda eşitle; çarpmada eşitleme yapma.',
    'Kesirle bölmek, sıfır olmayan ikinci kesrin tersiyle çarpmaktır.',
    'Negatif işareti sadeleştirmeden önce görünür tut.',
    'Pozitif paydalı kesirlerde ortak payda güvenli karşılaştırma sağlar.',
    '“Kalanın kesri” için önce kalanı hesapla.',
  ],
  method: {
    title: 'Kesir sorusunu nasıl okuyacağım?',
    intro: 'Önce sayı mı, oran mı, kalan parça mı sorulduğunu belirle.',
    checks: [
      { question: 'Payda değişken veya sıfır olabilir mi?', yes: 'Paydayı sıfır yapan değeri çözümden çıkar.', no: 'İşlemi doğrudan kur.' },
      { question: 'Toplama, çıkarma veya karşılaştırma mı var?', yes: 'En küçük ortak paydaya geç ve işaretleri koru.', no: 'Çarpma/bölmede gereksiz payda eşitleme.' },
      { question: 'Bütünün değil kalanın bir kısmı mı isteniyor?', yes: 'Önce kalan miktarı, sonra onun kesrini bul.', no: 'Verilen başlangıç bütününü kullan.' },
    ],
    takeaway: 'Sonucu sadeleştir ve sözel soruda bulunan kesrin hangi bütüne ait olduğunu söyle.',
  },
  formula: {
    title: 'Toplama ve bölme',
    latex: '\\frac a b+\\frac c d=\\frac{ad+bc}{bd},\\qquad \\frac a b\\div\\frac c d=\\frac{ad}{bc}',
    meaning: 'b ve d sıfır değildir. Bölme için ayrıca c≠0 gerekir; işlemden önce sadeleştirme yapılabilir.',
    variables: [{ symbol: 'a,b,c,d', meaning: 'Tam sayılar; uygun paydalar sıfır olamaz' }],
  },
  examples: [
    { title: 'Seviye 1 · Ortak bölenle sadeleştir', prompt: '36/48 kesrinin en sade biçimi nedir?', steps: [
      { title: 'Ortak böleni bul', body: '36 ve 48’in OBEB’i 12’dir.' },
      { title: 'İkisini birlikte böl', body: '36÷12=3 ve 48÷12=4; 36/48=3/4.' },
    ], answer: '3/4.', takeaway: 'Sadeleştirme payı ve paydayı aynı sıfırdan farklı sayıya bölmektir.' },
    { title: 'Seviye 2 · Ortak paydaya geç', prompt: '3/4 + 5/6 kaçtır?', steps: [
      { title: 'Ortak paydayı seç', body: '4 ve 6’nın OKEK’i 12’dir: 3/4=9/12, 5/6=10/12.' },
      { title: 'Payları topla', body: '9/12+10/12=19/12.' },
    ], answer: '19/12.', takeaway: 'Payda yalnız ortak birimdir; toplama sırasında değişmez.' },
    { title: 'Seviye 2 · İşareti çarpımda koru', prompt: '(−2/3) × (9/4) işleminin sonucu kaçtır?', steps: [
      { title: 'Sadeleştir', body: '9 ile 3 sadeleşince 3; 2 ile 4 sadeleşince pay 1, payda 2 kalır.' },
      { title: 'İşareti uygula', body: 'Tek negatif çarpan olduğundan sonuç −(1×3)/(1×2)=−3/2’dir.' },
    ], answer: '−3/2.', takeaway: 'Çarpımda çarpraz sadeleştirme yapılabilir; işaret kaybolmaz.' },
    { title: 'Seviye 3 · Bölmede ters çevir', prompt: '(7/8) ÷ (14/15) kaçtır?', steps: [
      { title: 'İkinci kesri ters çevir', body: '(7/8)×(15/14) olur.' },
      { title: 'Sadeleştir ve çarp', body: '7 ile 14 sadeleşir; 15/(8×2)=15/16.' },
    ], answer: '15/16.', takeaway: 'Ters çevrilen ilk kesir değil, bölendir.' },
    { title: 'Seviye 3 · Ortak paydada karşılaştır', prompt: '5/12 mi 7/18 mi daha büyüktür?', steps: [
      { title: 'Ortak paydayı kur', body: '12 ve 18’in OKEK’i 36’dır.' },
      { title: 'Payları karşılaştır', body: '5/12=15/36, 7/18=14/36; 15>14.' },
    ], answer: '5/12 daha büyüktür.', takeaway: 'Pozitif paydalı kesirleri aynı birimde karşılaştır.' },
    { title: 'Seviye 3 · Paydayı sıfır yapan değeri ele', prompt: '(x+1)/(x−3) ifadesi hangi x değeri için tanımsızdır?', steps: [
      { title: 'Paydayı sıfıra eşitle', body: 'x−3=0 denklemi x=3 verir.' },
      { title: 'Payı karıştırma', body: 'x=−1 payı sıfır yapar; payda −4 olduğundan ifade tanımlıdır.' },
    ], answer: 'x=3.', takeaway: 'Payın sıfır olması tanımsızlık değildir; payda sıfır olmamalıdır.' },
    { title: 'Seviye 4 · Kalanın kesrini al', prompt: '40 sayfalık bir bölümün önce 2/5’i, sonra kalanının 1/4’ü okunuyor. Toplam kaç sayfa okunmuştur?', steps: [
      { title: 'İlk okumayı bul', body: '40×2/5=16; kalan 24 sayfadır.' },
      { title: 'Kalanın kesrini bul', body: '24×1/4=6 sayfa daha okunur.' },
      { title: 'Toplamı ver', body: '16+6=22 sayfa okunmuştur.' },
    ], answer: '22 sayfa.', takeaway: 'İkinci kesir 40’ın değil, 24’ün kesridir.' },
    { title: 'Seviye 4 · Bileşik kesri parantezle çöz', prompt: '(1/2+1/3) ÷ (1/2−1/3) kaçtır?', steps: [
      { title: 'Üst ve alt ifadeyi ayrı bitir', body: 'Toplam 5/6, fark 1/6 olur.' },
      { title: 'Bölmeyi yap', body: '(5/6)÷(1/6)=(5/6)×6=5.' },
    ], answer: '5.', takeaway: 'Uzun kesir çizgisini parantez gibi oku; pay ve paydayı ayrı hesapla.' },
    { title: 'Seviye 5 · Devirli ondalığı kesre çevir', prompt: '0,272727… sayısının rasyonel kesir karşılığı nedir?', steps: [
      { title: 'Devir bloğunu kaydır', body: 'x=0,272727… ise 100x=27,272727… olur.' },
      { title: 'Çıkar ve sadeleştir', body: '100x−x=27, yani 99x=27 ve x=27/99=3/11.' },
    ], answer: '3/11.', takeaway: 'İki basamaklı devir için 100 ile çarpıp aynı ondalık kuyruğu çıkar.' },
    { title: 'Seviye 5 · Kesirli denklemi en kısa yoldan çöz', prompt: 'x/3 + 1/2 = 7/6 ise x kaçtır?', steps: [
      { title: 'Sabit kesri karşıya geçir', body: 'x/3=7/6−1/2=7/6−3/6=4/6=2/3.' },
      { title: 'x’i bul ve kontrol et', body: 'x=2; 2/3+1/2=4/6+3/6=7/6.' },
    ], answer: '2.', takeaway: 'Denklemin iki tarafında yapılan işlem eşitliği korumalıdır.' },
  ],
  traps: [
    { title: 'Paydaları doğrudan toplama', wrong: '1/2+1/3=2/5.', right: '1/2+1/3=3/6+2/6=5/6.', body: 'Parça büyüklükleri eşitlenmeden paylar toplanamaz.' },
    { title: 'Kalanın kesrini bütünden alma', wrong: 'Kalanın 1/4’ünü başlangıç miktarının 1/4’ü sanmak.', right: 'Önce kalanı bul, sonra o kalanı 1/4 ile çarp.', body: '“Kalanın” sözü yeni bütünün ne olduğunu belirler.' },
  ],
  checkpoints: [
    { prompt: '5/8 − 1/6 kaçtır?', hint: 'Ortak payda 24’tür.', answer: '5/8=15/24 ve 1/6=4/24; sonuç 11/24.' },
    { prompt: '(−3/5) ÷ (9/10) kaçtır?', hint: 'İkinci kesri ters çevir, işareti koru.', answer: '(−3/5)×(10/9)=−30/45=−2/3.' },
    { prompt: '60’ın önce 1/3’ü, sonra kalanının 1/4’ü alınıyor. Toplam kaç alınır?', hint: 'İlk adım sonrası kalan 40’tır.', answer: 'İlk 20, sonra 40×1/4=10; toplam 30 alınır.' },
    { prompt: '0,454545… hangi kesirdir?', hint: 'x=0,4545… için 100x−x kur.', answer: '99x=45, x=45/99=5/11.' },
    { prompt: '(x−2)/(x+5) hangi x değerinde tanımsız olur?', hint: 'Paydayı sıfıra eşitle.', answer: 'x+5=0 için x=−5; payın sıfır olması yasak değildir.' },
  ],
  simulation: {
    title: 'Kalanın payını doğru seç',
    passage: 'Bir depodaki suyun önce 2/5’i kullanılıyor. Ardından kalan suyun 1/3’ü daha kullanılıyor.',
    question: 'Başlangıçtaki suyun kaçta kaçı depoda kalır?',
    options: [
      { text: '2/15', explanation: '2/5 ile 1/3’ü doğrudan çarpmak depoda kalan miktarı vermez.' },
      { text: '4/15', explanation: 'Kullanılan ikinci miktar kalan 3/5’in 1/3’ü, yani 1/5’tir; toplam kalan 4/15 değildir.' },
      { text: '2/5', explanation: 'İlk işlemden sonra 3/5 kalır; bunun 2/3’ü depoda kalır: (3/5)×(2/3)=2/5.' },
      { text: '3/5', explanation: '3/5 yalnız ilk kullanımdan sonraki kalandır; ikinci kullanım henüz uygulanmamıştır.' },
      { text: '11/15', explanation: 'İki kesri başlangıç bütünü üzerinden çıkarma, “kalanın 1/3’ü” koşulunu kaçırır.' },
    ],
    answer_index: 2,
    stem_analysis: 'İkinci işlem ilk kalan üzerinden yapılır; başlangıç miktarı 1 kabul edilebilir.',
    critical_point: 'Kalan çarpanları 3/5 ve 2/3’tür.',
    takeaway: '(3/5)×(2/3)=2/5; kontrol için kullanılan toplam 3/5’tir.',
  },
  simulations: [{
    title: 'Kesirli işlemi sırayla bitir',
    passage: 'Bir sayı için önce 3/4’ü alınıyor, sonra çıkan sonuca 1/6 ekleniyor. Son değer 11/12 oluyor.',
    question: 'Başlangıç sayısı kaçtır?',
    options: [
      { text: '1/2', explanation: '(3/4)×(1/2)+1/6=13/24 olur; 11/12 değildir.' },
      { text: '2/3', explanation: '(3/4)×(2/3)+1/6=2/3 olur.' },
      { text: '1', explanation: '3/4+1/6=9/12+2/12=11/12 olur.' },
      { text: '4/3', explanation: '(3/4)×(4/3)+1/6=7/6 olur.' },
      { text: '3/2', explanation: '(3/4)×(3/2)+1/6=31/24 olur.' },
    ],
    answer_index: 2,
    stem_analysis: '(3/4)x+1/6=11/12 denklemi kurulur.',
    critical_point: '1/6’yı çıkardıktan sonra 3/4’e böl.',
    takeaway: '(11/12−1/6)÷(3/4)=(3/4)÷(3/4)=1.',
  }],
  quizzes: [
    { question: 'Aşağıdaki kesirlerden hangisi tanımsızdır?', options: ['0/7', '7/1', '7/0', '−7/7'], answer_index: 2, explanation: 'Payda sıfır olduğunda bölme tanımsızdır.', purpose: 'concept' },
    { question: '1/4+1/6 kaçtır?', options: ['2/10', '5/12', '1/10', '3/12'], answer_index: 1, explanation: 'Ortak payda 12: 3/12+2/12=5/12.', purpose: 'error' },
    { question: '(2/3)÷(4/9) kaçtır?', options: ['8/27', '3/2', '2/3', '4/3'], answer_index: 1, explanation: '(2/3)×(9/4)=18/12=3/2.', purpose: 'apply' },
    { question: '24’ün 3/8’i kaçtır?', options: ['6', '8', '9', '12'], answer_index: 2, explanation: '24×3/8=3×3=9.', purpose: 'apply' },
    { question: '−1/2 ve −2/3 sayılarından hangisi büyüktür?', options: ['−1/2', '−2/3', 'Eşitler', 'Karşılaştırılamaz'], answer_index: 0, explanation: '−1/2=−3/6 ve −2/3=−4/6; −3/6 daha büyüktür.', purpose: 'reason' },
  ],
  finalFacts: [
    'Rasyonel sayı a/b’dir; a,b tam sayı ve b≠0.',
    'Toplama/çıkarma için ortak payda gerekir; çarpımda gerekmez.',
    'Bölmede sıfır olmayan ikinci kesri ters çevirip çarp.',
    'Negatif kesirleri karşılaştırırken sayı doğrusunu veya ortak paydayı kullan.',
    '“Kalanın kesri” önce kalanı bulmayı gerektirir.',
    'Sonucu sadeleştirirken pay ve paydayı aynı sayıyla böl.',
  ],
  next: { body: 'Kesirleri sayı doğrusuna yerleştirerek eşitsizliklerin yönünü ve sınırlarını çalış.', topics: ['Basit Eşitsizlikler'] },
})
