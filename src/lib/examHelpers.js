export const SUBJECT_PRESETS = {
  LGS: ['Türkçe', 'Matematik', 'Fen Bilimleri', 'T.C. İnkılap Tarihi', 'Din Kültürü', 'İngilizce'],
  TYT: ['Türkçe', 'Sosyal Bilimler', 'Matematik', 'Fen Bilimleri'],
  AYT: ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Edebiyat', 'Tarih', 'Coğrafya', 'Felsefe'],
  KPSS: ['Türkçe', 'Matematik', 'Tarih', 'Coğrafya', 'Vatandaşlık', 'Güncel Bilgiler'],
}

export function branchSubjects(catalog, type = '') {
  if (type === 'TYT') return [...SUBJECT_PRESETS.TYT, 'Geometri', 'Fizik', 'Kimya', 'Biyoloji', 'Tarih', 'Coğrafya', 'Felsefe', 'Din Kültürü']
  if (type === 'AYT') return catalog.subjects.filter(name => !['Türkçe', 'İngilizce'].includes(name))
  if (catalog.program === 'KPSS') return [...catalog.subjects, 'Güncel Bilgiler']
  if (catalog.program === 'YKS') return [...catalog.subjects, 'Sosyal Bilimler', 'Fen Bilimleri']
  return [...catalog.subjects]
}

// Sorunlu Sorular'da öğrencinin "Ders" seçebilmesi için ortak liste.
// Konu (topic) serbest metin — sabit bir listeye bağlı değil.
export const COMMON_SUBJECTS = [
  'Matematik',
  'Geometri',
  'Türkçe',
  'Fizik',
  'Kimya',
  'Biyoloji',
  'Tarih',
  'Coğrafya',
  'Felsefe',
  'Din Kültürü',
  'İngilizce',
  'Edebiyat',
  'Vatandaşlık',
  'Diğer',
]

// Sınav türüne göre yanlış katsayısı farklıdır: LGS'de 3 yanlış 1 doğruyu,
// diğer sınavlarda (TYT/AYT/KPSS/YKS) 4 yanlış 1 doğruyu götürür.
// examType belirtilmezse (ör. günlük çalışma kayıtları, genel deneme
// önizlemeleri gibi sınav türünün önemli olmadığı yerlerde) geriye dönük
// uyumluluk için varsayılan olarak /4 uygulanır.
export function calcNet(correct, incorrect, examType) {
  const c = Number(correct) || 0
  const i = Number(incorrect) || 0
  const divider = examType === 'LGS' ? 3 : 4
  return Math.round((c - i / divider) * 100) / 100
}

// Eski form boş doğru/yanlış/boş alanlarını 0/0/0 olarak kaydedebiliyordu.
// Böyle bir satır ölçülmüş bir 0 net değildir. Gerçekten bütün soruları boş
// bırakılmış bir denemede ise empty > 0 olur ve sonuç 0 net olarak gösterilir.
export function resolveBranchExamNet(exam) {
  const counts = [exam.correct, exam.incorrect, exam.empty]
  if (counts.some((count) => count != null)) {
    const total = counts.reduce((sum, count) => sum + (Number(count) || 0), 0)
    return total > 0 ? calcNet(exam.correct, exam.incorrect, exam.exam_type) : null
  }
  return exam.net != null ? Number(exam.net) : null
}

export function formatBranchExamResult(exam) {
  const net = resolveBranchExamNet(exam)
  if (net != null) return `${net.toFixed(2)} net`
  return exam.score != null ? `%${exam.score} (eski kayıt)` : 'Sonuç girilmemiş'
}

// Öğrencinin TÜM deneme sınavlarındaki (mock_exams + mock_exam_subjects)
// sonuçlarını ana derse göre gruplar. Başarı, ham doğru/yanlış oranı değil,
// DOĞRUDAN NET üzerinden hesaplanır: yanlışların (-0.25) ve boşların netlere
// olan standart sınav etkisi zaten `net` alanında (veritabanında otomatik
// hesaplanan generated column) yansımış durumdadır.
//
// Her ders için:
//  - avgNet: o dersteki tüm denemelerin ortalama neti (asıl performans göstergesi)
//  - totalNet: o dersteki tüm denemelerin net toplamı
//  - netSuccessPct: ortalama net / o derste ortalama soru sayısı × 100
//    (grafikte derslerin karşılaştırılabilmesi için 0-100 ölçeğine getirilmiş,
//    yine tamamen net'e dayalı bir orandır — doğru/yanlış sayımı değildir)
export function buildSubjectPerformance(mockExams) {
  const map = {}

  ;(mockExams ?? []).forEach((exam) => {
    ;(exam.mock_exam_subjects ?? []).forEach((s) => {
      if (!map[s.subject]) {
        map[s.subject] = { subject: s.subject, netSum: 0, questionSum: 0, examCount: 0 }
      }
      const row = map[s.subject]
      const questionCount = (s.correct || 0) + (s.incorrect || 0) + (s.empty || 0)
      row.netSum += Number(s.net || 0)
      row.questionSum += questionCount
      row.examCount += 1
    })
  })

  return Object.values(map)
    .map((row) => {
      const avgNet = Math.round((row.netSum / row.examCount) * 100) / 100
      const avgQuestions = row.questionSum / row.examCount
      const netSuccessPct = avgQuestions > 0 ? Math.max(0, Math.round((avgNet / avgQuestions) * 100)) : 0
      return {
        topic: row.subject, // TopicBarChart/tablo bileşenleriyle uyumlu olması için "topic" anahtarı
        subject: row.subject,
        avgNet,
        totalNet: Math.round(row.netSum * 100) / 100,
        examCount: row.examCount,
        success: netSuccessPct, // grafikteki renklendirme ve eksen için net-bazlı yüzde
      }
    })
    .sort((a, b) => b.avgNet - a.avgNet)
}
