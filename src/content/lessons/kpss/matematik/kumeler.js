import { createKpssMathLesson } from './factory.js'

const ornek = (seviye, baslik, prompt, adimlar, answer, takeaway) => ({
  title: 'Seviye ' + seviye + ' · ' + baslik, prompt,
  steps: adimlar.map(([title, body]) => ({ title, body })),
  answer, takeaway,
})

export default createKpssMathLesson({
  slug: 'kpss-matematik-kumeler',
  topic: 'Kümeler',
  order: 12,
  minutes: 65,
  prerequisites: [{ topic: 'Temel Kavramlar', why: 'Küme sorularındaki sayı ve koşulları açık okumak gerekir.' }],
  outcomes: ['Eleman, alt küme ve eşit küme kavramlarını ayırt ederim.', 'Birleşim, kesişim, fark ve tümleyen işlemlerini diyagramda gösteririm.', 'İki veya üç kümeli sayma sorularında ortak bölgeyi bir kez sayarım.'],
  lead: 'Önce evreni ve ortak bölgeyi belirle; sonra sayı veya eleman işlemini yap.',
  diagram: { image_url: '/lesson-assets/kpss-matematik/kume-kesisim.svg', title: 'Kesişim, yalnız ortak eleman', caption: 'A={1,2,3}, B={3,4,5}; ortak eleman 3 olduğundan A∩B={3}.', alt: 'Kesişen iki küme çemberi. A yalnız 1 ve 2, ortak bölgede 3, B yalnız 4 ve 5.' },
  introduction: 'Küme, elemanları açıkça belirlenebilen bir topluluktur. Sıra ve tekrar eleman sayısını değiştirmez: {1,2,2} ile {2,1} aynı kümeyi gösterir. “Güzel sayılar” gibi öznel bir ifade küme tanımı değildir; “10’dan küçük çift doğal sayılar” belirgindir.\n\nKüme sorusunda ilk iş evrensel kümeyi ve hangi elemanın hangi bölgeye girdiğini belirlemektir. A∩B, iki koşulu birden sağlayanları; A∪B, en az birini sağlayanları gösterir. Yalnız A isteyen soruda A∖B kullanılır. “Hiçbiri” istendiğinde evrenden birleşimin eleman sayısı çıkarılır. Üç kümeli sorularda ortadaki üçlü kesişim en önce yazılır. Her eleman Venn şemasında yalnız bir bölgeye yerleştirilir; formül bu saymanın kısa yoludur.',
  why: { question: 'İki kümenin eleman sayıları neden doğrudan toplanmaz?', body: 'A’da 8, B’de 7 eleman ve iki kümede ortak 3 eleman varsa 8+7 toplamında ortak üç eleman iki kez sayılmıştır. Birleşimin eleman sayısı 8+7−3=12 olur. Çıkarılan sayı yalnız kesişimin eleman sayısıdır.' },
  concepts: [
    { term: 'Eleman ve alt küme', body: 'x∈A, x nesnesinin A’nın elemanı olduğunu; B⊆A, B’deki her elemanın A’da bulunduğunu söyler. Eleman ile alt küme farklı türden ilişkidir. Boş küme her kümenin alt kümesidir.' },
    { term: 'Birleşim, kesişim, fark', body: 'A∪B en az birinde bulunanlar; A∩B ikisinde birden bulunanlar; A∖B yalnız A’da bulunanlardır. “Veya” matematikte genellikle iki koşuldan biri ya da ikisi anlamındadır.' },
    { term: 'Tümleyen ve evren', body: 'A’nın tümleyeni, belirtilen evrensel kümede olup A’da olmayanlardır. Evren verilmeden tümleyeni saymak belirsizdir. s(A′)=s(E)−s(A).' },
    { term: 'Eleman sayısı', body: 's(A∪B)=s(A)+s(B)−s(A∩B). Ayrık kümelerde kesişim boştur ve çıkarılacak ortak sayı 0’dır. İki kümeye girmeyenler s(E)−s(A∪B) ile bulunur.' },
  ],
  quickFacts: ['Kümede sıra ve tekrar önemli değildir.', '∈ eleman, ⊆ alt küme ilişkisidir.', 'Kesişim “ve”, birleşim “en az biri” koşuludur.', 'Yalnız A=s(A)−s(A∩B).', 'Hiçbiri=evren−birleşim.', 'n elemanlı kümenin alt küme sayısı 2^n; öz alt küme sayısı 2^n−1.'],
  method: { title: 'Venn şemasını nasıl doldururum?', intro: 'Sayıları dıştan içe gelişigüzel dağıtma; en kısıtlı ortak bölgeden başla.', checks: [
    { question: 'Soru “her ikisi” diyor mu?', yes: 'Kesişim bölgesini belirle ve önce oraya yaz.', no: '“Yalnız” veya “en az biri” ifadesini ara.' },
    { question: 'Soru “yalnız A” diyor mu?', yes: 'A toplamından A∩B’yi çıkar.', no: 'Birleşim ve evren ilişkisini kur.' },
    { question: 'Soru “hiçbiri” diyor mu?', yes: 'Evrenden birleşimi çıkar.', no: 'Tüm bölgelere yerleşen sayıların toplamını denetle.' },
  ], takeaway: 'Her öğrenci veya nesne diyagramın tam bir bölgesinde bulunur.' },
  formula: { title: 'İki kümeli sayma', latex: 's(A\\cup B)=s(A)+s(B)-s(A\\cap B)', meaning: 'İki kez sayılan ortak elemanlar bir kez çıkarılır.', variables: [{ symbol: 's(A)', meaning: 'A kümesinin eleman sayısı' }] },
  examples: [
    ornek(1, 'Tekrar ve sıralamayı ayır', 'A={1,2,2,3} ise s(A) kaçtır?', [['Tekrarı sil', '2 iki kez yazılsa da tek elemandır.'], ['Elemanları say', 'A={1,2,3}; s(A)=3.']], '3.', 'Yazılan terim sayısı ile eleman sayısını karıştırma.'),
    ornek(1, 'Kesişimi bul', 'A={1,2,4,6}, B={2,3,6} ise A∩B nedir?', [['Ortakları seç', '2 ve 6 iki kümede de vardır.'], ['Kümeyi yaz', 'A∩B={2,6}.']], '{2,6}.', 'Kesişim için iki koşul birlikte gerekir.'),
    ornek(2, 'Fark kümesini oku', 'A={a,b,c,d}, B={b,d,e} ise A∖B nedir?', [['A’dan başla', 'a,b,c,d elemanlarını gözden geçir.'], ['B’de olanları çıkar', 'b ve d gider; a ve c kalır.']], '{a,c}.', 'A∖B ile B∖A genellikle farklıdır.'),
    ornek(2, 'İki kümenin birleşimini say', 's(A)=9, s(B)=8, s(A∩B)=3 ise s(A∪B) kaçtır?', [['Topla', '9+8=17.'], ['Ortakları bir kez çıkar', '17−3=14.']], '14.', 'Kesişim toplamda iki kez bulunduğundan bir kez çıkarılır.'),
    ornek(3, 'Yalnız bir grubu bul', '18 kişi matematik, 13 kişi Türkçe kursuna; 7 kişi ikisine de gidiyor. Yalnız matematiğe giden kaçtır?', [['Matematik toplamını yaz', '18 kişinin içinde ortak 7 kişi vardır.'], ['Ortağı ayır', '18−7=11.']], '11.', '“Yalnız” birleşim sayısı değildir.'),
    ornek(3, 'Hiçbirini evrenden bul', '30 kişilik sınıfta 16 kişi A, 14 kişi B etkinliğine katılıyor; 5 kişi ikisine de katılıyor. Hiçbirine katılmayan kaçtır?', [['En az birini bul', '16+14−5=25.'], ['Evrenden çıkar', '30−25=5.']], '5.', 'Evrensel küme tüm sınıftır.'),
    ornek(4, 'Alt küme sayısını hesapla', 'Dört elemanlı bir kümenin öz alt küme sayısı kaçtır?', [['Bütün alt kümeleri say', 'Her eleman alınır veya alınmaz: 2^4=16.'], ['Kendini çıkar', 'Öz alt kümede kümenin kendisi yoktur: 16−1=15.']], '15.', 'Boş küme öz alt küme sayımına dahildir.'),
    ornek(4, 'Bilinmeyen kesişimi bul', 's(A)=15, s(B)=11 ve s(A∪B)=20 ise ortak kaç eleman vardır?', [['Formülü ters kur', '20=15+11−s(A∩B).'], ['Çöz', 's(A∩B)=6.']], '6.', 'Birleşim küçükse ortak bölge vardır.'),
    ornek(5, 'Yalnız iki gruptan birini say', '40 kişiden 22’si İngilizce, 18’i Almanca biliyor ve 6’sı hiçbirini bilmiyor. Yalnız İngilizce bilen kaçtır?', [['Birleşimi bul', '40−6=34.'], ['Kesişimi bul', '22+18−34=6.'], ['Yalnız İngilizceyi bul', '22−6=16.']], '16.', 'Hiçbiri bilgisi önce birleşimi verir.'),
    ornek(5, 'Üçlü bölgeleri ayır', 'A, B ve C kurslarına sırasıyla 8, 7, 6 kişi; A∩B=3, A∩C=2, B∩C=2 ve üçüne birden 1 kişi gidiyor. En az birine giden kaçtır?', [['Üçlü sayımı yaz', '8+7+6−3−2−2+1.'], ['Hesapla', '21−7+1=15.'], ['Nedeni kontrol et', 'Üçlü eleman ilk toplamda üç, ikili çıkarmalarda üç kez sayılır; bir kez geri eklenir.']], '15.', 'İkili kesişimler üçlü ortakları da içerir.'),
  ],
  traps: [
    { title: '“Veya”yı yalnız birine indirme', wrong: 'A veya B istenirse A∖B ile B∖A toplanır.', right: 'Birleşim ortakları da içerir.', body: '“En az biri” ifadesi ortak bölgeyi dışlamaz.' },
    { title: 'Alt küme ile elemanı karıştırma', wrong: '{1}∈{1,2}.', right: '1∈{1,2}; {1}⊆{1,2}.', body: 'Kümenin içinde 1 vardır, {1} kümesi ayrıca eleman olarak yazılmamıştır.' },
  ],
  checkpoints: [
    { prompt: 'A={1,3,5,7}, B={3,4,5}. A∪B ve A∩B nedir?', hint: 'Birleşimde tekrar yazma.', answer: 'A∪B={1,3,4,5,7}, A∩B={3,5}.' },
    { prompt: '20 kişi A, 15 kişi B, 8 kişi ikisine. Yalnız B kaç kişi?', hint: 'B toplamından ortakları çıkar.', answer: '15−8=7 kişi.' },
    { prompt: 's(E)=50 ve s(A∪B)=39 ise hiçbirinde olmayan kaç?', hint: 'Tümleyen düşün.', answer: '50−39=11.' },
    { prompt: 'Üç elemanlı bir kümenin tüm alt küme sayısı kaç?', hint: 'Her eleman için iki seçim vardır.', answer: '2^3=8.' },
    { prompt: 's(A)=14 ve s(A∩B)=5 ise yalnız A bölgesinde kaç eleman vardır? B kümesinin toplamını bilmek gerekli mi?', hint: 'A’nın toplamından ortak bölgeyi çıkar.', answer: '14−5=9. Yalnız A için B’nin toplam eleman sayısı gerekli değildir.' },
  ],
  simulation: { title: 'İki kursun ortak öğrencileri', passage: 'Bir sınıfta 26 kişi A, 20 kişi B kursuna katılıyor. İki kurstan en az birine katılan 38 kişi vardır.', question: 'İki kursa birden katılan kaç kişidir?', options: [
    { text: '4', explanation: '26+20−38 işlemini eksik yapar.' }, { text: '8', explanation: '26+20−38=8; ortak sayı budur.' }, { text: '12', explanation: 'Birleşimden bir kursu çıkarmak yalnız diğerine gidenleri verir.' }, { text: '20', explanation: 'B kursunun tamamı ortak değildir.' }, { text: '46', explanation: 'Bu toplam ortak öğrencileri iki kez sayar.' },
  ], answer_index: 1, stem_analysis: '“En az biri” birleşim, “ikisi birden” kesişimdir.', critical_point: '38=26+20−kesişim.', takeaway: 'Kesişim 8 kişidir.' },
  simulations: [{ title: 'Hiçbir etkinliğe katılmayanlar', passage: '50 kişilik grupta 24 kişi satranç, 21 kişi müzik etkinliğinde; 9 kişi her ikisindedir.', question: 'Bu iki etkinliğin hiçbirine katılmayan kaç kişi vardır?', options: [
    { text: '5', explanation: 'Yalnız sayılarını karıştırır.' }, { text: '9', explanation: 'Bu ortak katılan sayısıdır.' }, { text: '14', explanation: 'Birleşim 24+21−9=36; 50−36=14.' }, { text: '36', explanation: 'Bu en az birine katılan sayısıdır.' }, { text: '41', explanation: 'Yalnız ortak 9 kişiyi evrenden çıkarmak yetersizdir.' },
  ], answer_index: 2, stem_analysis: 'Önce en az birini bul, sonra evrenden çıkar.', critical_point: 'Ortak bölgeyi toplamdan bir kez düş.', takeaway: 'Hiçbiri 14 kişidir.' }],
  quizzes: [
    { question: 'A={1,2}, B={2,3} ise A∩B nedir?', options: ['{1,3}', '{2}', '{1,2,3}', '∅'], answer_index: 1, explanation: 'İki kümenin ortak tek elemanı 2’dir.', purpose: 'concept' },
    { question: 's(A)=10, s(B)=9, s(A∩B)=4 ise s(A∪B) kaç?', options: ['13', '15', '19', '23'], answer_index: 1, explanation: '10+9−4=15.', purpose: 'apply' },
    { question: '5 elemanlı kümenin öz alt küme sayısı kaç?', options: ['16', '30', '31', '32'], answer_index: 2, explanation: '2^5−1=31.', purpose: 'apply' },
    { question: 'A={1,2,3}, B={2} ise A∖B nedir?', options: ['{2}', '{1,3}', '{1,2,3}', '∅'], answer_index: 1, explanation: 'A’da olup B’de bulunmayanlar 1 ve 3’tür.', purpose: 'concept' },
    { question: 'Evrende 30 eleman, A∪B’de 24 eleman varsa hiçbirinde olmayan kaç?', options: ['4', '6', '24', '54'], answer_index: 1, explanation: '30−24=6.', purpose: 'reason' },
  ],
  finalFacts: ['Birleşim en az birinde; kesişim her ikisinde.', 's(A∪B)=s(A)+s(B)−s(A∩B).', 'Yalnız A=s(A)−s(A∩B).', 'Hiçbiri=s(E)−s(A∪B).', 'Öz alt küme sayısı 2^n−1.', 'Üçlü soruda üçlü kesişimi en başta belirle.'],
  next: { body: 'Kümelerdeki eleman ve seçim fikrini sayma ve olasılık konusuna taşı.', topics: ['Permütasyon - Kombinasyon - Olasılık'] },
})
