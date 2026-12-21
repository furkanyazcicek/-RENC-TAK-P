import { createKpssMathLesson } from './factory.js'

const ornek = (seviye, baslik, prompt, adimlar, answer, takeaway) => ({
  title: 'Seviye ' + seviye + ' · ' + baslik, prompt,
  steps: adimlar.map(([title, body]) => ({ title, body })),
  answer, takeaway,
})

export default createKpssMathLesson({
  slug: 'kpss-matematik-istatistik-ve-grafik-yorumlama',
  topic: 'İstatistik ve Grafik Yorumlama',
  order: 14,
  minutes: 70,
  prerequisites: [{ topic: 'Temel Kavramlar', why: 'Toplam, bölüm ve karşılaştırma gerekir.' }, { topic: 'Oran - Orantı', why: 'Grafikte yüzdeleri ve ölçekleri yorumlarken oran kurulur.' }],
  outcomes: ['Aritmetik ortalama, ortanca, tepe değer ve açıklığı ayırırım.', 'Frekans tablosunda ağırlıklı ortalamayı hesaplarım.', 'Grafiğin eksenini, birimini ve ölçeğini okuyarak güvenilir sonuç çıkarırım.'],
  lead: 'Önce eksen, birim ve veri sayısını oku; sonra hesap yap.',
  diagram: { image_url: '/lesson-assets/kpss-matematik/sutun-grafigi.svg', title: 'Eksen ve birimi okuyarak karşılaştır', caption: 'Örnek grafikte A=4, B=8, C=6 öğrencidir. B sütunu A’nın iki katıdır; fark 4 öğrencidir.', alt: 'Örnek öğrenci sayısı sütun grafiği: A dört, B sekiz, C altı.' },
  introduction: 'İstatistikte aynı veri grubu farklı özetlerle farklı yönlerini gösterir. Ortalama toplamın veri sayısına bölümüdür; ortanca sıralanmış verinin ortasındaki değerdir; tepe değer en sık görülen değerdir; açıklık en büyük ile en küçük arasındaki farktır. Bir uç değer ortalamayı güçlü biçimde değiştirirken ortancayı daha az etkileyebilir. Bu yüzden “tipik değer” sorusunun yanıtı her zaman aritmetik ortalama değildir.\n\nGrafikte önce yatay ve düşey eksenin neyi, hangi birimle ölçtüğünü belirle. Sütun yüksekliği gerçek sayıyı mı, yüzdeyi mi gösteriyor? Düşey eksen sıfırdan başlamıyorsa küçük farklar görsel olarak büyük görünebilir. Çizgi grafiğinde iki nokta arasındaki artış, noktanın yüksekliğinden farklı bir bilgidir. Daire grafiğinde paylar bütünü 360° veya %100 yapmalıdır. Soru “yüzde kaç artış” diyorsa farkı eski değere böl; yalnız “kaç arttı” diyorsa farkı ver.',
  why: { question: 'Aylık değerlerin ortalaması, ayların ortasındaki değer neden olmayabilir?', body: '3,4,5,6,22 verilerinde ortalama 40/5=8; ortanca 5’tir. 22 uç değeri toplamı büyütür. Ortalama bütün değerlerden etkilenir; ortanca sıralamadaki konuma dayanır.' },
  concepts: [
    { term: 'Aritmetik ortalama', body: 'Veri toplamı/veri sayısıdır. Ortalama ve adet biliniyorsa toplam=ortalama×adet. Farklı büyüklükte iki grubun ortalaması, grup ortalamalarının basit ortalaması değildir.' },
    { term: 'Ortanca ve tepe değer', body: 'Ortanca için verileri küçükten büyüğe sırala. Tek adette orta eleman, çift adette ortadaki iki değerin ortalaması alınır. Tepe değer en çok tekrar edendir; birden fazla olabilir.' },
    { term: 'Açıklık ve frekans', body: 'Açıklık maksimum−minimumdur. Frekans bir değerin kaç kez görüldüğünü belirtir. Frekans tablosunda toplam veri sayısı frekansların toplamı, veri toplamı değer×frekans toplamıdır.' },
    { term: 'Grafik okuma', body: 'Sütun karşılaştırma, çizgi zaman içindeki değişim, daire bütündeki pay için uygundur. Ölçek ve başlangıç noktası yorumu etkiler. Korelasyon tek başına neden-sonuç kanıtlamaz.' },
  ],
  quickFacts: ['Ortalama=toplam/adet.', 'Ortancadan önce sıralama yap.', 'Tepe değer en sık görülen değerdir.', 'Açıklık=en büyük−en küçük.', 'Yüzde değişim=fark/eski değer×100.', 'Daire grafiği toplam 360° veya %100’dür.'],
  method: { title: 'Tablo veya grafiği nasıl okurum?', intro: 'İşlemden önce veri sözleşmesini oku.', checks: [
    { question: 'Eksende birim ve ölçek açık mı?', yes: 'Her işareti doğru değere çevir.', no: 'Eksik birim varsa kesin nicelik çıkarma.' },
    { question: 'Soru tipik değeri mi, toplamı mı istiyor?', yes: 'Ortalama/ortanca/tepe değer sözcüğüne göre yöntemi seç.', no: 'Fark veya oran mı istediğini belirle.' },
    { question: 'Yüzde değişim mi isteniyor?', yes: 'Yeni−eski farkını eskiye böl.', no: 'İstenen iki değeri doğrudan karşılaştır.' },
  ], takeaway: 'Grafiğin görüntüsüne değil eksendeki sayıya ve birime dayan.' },
  formula: { title: 'Ortalama ve yüzde değişim', latex: '\\bar{x}=\\frac{\\sum x_i}{n},\\qquad \\%\\,\\text{değişim}=\\frac{\\text{yeni}-\\text{eski}}{\\text{eski}}\\cdot100', meaning: 'Yüzde farkının tabanı eski değerdir; ortalamada veri sayısı paydadır.', variables: [{ symbol: 'n', meaning: 'Veri sayısı' }, { symbol: 'x_i', meaning: 'Her bir veri' }] },
  examples: [
    ornek(1, 'Ortalamayı hesapla', '4, 6, 8, 10 verilerinin ortalaması kaçtır?', [['Topla', '4+6+8+10=28.'], ['Adede böl', '28/4=7.']], '7.', 'Toplamı veri sayısına böl.'),
    ornek(1, 'Açıklığı bul', '3, 11, 5, 8 verilerinin açıklığı kaçtır?', [['Uçları belirle', 'En büyük 11, en küçük 3.'], ['Çıkar', '11−3=8.']], '8.', 'Açıklık orta değerlerle hesaplanmaz.'),
    ornek(2, 'Ortancayı sıradan bul', '9, 1, 4, 7, 3 verilerinin ortancası kaçtır?', [['Sırala', '1,3,4,7,9.'], ['Ortayı seç', 'Üçüncü değer 4.']], '4.', 'Sıralama zorunludur.'),
    ornek(2, 'Çift sayıda veri', '2, 8, 4, 10 verilerinin ortancası kaçtır?', [['Sırala', '2,4,8,10.'], ['İki ortayı ortala', '(4+8)/2=6.']], '6.', 'Ortanca veri grubunda bulunmak zorunda değildir.'),
    ornek(3, 'Frekanslı ortalama', '2 değeri 3 kez, 5 değeri 2 kez görülmüştür. Ortalama kaçtır?', [['Ağırlıklı toplam', '2×3+5×2=16.'], ['Veri sayısı', '3+2=5.'], ['Böl', '16/5=3,2.']], '3,2.', 'Değerlerin frekanslarını ağırlık olarak kullan.'),
    ornek(3, 'Bilinmeyen veriyi bul', 'Üç sayının ortalaması 12; ikisi 9 ve 14 ise üçüncü sayı kaçtır?', [['Toplamı bul', '3×12=36.'], ['Bilinenleri çıkar', '36−9−14=13.']], '13.', 'Ortalama ve adet toplamı belirler.'),
    ornek(4, 'Grupları ağırlıklı birleştir', '10 kişilik grubun ortalaması 60, 20 kişilik grubunki 75. Toplam ortalama kaçtır?', [['Grup toplamları', '10×60=600; 20×75=1500.'], ['Tüm toplam ve adet', '2100 puan, 30 kişi.'], ['Böl', '2100/30=70.']], '70.', '60 ve 75’in basit ortalaması olan 67,5 yanlıştır.'),
    ornek(4, 'Yüzde artışın tabanını seç', 'Grafikte satışlar ocakta 80, şubatta 100. Artış yüzdesi kaçtır?', [['Farkı bul', '100−80=20.'], ['Eskiye böl', '20/80=1/4=%25.']], '%25.', 'Artış yüzdesinde payda yeni değer değildir.'),
    ornek(5, 'Daire dilimini sayıya çevir', '120 öğrencinin tercih grafiğinde A dilimi 90° ise A’yı kaç öğrenci seçmiştir?', [['Payı bul', '90/360=1/4.'], ['Bütüne uygula', '120×1/4=30.']], '30.', 'Dairede 360° bütün öğrencidir.'),
    ornek(5, 'Bir grafikten çıkarılamayanı ayır', 'Bir çizgi grafiği haftalık ürün satış adetlerini 10, 15, 12 gösteriyor. “İkinci hafta satış geliri en fazladır” denebilir mi?', [['Verilen büyüklüğü tanı', 'Grafikte yalnız adet var, fiyat veya gelir yok.'], ['Sonucu sınırla', 'İkinci hafta adet en yüksek; gelir için fiyat bilgisi gerekir.']], 'Hayır; gelir çıkarılamaz.', 'Grafiğin ölçmediği niceliği kesinleştirme.'),
  ],
  traps: [
    { title: 'Grup ortalamalarını basit ortalama', wrong: '10 kişide 60, 20 kişide 75 ise toplam ortalama 67,5.', right: 'Toplamları adede göre ağırlıklandır: 70.', body: 'Grupların büyüklüğü eşit değilse doğrudan iki ortalamayı ortalama.' },
    { title: 'Eksenin ölçmediğini okuma', wrong: 'Satış adedi artmışsa gelir kesin artmıştır.', right: 'Gelir için fiyat da bilinmelidir.', body: 'Grafiğin birimini ve sınırını kontrol et.' },
  ],
  checkpoints: [
    { prompt: '5, 7, 9 verilerinin ortalaması kaçtır?', hint: 'Toplam 21.', answer: '21/3=7.' },
    { prompt: '1, 8, 4, 6 verilerinin ortancası kaçtır?', hint: 'Önce sırala.', answer: '1,4,6,8; ortanca (4+6)/2=5.' },
    { prompt: 'Bir değer 40’tan 50’ye çıktı. Yüzde kaç arttı?', hint: 'Taban eski değer 40.', answer: '10/40=%25.' },
    { prompt: '200 kişilik daire grafiğinde 72° dilim kaç kişiyi gösterir?', hint: '72/360=1/5.', answer: '200/5=40 kişi.' },
    { prompt: '2, 2, 5, 7, 9 verilerinde ortanca ve tepe değer kaçtır? Sonuçların neden farklı çıktığını da düşün.', hint: 'Veriler zaten sıralı; orta değer ve en sık tekrarlanan değeri ayrı bul.', answer: 'Ortanca 5, tepe değer 2’dir. Ortanca konuma, tepe değer tekrar sıklığına bakar.' },
  ],
  simulation: { title: 'İki grubun ortalaması', passage: 'Bir sınıfta 12 öğrencinin sınav ortalaması 70, 8 öğrencinin ortalaması 80’dir.', question: '20 öğrencinin genel ortalaması kaçtır?', options: [
    { text: '72', explanation: 'Grup büyüklüklerini yanlış ağırlıklandırır.' }, { text: '74', explanation: '(12×70+8×80)/20=1480/20=74.' }, { text: '75', explanation: '70 ve 80’in basit ortalamasıdır; gruplar eşit değil.' }, { text: '76', explanation: '80 ortalamalı gruba fazla ağırlık verir.' }, { text: '80', explanation: 'Yalnız ikinci grubun ortalamasıdır.' },
  ], answer_index: 1, stem_analysis: 'Grupların öğrenci sayıları farklıdır.', critical_point: 'Önce toplam puan 1480’i bul.', takeaway: 'Genel ortalama 74.' },
  simulations: [{ title: 'Tablodan artış yüzdesi', passage: 'Bir ürünün üretimi 2024’te 120, 2025’te 150 adettir. Tabloda fiyat bilgisi yoktur.', question: 'Üretim adedi yüzde kaç artmıştır?', options: [
    { text: '%20', explanation: '30’u yeni değer 150’ye böler.' }, { text: '%25', explanation: 'Artış 30; eski değer 120; 30/120=%25.' }, { text: '%30', explanation: '30 adetlik farkı yüzde sanır.' }, { text: '%50', explanation: 'Farkın ölçeğini yanlış yorumlar.' }, { text: '%125', explanation: 'Bu yeni/eski oranının yüzdesidir; artış yüzdesi değildir.' },
  ], answer_index: 1, stem_analysis: 'Sorulan üretim adedinin artışıdır; gelir hakkında bilgi yoktur.', critical_point: 'Artışı 2024 değerine böl.', takeaway: 'Artış %25.' }],
  quizzes: [
    { question: '2,4,6 verilerinin ortalaması kaç?', options: ['3', '4', '5', '6'], answer_index: 1, explanation: '(2+4+6)/3=4.', purpose: 'apply' },
    { question: '1,3,3,5 verilerinin tepe değeri kaç?', options: ['1', '3', '4', '5'], answer_index: 1, explanation: '3 iki kez görünür, diğerleri bir kez.', purpose: 'concept' },
    { question: '3,8,11 verilerinin açıklığı kaç?', options: ['3', '5', '8', '11'], answer_index: 2, explanation: '11−3=8.', purpose: 'apply' },
    { question: '50’den 60’a artış yüzde kaçtır?', options: ['%10', '%20', '%25', '%60'], answer_index: 1, explanation: '10/50=%20.', purpose: 'reason' },
    { question: 'Daire grafiğinde 180° bütünün kaçta kaçıdır?', options: ['1/4', '1/3', '1/2', '3/4'], answer_index: 2, explanation: '180/360=1/2.', purpose: 'apply' },
  ],
  finalFacts: ['Ortalama toplam/adet, ortanca sıralı ortadaki, tepe değer en sık olandır.', 'Frekanslı ortalamada değer×frekansları topla.', 'Açıklık büyük−küçük.', 'Yüzde değişimde taban eski değerdir.', 'Eksenin birimi ve başlangıcı yorumu belirler.', 'Grafiğin vermediği fiyat, neden veya gelir sonucu çıkarma.'],
  next: { body: 'Nicelik okuma becerisini geometride şekil ve ölçü ilişkilerine uygula.', topics: ['Geometri > Temel Kavramlar'] },
})
