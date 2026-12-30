export const subjects = [
  ['genel', 'Tümü'],
  ['matematik', 'Matematik'],
  ['turkce', 'Türkçe'],
  ['fizik', 'Fizik'],
  ['kimya', 'Kimya'],
  ['biyoloji', 'Biyoloji'],
  ['geometri', 'Geometri'],
  ['tarih', 'Tarih'],
  ['cografya', 'Coğrafya'],
  ['ingilizce', 'İngilizce'],
]

export const names = ['Ege', 'Zeynep', 'Can', 'İpek', 'Emir', 'Sena', 'Defne', 'Mert', 'Eylül']

// Public examples are independent of student profiles and private community data.
const examples = [
  {
    id: 'fonksiyon', subject: 'matematik', topic: 'Fonksiyonlar', grade: 10, portrait: 2,
    question: 'Toplulukta gördüğüm bir fonksiyon sorusunu daha sonra nasıl bulurum?',
    steps: ['Sorunun altındaki kaydet simgesine dokun.', 'Tekrar bakmak için profilinde Kaydedilenler sekmesini aç.'],
  },
  {
    id: 'hiz', subject: 'fizik', topic: 'Çalışma süresi', grade: 11, portrait: 1,
    question: 'Fizik çalışırken süre tutmayı unuttum. Kaydı sonradan ekleyebilir miyim?',
    steps: ['Çalışmalarım bölümünden yeni kayıt aç.', 'Dersi ve çalıştığın tarihi seçip süreyi dakika olarak gir.'],
  },
  {
    id: 'anlam', subject: 'turkce', topic: 'Haftalık takip', grade: 8, portrait: 3,
    question: 'Bu hafta kaç Türkçe sorusu çözdüğümü nereden görebilirim?',
    steps: ['Analiz ekranında son 7 günü seç.', 'Derslere göre soru dağılımında Türkçe satırını aç.'],
  },
  {
    id: 'ucgen', subject: 'geometri', topic: 'Defterim', grade: 9, portrait: 6,
    question: 'Geometri notlarımı ayrı bir yerde tutmak istiyorum. Nasıl yapabilirim?',
    steps: ['Defterim bölümünde yeni bir defter oluştur.', 'Defterine Geometri adını verip notlarını orada topla.'],
  },
  {
    id: 'mol', subject: 'kimya', topic: 'Denemeler', grade: 10, portrait: 4,
    question: 'Kimya branş denemelerindeki netlerimi nasıl karşılaştırırım?',
    steps: ['Analiz ekranında Branş sekmesini aç.', 'Ders listesinden Kimya’yı seç. Grafikte bir denemeye dokunarak ayrıntılarını görebilirsin.'],
  },
  {
    id: 'hucre', subject: 'biyoloji', topic: 'Konu takibi', grade: 9, portrait: 8,
    question: 'Biyolojide hangi konulara tekrar dönmem gerektiğini nereden takip ederim?',
    steps: ['Soru sayılarını kaydederken konuyu da seç.', 'Analiz ekranındaki Konular sekmesinde Biyoloji dersini aç.'],
  },
  {
    id: 'olcek', subject: 'cografya', topic: 'Çalışma geçmişi', grade: 9, portrait: 5,
    question: 'Geçen hafta coğrafya çalıştığım günün kaydını nasıl bulurum?',
    steps: ['Analiz ekranında Çalışma sekmesini ve 30 günlük aralığı seç.', 'Günlük çalışma geçmişinde ilgili tarihe dokun.'],
  },
  {
    id: 'tbmm', subject: 'tarih', topic: 'Dönem karşılaştırması', grade: 8, portrait: 9,
    question: 'Tarihe geçen aya göre daha fazla vakit ayırmış mıyım?',
    steps: ['Analiz ekranında Kıyasla sekmesini aç ve Aylık seçeneğine dokun.', 'Süreyi seçip Tarih satırındaki iki dönemi karşılaştır.'],
  },
  {
    id: 'since', subject: 'ingilizce', topic: 'Soru takibi', grade: 10, portrait: 7,
    question: 'İngilizcede boş bıraktığım soruları günlük kayda nasıl eklerim?',
    steps: ['Çalışmalarım bölümünde İngilizce için bir kayıt aç.', 'Boş bıraktığın soru sayısını Boş alanına yaz.'],
  },
]

export function normalizeSearch(text) {
  return text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i').replace(/\u2060/g, '').replace(/\s+/g, ' ')
}

export const questions = examples.map(item => {
  const label = subjects.find(([slug]) => slug === item.subject)[1]
  const author = names[item.portrait - 1]
  const index = normalizeSearch([label, item.topic, item.question, ...item.steps].join(' '))
  return { ...item, label, author, index }
})

export function findQuestions(query) {
  const words = normalizeSearch(query.trim()).split(/\s+/)
  return questions.filter(item => words.every(word => item.index.includes(word)))
}
