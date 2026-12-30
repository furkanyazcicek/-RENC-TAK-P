import { combineStudyEntries, splitBySource, totals, toKey } from './insights.js'
import { branchExamMinutes, mockExamMinutes, questionCount } from './examDuration.js'
import { offsetStudyDate, studyWindow } from './studentHomeStats.js'

export const STUDY_BADGE_LEVELS = [
  { id: 'easy', label: 'Kolay' },
  { id: 'medium', label: 'Orta' },
  { id: 'hard', label: 'Zor' },
]

export const STUDY_HORIZONS = [
  { id: 'short', label: 'Kısa vadeli' },
  { id: 'long', label: 'Uzun vadeli' },
]

const dayGoal = n => n === '1' ? 'Bir günde' : `${n} farklı günde`

export const STUDY_BADGE_METRICS = {
  longestStreak: { prefix: 'streak', unit: 'gün', description: n => `${n} günlük çalışma serisi` },
  activeDays: { prefix: 'days', unit: 'gün', description: n => n === '1' ? 'İlk çalışma gününü kaydet' : `${n} farklı gün çalış` },
  totalQuestions: { prefix: 'questions', unit: 'soru', description: n => `${n} soru kaydı` },
  recordedMinutes: { prefix: 'minutes', unit: 'dk', description: n => `Toplam ${n} dakika süre kaydet` },
  totalCorrect: { prefix: 'correct', unit: 'doğru', description: n => `${n} doğru cevap kaydı` },
  mockExamCount: { prefix: 'mock', unit: 'deneme', description: n => `${n} genel deneme sonucu kaydet` },
  branchExamCount: { prefix: 'branch', unit: 'deneme', description: n => `${n} branş denemesi sonucu kaydet` },
  focusedDays: { prefix: 'focus', unit: 'gün', description: n => `${n} farklı gün en az 30 dk çalış` },
  practiceDays: { prefix: 'practice', unit: 'gün', description: n => n === '1' ? 'Bir günde en az 25 soru cevapla' : `${n} farklı gün en az 25 soru cevapla` },
  balancedDays: { prefix: 'balance', unit: 'gün', description: n => `${dayGoal(n)} en az 30 dakika çalış ve 20 soru cevapla.` },
  accurateDays: { prefix: 'accuracy', unit: 'gün', description: n => `${dayGoal(n)} en az 20 soru cevapla ve en az %80 doğruluğa ulaş.` },
  perfectDays: { prefix: 'perfect', unit: 'gün', description: n => `${dayGoal(n)} en az 10 soru cevapla ve hepsini doğru yap.` },
  mixedWeeks: { prefix: 'duo', unit: 'hafta', description: n => `${n === '1' ? 'Aynı haftada' : n + ' farklı haftada'} hem genel hem de branş denemesi tamamla.` },
  steadyWeeks: { prefix: 'rhythm', unit: 'hafta', description: n => n === '1' ? 'Bir haftada en az 4 gün çalış.' : `${n} farklı haftanın her birinde en az 4 gün çalış.` },
  steadyMonths: { prefix: 'month', unit: 'ay', description: n => n === '1' ? 'Bir takvim ayında en az 12 gün çalış.' : `${n} farklı ayın her birinde en az 12 gün çalış.` },
  improvedWeeks: { prefix: 'rise', unit: 'kez', description: n => `Ardışık iki haftada en az 50’şer soru cevaplayıp doğruluğunu en az 5 puan artır.${n === '1' ? '' : ` Bu hedefe ${n} kez ulaş.`}` },
}

function badgesFor(metric, shortTarget, milestones) {
  const { prefix, description } = STUDY_BADGE_METRICS[metric]
  return milestones.map(([target, title, difficulty]) => ({
    id: `${prefix}-${target}`, title, metric, target, difficulty,
    horizon: target <= shortTarget ? 'short' : 'long',
    description: description(target.toLocaleString('tr-TR')),
  }))
}

// İkinci parametre kısa vadeli hedeflerin üst sınırıdır. Kimlikler profil seçimlerinde saklanır.
export const STUDY_BADGES = [
  ...badgesFor('longestStreak', 7, [
    [3, 'İlk seri', 'easy'], [7, 'Haftalık seri', 'easy'],
    [14, 'İki hafta', 'medium'], [30, 'Ay boyunca', 'hard'],
    [60, 'İstikrar ustası', 'hard'], [100, 'Yüz günlük seri', 'hard'],
  ]),
  ...badgesFor('activeDays', 5, [
    [1, 'İlk adım', 'easy'], [5, 'Beş çalışma günü', 'easy'],
    [10, 'Düzen oturuyor', 'medium'], [25, 'Sabırlı öğrenci', 'medium'],
    [50, 'Elli gün emek', 'hard'], [100, 'Yüz gün emek', 'hard'],
  ]),
  ...badgesFor('totalQuestions', 250, [
    [25, 'İlk 25 soru', 'easy'], [100, 'İlk 100 soru', 'easy'],
    [250, 'Soru avcısı', 'medium'], [500, 'Yarım bin soru', 'medium'],
    [1000, 'Bin soru', 'medium'], [2500, '2.500 soru', 'hard'], [5000, 'Beş bin soru', 'hard'],
  ]),
  ...badgesFor('recordedMinutes', 300, [
    [30, 'İlk yarım saat', 'easy'], [120, 'İki saat emek', 'easy'],
    [300, 'Beş saat emek', 'medium'], [1200, 'Yirmi saat', 'medium'],
    [3000, 'Elli saat', 'hard'], [6000, 'Yüz saat', 'hard'],
  ]),
  ...badgesFor('totalCorrect', 200, [
    [50, 'Elli doğru', 'easy'], [200, 'İki yüz doğru', 'medium'],
    [500, 'Beş yüz doğru', 'medium'], [1500, 'Bin beş yüz doğru', 'hard'], [3000, 'Üç bin doğru', 'hard'],
  ]),
  ...badgesFor('mockExamCount', 3, [
    [1, 'İlk genel deneme', 'easy'], [3, 'Deneme deneyimi', 'easy'],
    [5, 'Sınav provası', 'medium'], [10, 'On sınav provası', 'medium'], [20, 'Deneme maratonu', 'hard'],
  ]),
  ...badgesFor('branchExamCount', 3, [
    [1, 'İlk branş denemesi', 'easy'], [3, 'Branşta başlangıç', 'easy'],
    [5, 'Branş pratiği', 'medium'], [10, 'On branş denemesi', 'medium'], [25, 'Branş maratonu', 'hard'],
  ]),
  ...badgesFor('focusedDays', 7, [
    [3, 'Odaklanmaya başla', 'easy'], [7, 'Yedi odak günü', 'easy'],
    [15, 'Odak alışkanlığı', 'medium'], [30, 'Odak disiplini', 'medium'], [60, 'Odak ustası', 'hard'],
  ]),
  ...badgesFor('practiceDays', 7, [
    [1, 'Pratik zamanı', 'easy'], [3, 'Üç gün pratik', 'easy'],
    [7, 'Pratik alışkanlığı', 'medium'], [15, 'Düzenli pratik', 'medium'], [30, 'Pratik ustası', 'hard'],
  ]),
  ...badgesFor('balancedDays', 7, [
    [1, 'Dengeli gün', 'easy'], [7, 'Dengeyi buldum', 'medium'],
    [30, 'İnce denge', 'hard'], [90, 'Sağlam köprü', 'hard'],
  ]),
  ...badgesFor('accurateDays', 5, [
    [1, 'İsabet', 'easy'], [5, 'Tam hedef', 'medium'],
    [20, 'Keskin odak', 'medium'], [60, 'Hassas ayar', 'hard'],
  ]),
  ...badgesFor('perfectDays', 1, [
    [1, 'Kusursuz tur', 'easy'], [5, 'İnci gibi', 'medium'], [15, 'Kristal ustası', 'hard'],
  ]),
  ...badgesFor('mixedWeeks', 1, [
    [1, 'Çifte prova', 'easy'], [4, 'İki sahne', 'medium'], [12, 'Altın bağ', 'hard'],
  ]),
  ...badgesFor('steadyWeeks', 1, [
    [1, 'Haftalık ritim', 'easy'], [4, 'Tempo tuttum', 'medium'],
    [12, 'Uyum', 'hard'], [26, 'Virtüöz', 'hard'],
  ]),
  ...badgesFor('steadyMonths', 0, [
    [1, 'Takvimde iz', 'medium'], [3, 'Çiçek açtı', 'medium'],
    [6, 'Yarım yıl', 'hard'], [12, 'Dört mevsim', 'hard'],
  ]),
  ...badgesFor('improvedWeeks', 1, [
    [1, 'İlk yükseliş', 'medium'], [3, 'İrtifa', 'medium'], [8, 'Yüksek uçuş', 'hard'],
  ]),
]

// Takvim haftası pazartesi başlar. Günlük kayıtlar ve denemeler aynı gün için bir kez sayılır.
function periodAchievements(days) {
  const weeks = new Map()
  const months = new Map()
  for (const [date, day] of days) {
    const weekday = new Date(date + 'T12:00:00Z').getUTCDay()
    const monday = offsetStudyDate(date, -((weekday + 6) % 7))
    const week = weeks.get(monday) ?? { active: 0, answered: 0, correct: 0, mock: false, branch: false }
    week.mock ||= !!day.mock
    week.branch ||= !!day.branch
    week.correct += day.correct
    week.answered += day.answered
    // Tahmini deneme süresi tek başına yeni alışkanlık hedeflerini ilerletmez.
    if (day.minutes > 0 || day.answered > 0) {
      week.active++
      const month = date.slice(0, 7)
      months.set(month, (months.get(month) ?? 0) + 1)
    }
    weeks.set(monday, week)
  }
  let improvedWeeks = 0
  let steadyWeeks = 0
  let mixedWeeks = 0
  for (const [monday, week] of weeks) {
    if (week.active >= 4) steadyWeeks++
    if (week.mock && week.branch) mixedWeeks++
    const previous = weeks.get(offsetStudyDate(monday, -7))
    if (!previous || previous.answered < 50 || week.answered < 50) continue
    // İki oranın farkını yuvarlamadan en az 5 yüzde puanı (1/20) ile karşılaştır.
    const gain = week.correct * previous.answered - previous.correct * week.answered
    if (20 * gain >= previous.answered * week.answered) improvedWeeks++
  }
  return { improvedWeeks, steadyWeeks, mixedWeeks, steadyMonths: [...months.values()].filter(count => count >= 12).length }
}

export function buildStudyAchievements(data, today = toKey(new Date())) {
  const validDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today &&
    Number.isFinite(Date.parse(date)) && offsetStudyDate(date, 0) === date
  const dailyLogs = (data.dailyLogs ?? []).filter(row => validDate(row.study_date))
  const mockExams = (data.mockExams ?? []).filter(row => validDate(row.exam_date))
  const branchExams = (data.branchExams ?? []).filter(row => validDate(row.exam_date))
  const entries = combineStudyEntries(dailyLogs, mockExams, branchExams)
  const days = new Map()
  function dayFor(date) {
    if (!days.has(date)) days.set(date, { active: false, minutes: 0, answered: 0, correct: 0 })
    return days.get(date)
  }
  for (const row of entries) {
    const day = dayFor(row.study_date)
    const answered = Number(row.correct || 0) + Number(row.incorrect || 0)
    day.correct += Number(row.correct || 0)
    day.answered += answered
    if ((row.duration_minutes || 0) > 0 || answered > 0) day.active = true
  }
  // Süre rozetlerinde yalnızca açıkça kaydedilmiş süreler kullanılır.
  // Genel denemeyi derslere bölen yuvarlamalar rozet toplamını değiştirmemeli.
  for (const row of dailyLogs) dayFor(row.study_date).minutes += Number(row.duration_minutes || 0)
  for (const [exams, getMinutes] of [[mockExams, mockExamMinutes], [branchExams, branchExamMinutes]]) {
    for (const exam of exams) {
      const duration = getMinutes(exam)
      if (!duration.estimated) dayFor(exam.exam_date).minutes += duration.minutes
    }
  }
  const completedMocks = mockExams.filter(exam => exam.mock_exam_subjects?.some(subject => questionCount(subject) > 0))
  const completedBranches = branchExams.filter(exam => questionCount(exam) > 0 || (
    exam.correct == null && exam.incorrect == null && exam.empty == null && exam.score != null
  ))
  for (const exam of completedMocks) {
    if (exam.mock_exam_subjects.some(row => row.correct > 0 || row.incorrect > 0)) dayFor(exam.exam_date).mock = true
  }
  for (const exam of completedBranches) {
    if (exam.correct > 0 || exam.incorrect > 0 || (exam.correct == null && exam.incorrect == null && exam.empty == null && exam.score != null)) {
      dayFor(exam.exam_date).branch = true
    }
  }
  const activeDates = [...days.keys()].filter(date => days.get(date).active || days.get(date).minutes > 0).sort()
  let longestStreak = 0
  let run = 0
  let previous = null
  for (const date of activeDates) {
    run = previous && date === offsetStudyDate(previous, 1) ? run + 1 : 1
    longestStreak = Math.max(longestStreak, run)
    previous = date
  }
  const summary = totals(entries)
  const dayStats = [...days.values()]
  return {
    currentStreak: previous && previous >= offsetStudyDate(today, -1) ? run : 0,
    longestStreak,
    totalQuestions: summary.solved,
    totalCorrect: summary.correct,
    activeDays: activeDates.length,
    recordedMinutes: dayStats.reduce((sum, day) => sum + day.minutes, 0),
    mockExamCount: completedMocks.length,
    branchExamCount: completedBranches.length,
    ...periodAchievements(days),
    balancedDays: dayStats.filter(day => day.minutes >= 30 && day.answered >= 20).length,
    accurateDays: dayStats.filter(day => day.answered >= 20 && day.correct * 5 >= day.answered * 4).length,
    perfectDays: dayStats.filter(day => day.answered >= 10 && day.correct === day.answered).length,
    focusedDays: dayStats.filter(day => day.minutes >= 30).length,
    practiceDays: dayStats.filter(day => day.answered >= 25).length,
  }
}

export function earnedStudyBadges(stats) {
  return STUDY_BADGES.filter(badge => stats[badge.metric] >= badge.target)
}

/** En yakın hedefler; aynı çalışma ölçümünden yalnız sıradaki rozet seçilir. */
export function nextStudyBadges(stats) {
  return Object.keys(STUDY_BADGE_METRICS)
    .map(metric => STUDY_BADGES.find(badge => badge.metric === metric && (stats[metric] ?? 0) < badge.target))
    .filter(Boolean)
    .sort((a, b) => (stats[b.metric] ?? 0) / b.target - (stats[a.metric] ?? 0) / a.target)
}

/** The profile comparison uses the same daily and exam totals as analysis. */
export function buildStudyPeriodTotals(data, today = toKey(new Date())) {
  const entries = combineStudyEntries(data.dailyLogs, data.mockExams, data.branchExams)
  return Object.fromEntries([7, 30].map(days => {
    const records = studyWindow(entries, today, days)
    const summary = totals(records)
    return [days, { minutes: summary.minutes, solved: summary.solved, estimated: splitBySource(records).hasEstimatedDuration }]
  }))
}
