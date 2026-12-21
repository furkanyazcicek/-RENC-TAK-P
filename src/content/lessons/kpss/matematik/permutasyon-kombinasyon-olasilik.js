import { createKpssMathLesson } from './factory.js'

const ornek = (seviye, baslik, prompt, adimlar, answer, takeaway) => ({
  title: 'Seviye ' + seviye + ' · ' + baslik, prompt,
  steps: adimlar.map(([title, body]) => ({ title, body })),
  answer, takeaway,
})

export default createKpssMathLesson({
  slug: 'kpss-matematik-permutasyon-kombinasyon-olasilik',
  topic: 'Permütasyon - Kombinasyon - Olasılık',
  order: 13,
  minutes: 80,
  prerequisites: [{ topic: 'Kümeler', why: 'Sonuçları ve koşulları küme gibi saymak gerekir.' }, { topic: 'Temel Kavramlar', why: 'Çarpma ve kesir hesabı kullanılır.' }],
  outcomes: ['Çarpma kuralı ile toplamayı doğru durumda kullanırım.', 'Sıra önemliyse permütasyon, değilse kombinasyon seçerim.', 'Olasılıkta eş olasılıklı sonuçları ve koşullu örnek uzayını ayırırım.'],
  lead: '“Sıra değişince yeni durum oluşur mu?” sorusu yöntemi seçtirir.',
  diagram: { image_url: '/lesson-assets/kpss-matematik/iki-atis-agaci.svg', title: 'İki atışın olası yolları', caption: 'İki bağımsız adil para atışında YY, YT, TY, TT farklı sıralı sonuçlardır; her birinin olasılığı 1/4.', alt: 'İki para atışı için dört dallı olasılık ağacı: yazı yazı, yazı tura, tura yazı, tura tura.' },
  introduction: 'Sayma sorularında formül seçmeden önce bir sonucu yaz ve elemanların yerini değiştir. Sonuç değişiyorsa sıralama önemlidir; permütasyon veya çarpma kuralı kullanılır. Takım seçimi gibi sıra önemsizse kombinasyon kullanılır. Ayrık seçeneklerden biri olacaksa sayılar toplanır; ardışık bağımsız kararlar varsa seçenek sayıları çarpılır.\n\nOlasılık, istenen eş olasılıklı sonuç sayısının tüm sonuç sayısına oranıdır. Bütün sonuçların eş olasılıklı olması şarttır; örneğin iki zarın toplamları 2 ile 12 arasında olsa da bu 11 toplam aynı olasılıkta değildir. Çekilişlerde geri koyma olup olmadığı özellikle önemlidir: geri koymadan ikinci seçimin örnek uzayı küçülür. “En az bir” sorularında çoğu zaman ters olayı saymak daha güvenlidir. Olasılık 0 ile 1 arasındadır; bu aralığın dışındaki hesap kesin bir sayma hatasına işaret eder.',
  why: { question: '3 kişiden 2 kişi seçmekle görev dağıtmak neden farklıdır?', body: 'Ali ve Ece’den oluşan ikili, seçimde tek gruptur. Başkan Ali, yardımcı Ece ile başkan Ece, yardımcı Ali iki farklı görev dağılımıdır. Seçim C(3,2)=3; iki sıralı görev 3×2=6 sonuç verir.' },
  concepts: [
    { term: 'Toplama ve çarpma ilkesi', body: 'Birbirini dışlayan iki seçenekten birini yapma yolları toplanır. İlk adımı m, ikinci adımı n yolla yapılan ardışık işlem m×n yolla biter. “Ya da” ve “ardından” sözcüklerini koşullarla birlikte oku.' },
    { term: 'Permütasyon', body: 'n farklı nesneden r tanesinin sıralı yerleşimi P(n,r)=n!/(n−r)! olur. n!=n×(n−1)×…×1 ve 0!=1. Tekrar serbestse her konumun seçenek sayısı ayrıca incelenir.' },
    { term: 'Kombinasyon', body: 'n farklı nesneden r tanesinin sırasız seçimi C(n,r)=n!/[r!(n−r)!]. C(n,r)=C(n,n−r). Aynı seçimin r! farklı sırası tek grup sayıldığı için permütasyon r!’e bölünür.' },
    { term: 'Olasılık', body: 'Eş olasılıklı durumda P(A)=s(A)/s(E). Tümleyen P(A′)=1−P(A). Ayrık olaylarda birleşim olasılıkları toplanır; ortak olabilen olaylarda kesişim bir kez çıkarılır.' },
  ],
  quickFacts: ['Görev dağıtımı sıralı, ekip seçimi sırasızdır.', '0!=1.', 'Tekrarlı seçimde ve geri koymada örnek uzay değişebilir.', 'Olasılık 0 ile 1 arasındadır.', 'En az bir = 1−hiçbiri.', 'Zar toplamlarını eş olasılıklı sanma.'],
  method: { title: 'Sayma yolunu nasıl seçerim?', intro: 'Önce bir sonucu üret ve sırasını değiştir.', checks: [
    { question: 'Yer değişimi farklı sonuç veriyor mu?', yes: 'Sıralı yerleştirme veya aşamalı çarpma kullan.', no: 'Kombinasyonla grubu say.' },
    { question: 'Kararların biri diğerinin seçeneklerini değiştiriyor mu?', yes: 'Kalan seçenek sayısını her adımda yeniden yaz.', no: 'Sabit seçenekleri çarp.' },
    { question: 'İstenen “en az bir” olayı mı?', yes: 'Hiçbiri olayını sayıp 1’den çıkar.', no: 'İstenenleri tüm eş olasılıklı sonuçlara böl.' },
  ], takeaway: 'Bütün sonuçlar eş olasılıklı değilse ham sonuç sayısını doğrudan oranlama.' },
  formula: { title: 'Seçim ve sıralama', latex: 'P(n,r)=\\frac{n!}{(n-r)!},\\qquad C(n,r)=\\frac{n!}{r!(n-r)!}', meaning: 'P sıralı yerleşimi, C sırasız seçimi sayar.', variables: [{ symbol: 'n', meaning: 'Toplam farklı nesne' }, { symbol: 'r', meaning: 'Seçilen nesne sayısı' }] },
  examples: [
    ornek(1, 'Aşamalı seçimi çarp', '3 gömlek ve 4 pantolonla kaç farklı takım yapılır?', [['İki karar var', 'Gömlek 3, pantolon 4 seçenek.'], ['Çarp', '3×4=12 takım.']], '12.', 'Ardışık bağımsız kararlar çarpılır.'),
    ornek(1, 'Ayrık seçenekleri topla', 'Bir öğrenci 5 romandan veya 3 öyküden yalnız bir kitap seçecek. Kaç seçim yapabilir?', [['Seçenekleri ayır', 'Kitap ya roman ya öyküdür.'], ['Topla', '5+3=8.']], '8.', 'Tek seçimde ayrık türler toplanır.'),
    ornek(2, 'Sıralı görev dağıt', '5 kişiden başkan ve yardımcısı kaç farklı biçimde seçilir?', [['Başkanı seç', '5 seçenek.'], ['Yardımcıyı seç', 'Aynı kişi olamaz; 4 seçenek.'], ['Çarp', '5×4=20.']], '20.', 'Görevler farklı olduğu için sıra önemlidir.'),
    ornek(2, 'Sırasız takım seç', '5 kişiden 2 kişilik ekip kaç biçimde oluşturulur?', [['Sıralı say', '5×4=20.'], ['Tekrarlanan düzenleri çıkar', 'Her ikili 2! kez sayıldı: 20/2=10.']], '10.', 'Ekipte iki kişinin yeri değişince yeni ekip oluşmaz.'),
    ornek(3, 'Yan yana oturma kısıtı', 'A ve B yan yana olacak biçimde 4 farklı kişi sıraya kaç yolla dizilir?', [['İkiliyi blok yap', 'AB bloğu ve diğer iki kişi: 3 nesne, 3!=6 sıra.'], ['Blok içini sırala', 'AB veya BA: 2 sıra.'], ['Çarp', '6×2=12.']], '12.', 'Yan yanalıkta blok içi sıra unutulmaz.'),
    ornek(3, 'Rakamı tekrar etmeyen sayı', '1,2,3,4 rakamlarıyla rakamları farklı üç basamaklı kaç sayı yazılır?', [['Basamakları sırala', 'Yüzler 4, onlar 3, birler 2 seçenek.'], ['Çarp', '4×3×2=24.']], '24.', 'Seçilen rakam geri gelmez.'),
    ornek(4, 'Basit olasılığı kur', 'Bir torbada 3 kırmızı, 2 mavi bilye var. Rastgele bir bilyenin mavi olma olasılığı kaçtır?', [['Tüm sonuçları say', 'Toplam 5 eş olasılıklı bilye.'], ['İstenenleri say', 'Mavi 2 bilye.'], ['Oranı kur', '2/5.']], '2/5.', 'Renk sayısı değil bilye sayısı oranlanır.'),
    ornek(4, 'Geri koymadan iki çekiş', '4 beyaz, 2 siyah bilyeden geri koymadan art arda iki beyaz çekme olasılığı kaçtır?', [['İlki', '4/6 olasılıkla beyaz.'], ['İkincisi', 'İlk beyazdan sonra 3 beyaz, toplam 5 bilye kalır: 3/5.'], ['Çarp', '(4/6)×(3/5)=2/5.']], '2/5.', 'İkinci payda 6 değil 5’tir.'),
    ornek(5, 'En az bir için tümleyeni kullan', 'Adil bir para üç kez atılıyor. En az bir kez yazı gelme olasılığı kaçtır?', [['Ters olayı yaz', 'Hiç yazı gelmemesi üç kez tura demektir.'], ['Tersin olasılığı', '(1/2)^3=1/8.'], ['Birden çıkar', '1−1/8=7/8.']], '7/8.', 'En az bir olayı tümleyenden kısa hesaplanır.'),
    ornek(5, 'Zar toplamlarını eş sanma', 'İki adil zar atılıyor. Toplamın 7 olma olasılığı kaçtır?', [['Örnek uzayı kur', 'Sıralı 6×6=36 sonuç vardır.'], ['Uygunları say', '(1,6),(2,5),(3,4),(4,3),(5,2),(6,1): 6 sonuç.'], ['Oranı bul', '6/36=1/6.']], '1/6.', 'Toplam değerleri değil zar çiftlerini eş olasılıklı say.'),
  ],
  traps: [
    { title: 'Seçim ile görev dağıtımını karıştırma', wrong: 'Başkan ve yardımcısı C(5,2)=10 yolla seçilir.', right: 'Görevler ayrıldığı için 5×4=20 yol vardır.', body: 'Sıra değişimi yeni sonuçsa permütasyon kullan.' },
    { title: 'Geri koymadan paydayı sabit tutma', wrong: 'İkinci çekişte toplam hâlâ 6 bilye.', right: 'Geri koyma yoksa toplam 5’e düşer.', body: 'Her çekişten önce torbadaki kalanları yaz.' },
  ],
  checkpoints: [
    { prompt: '6 kişiden 3 kişilik ekip kaç yolla seçilir?', hint: 'Sıra önemsizdir.', answer: 'C(6,3)=20.' },
    { prompt: '6 kişiden üç farklı göreve atama kaç yolla yapılır?', hint: 'Sıra önemlidir.', answer: '6×5×4=120.' },
    { prompt: 'Adil zarın tek sayı gelme olasılığı kaçtır?', hint: 'Tekler 1,3,5.', answer: '3/6=1/2.' },
    { prompt: 'İki para atışında en az bir yazı olasılığını tümleyenden bul.', hint: 'Hiç yazı gelmemesi iki tura.', answer: '1−1/4=3/4.' },
    { prompt: 'A, B, C harfleri kaç farklı sırada yazılabilir? Aynı üç harfi ekip olarak seçmek kaç farklı sonuçtur?', hint: 'İlkinde yer değişimi sonucu değiştirir; ikincisinde değiştirmez.', answer: 'Sıralama 3!=6, üçlü ekibin seçimi yalnız 1 yoldur.' },
  ],
  simulation: { title: 'İki görev ve bir kısıt', passage: 'Altı adaydan başkan ve sekreter seçilecektir. Ayşe başkan olmayacaktır; aynı kişi iki görev alamaz.', question: 'Kaç farklı seçim yapılır?', options: [
    { text: '15', explanation: 'İki kişilik ekip sayar; görev ayrımını kaçırır.' }, { text: '20', explanation: 'Ayşe’nin sekreter olabildiği durumları eksik sayar.' }, { text: '25', explanation: 'Başkan için Ayşe dışındaki 5, sekreter için kalan 5 aday: 25.' }, { text: '30', explanation: 'Başkana tüm 6 kişiyi izinli sayar.' }, { text: '36', explanation: 'Aynı kişiye iki görev verme durumlarını da içerir.' },
  ], answer_index: 2, stem_analysis: 'Ayşe yalnız başkanlık için yasaklıdır; sekreter olabilir.', critical_point: 'Başkan 5, sekreter seçilmiş başkan dışındaki 5 kişi.', takeaway: '5×5=25.' },
  simulations: [{ title: 'Geri koymadan olasılık', passage: 'Kutuda 3 sarı, 2 yeşil top vardır. Geri koymadan art arda iki top çekilir.', question: 'İkisinin de yeşil olma olasılığı kaçtır?', options: [
    { text: '1/10', explanation: '(2/5)×(1/4)=1/10.' }, { text: '2/25', explanation: 'İkinci çekişte toplamı 5 sanır.' }, { text: '1/5', explanation: 'İlk çekiş olasılığını tek başına yorumlar.' }, { text: '2/5', explanation: 'Bu yalnız ilk topun yeşil olasılığıdır.' }, { text: '1/2', explanation: 'Renkleri eş olasılıklı sanır.' },
  ], answer_index: 0, stem_analysis: 'Geri koyma yoktur; ilk yeşilden sonra bir yeşil ve toplam dört top kalır.', critical_point: 'İkinci oran 1/4 olmalıdır.', takeaway: 'Olasılık 1/10.' }],
  quizzes: [
    { question: '4 kişiden iki farklı göreve atama kaç yoldur?', options: ['6', '8', '12', '16'], answer_index: 2, explanation: '4×3=12; görevler farklıdır.', purpose: 'concept' },
    { question: '4 kişiden ikili ekip sayısı kaç?', options: ['4', '6', '8', '12'], answer_index: 1, explanation: 'C(4,2)=6.', purpose: 'apply' },
    { question: 'Adil zarda 6 gelmeme olasılığı kaçtır?', options: ['1/6', '1/2', '2/3', '5/6'], answer_index: 3, explanation: 'Altı sonuçtan beşi 6 değildir.', purpose: 'reason' },
    { question: 'Bir olayın olasılığı hangi aralıktadır?', options: ['−1 ile 1', '0 ile 1', '0 ile 100', '1 ile 2'], answer_index: 1, explanation: 'Olasılık 0≤P≤1.', purpose: 'concept' },
    { question: 'İki para atışında iki yazı gelme olasılığı kaçtır?', options: ['1/4', '1/3', '1/2', '3/4'], answer_index: 0, explanation: 'YY, YT, TY, TT eş olasılıklı dört sonuçtur; yalnız YY uygundur.', purpose: 'apply' },
  ],
  finalFacts: ['Ayrık seçenekler toplanır; ardışık adımlar çarpılır.', 'Sıra önemliyse permütasyon, değilse kombinasyon.', 'Geri koymadan her adımda kalanları yeniden say.', 'Olasılık=istenen/eş olasılıklı tüm sonuçlar.', 'En az bir=1−hiçbiri.', 'İki zarın toplamları eş olasılıklı değildir.'],
  next: { body: 'Saydığın sonuçları tablo ve grafiklerden okumak için istatistiğe geç.', topics: ['İstatistik ve Grafik Yorumlama'] },
})
