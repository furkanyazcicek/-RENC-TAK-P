import { POINT_RANK_PERIODS, pointLevel } from './communityPoints'
export { POINT_LEVELS, POINT_RANK_PERIODS, pointLevel } from './communityPoints'
const DAY = 24 * 60 * 60 * 1000
const STARTED_AT = Date.now()

// Yerel tasarımda daha önce kazanılmış örnek soru ödülleri.
// Her satır kullanıcı, gün farkı ve o gün kazanılan toplam puanı gösterir.
const PAST_AWARDS = [
  ['b', 2, 45], ['b', 5, 55], ['b', 12, 90], ['b', 25, 70], ['b', 65, 300],
  ['c', 2, 60], ['c', 5, 45], ['c', 15, 25], ['c', 44, 75],
  ['e', 1, 70], ['e', 4, 75], ['e', 9, 70], ['e', 20, 90], ['e', 55, 500],
  ['f', 4, 35], ['f', 19, 60], ['f', 42, 100],
  ['g', 1, 30], ['g', 6, 50], ['g', 12, 120], ['g', 19, 150], ['g', 60, 200],
]

export function previewAwardTime(daysAgo = 0) {
  return STARTED_AT - daysAgo * DAY
}

// Kendi örnek profilindeki geçmiş ödülleri okunabilir çözüm kayıtlarına bağlar.
// Bu ödüller başlangıç bakiyesinde zaten hesaba katılmıştır.
const OWN_PAST_SOLUTIONS = [
  { id: 'geometri-gecmis', author: 'fizikkalem', authorKey: 'c', subject: 'Matematik', topic: 'Geometri', grade: '9. sınıf', daysAgo: 2, reward: 20, question: 'Dik kenarları 6 cm ve 8 cm olan üçgenin hipotenüsü kaç santimetredir?', answer: 'Pisagor bağıntısından h² = 6² + 8² = 100. Hipotenüs 10 cm olur.', votes: 3, best: true },
  { id: 'co2-gecmis', author: 'moldefteri', authorKey: 'e', subject: 'Kimya', topic: 'Mol Kavramı', grade: '10. sınıf', daysAgo: 5, reward: 10, question: '0,5 mol CO₂ kaç gramdır? (C = 12, O = 16)', answer: 'CO₂ mol kütlesi 12 + 2 × 16 = 44 g/mol. 0,5 × 44 = 22 gram.', votes: 2 },
  { id: 'paragraf-gecmis', author: 'paragrafnotu', authorKey: 'f', subject: 'Türkçe', topic: 'Paragraf', grade: '10. sınıf', daysAgo: 5, reward: 15, question: 'Bir metinde neden ve sonuç cümlelerini nasıl ayırt edebilirim?', answer: 'Önce gerçekleşen durumu bul, ardından bu durumun hangi sebeple gerçekleştiğini sor. Örneğin yağmur yağdığı için ıslandım cümlesinde yağmur neden, ıslanmak sonuçtur.', votes: 2 },
  { id: 'kuvvet-gecmis', author: 'sayisaliz', authorKey: 'b', subject: 'Fizik', topic: 'Kuvvet', grade: '9. sınıf', daysAgo: 19, reward: 20, question: '2 kg kütleli bir cisme etki eden net kuvvet 10 N ise ivmesi nedir?', answer: 'Newton’un ikinci yasası F = m·a. İvme a = 10/2 = 5 m/s² olur.', votes: 1 },
  { id: 'hucre-gecmis', author: 'hucreatlas', authorKey: 'g', subject: 'Biyoloji', topic: 'Hücre', grade: '9. sınıf', daysAgo: 19, reward: 20, question: 'Mitokondri ile ribozomun temel görevleri nelerdir?', answer: 'Mitokondri oksijenli solunumla ATP üretimine katkı sağlar. Ribozomlar protein sentezler.', votes: 4 },
]

export const PREVIEW_OWN_PAST_POSTS = OWN_PAST_SOLUTIONS.map(({ id, author, authorKey, subject, topic, grade, daysAgo, reward, question, answer, votes, best }) => ({
  id, author, authorKey, subject, topic, grade, reward, question, time: `${daysAgo} gün önce`,
  status: 'published', likes: 0, rewardSettledInBalance: true, rewardedAt: previewAwardTime(daysAgo), rewardedSolutionId: `${id}-solution`,
  solutions: [{ id: `${id}-solution`, author: 'Deniz', authorKey: 'me', own: true, text: answer, votes, best: Boolean(best), status: 'published' }],
}))

export function previewPointStats(posts, now = Date.now()) {
  const totals = {}
  function record(memberId, points, awardedAt) {
    if (!memberId || !Number.isFinite(points) || points <= 0 || !Number.isFinite(awardedAt) || awardedAt > now) return
    const member = totals[memberId] ||= { total: 0, weekly: 0, monthly: 0 }
    member.total += points
    for (const period of POINT_RANK_PERIODS) {
      if (awardedAt > now - period.days * DAY) member[period.id] += points
    }
  }
  for (const [memberId, daysAgo, points] of PAST_AWARDS) record(memberId, points, previewAwardTime(daysAgo))
  for (const post of posts) {
    const solution = post.solutions.find(item => item.id === post.rewardedSolutionId)
    // Kendi anonim katkını görebilirsin; başkasının anonim katkısı profiline bağlanmaz.
    if (solution && (!solution.anonymous || solution.own)) record(solution.authorKey, post.reward, post.rewardedAt)
  }
  return totals
}

export function rankPointMembers(members, totals, period) {
  const ordered = members.map(person => ({ ...person, points: totals[person.id]?.[period] || 0 }))
    .filter(person => person.points > 0)
    .sort((a, b) => b.points - a.points || a.username.localeCompare(b.username, 'tr'))
  let rank = 0
  return ordered.map((person, index) => {
    if (index === 0 || ordered[index - 1].points !== person.points) rank = index + 1
    return { ...person, rank, level: pointLevel(totals[person.id]?.total || 0) }
  })
}
