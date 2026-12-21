import { combineStudyEntries, splitBySource, totals, toKey } from './insights.js'
import { branchExamMinutes, mockExamMinutes, questionCount } from './examDuration.js'
import { offsetStudyDate, studyWindow } from './studentHomeStats.js'

export const STUDY_BADGE_LEVELS = [
  { id: 'easy', label: 'Kolay' },
  { id: 'medium', label: 'Orta' },
  { id: 'hard', label: 'Zor' },
]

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
}

function badgesFor(metric, milestones) {
  const { prefix, description } = STUDY_BADGE_METRICS[metric]
  return milestones.map(([target, title, difficulty]) => ({
    id: `${prefix}-${target}`, title, metric, target, difficulty,
    description: description(target.toLocaleString('tr-TR')),
  }))
}

// Mevcut altı rozetin kimliği ve eşiği korunur.
export const STUDY_BADGES = [
  ...badgesFor('longestStreak', [
    [3, 'İlk seri', 'easy'], [7, 'Haftalık seri', 'easy'],
    [14, 'İki hafta', 'medium'], [30, 'Ay boyunca', 'hard'],
    [60, 'İstikrar ustası', 'hard'], [100, 'Yüz günlük seri', 'hard'],
  ]),
  ...badgesFor('activeDays', [
    [1, 'İlk adım', 'easy'], [5, 'Beş çalışma günü', 'easy'],
    [10, 'Düzen oturuyor', 'medium'], [25, 'Sabırlı öğrenci', 'medium'],
    [50, 'Elli gün emek', 'hard'], [100, 'Yüz gün emek', 'hard'],
  ]),
  ...badgesFor('totalQuestions', [
    [25, 'İlk 25 soru', 'easy'], [100, 'İlk 100 soru', 'easy'],
    [250, 'Soru avcısı', 'medium'], [500, 'Yarım bin soru', 'medium'],
    [1000, 'Bin soru', 'medium'], [2500, '2.500 soru', 'hard'], [5000, 'Beş bin soru', 'hard'],
  ]),
  ...badgesFor('recordedMinutes', [
    [30, 'İlk yarım saat', 'easy'], [120, 'İki saat emek', 'easy'],
    [300, 'Beş saat emek', 'medium'], [1200, 'Yirmi saat', 'medium'],
    [3000, 'Elli saat', 'hard'], [6000, 'Yüz saat', 'hard'],
  ]),
  ...badgesFor('totalCorrect', [
    [50, 'Elli doğru', 'easy'], [200, 'İki yüz doğru', 'medium'],
    [500, 'Beş yüz doğru', 'medium'], [1500, 'Bin beş yüz doğru', 'hard'], [3000, 'Üç bin doğru', 'hard'],
  ]),
  ...badgesFor('mockExamCount', [
    [1, 'İlk genel deneme', 'easy'], [3, 'Deneme deneyimi', 'easy'],
    [5, 'Sınav provası', 'medium'], [10, 'On sınav provası', 'medium'], [20, 'Deneme maratonu', 'hard'],
  ]),
  ...badgesFor('branchExamCount', [
    [1, 'İlk branş denemesi', 'easy'], [3, 'Branşta başlangıç', 'easy'],
    [5, 'Branş pratiği', 'medium'], [10, 'On branş denemesi', 'medium'], [25, 'Branş maratonu', 'hard'],
  ]),
  ...badgesFor('focusedDays', [
    [3, 'Odaklanmaya başla', 'easy'], [7, 'Yedi odak günü', 'easy'],
    [15, 'Odak alışkanlığı', 'medium'], [30, 'Odak disiplini', 'medium'], [60, 'Odak ustası', 'hard'],
  ]),
  ...badgesFor('practiceDays', [
    [1, 'Pratik zamanı', 'easy'], [3, 'Üç gün pratik', 'easy'],
    [7, 'Pratik alışkanlığı', 'medium'], [15, 'Düzenli pratik', 'medium'], [30, 'Pratik ustası', 'hard'],
  ]),
]

export function buildStudyAchievements(data, today = toKey(new Date())) {
  const validDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today
  const dailyLogs = (data.dailyLogs ?? []).filter(row => validDate(row.study_date))
  const mockExams = (data.mockExams ?? []).filter(row => validDate(row.exam_date))
  const branchExams = (data.branchExams ?? []).filter(row => validDate(row.exam_date))
  const entries = combineStudyEntries(dailyLogs, mockExams, branchExams)
  const days = new Map()
  function dayFor(date) {
    if (!days.has(date)) days.set(date, { active: false, minutes: 0, answered: 0 })
    return days.get(date)
  }
  for (const row of entries) {
    const day = dayFor(row.study_date)
    const answered = (row.correct || 0) + (row.incorrect || 0)
    day.answered += answered
    if ((row.duration_minutes || 0) > 0 || answered > 0) day.active = true
  }
  // Süre rozetlerinde yalnızca açıkça kaydedilmiş süreler kullanılır.
  // Genel denemeyi derslere bölen yuvarlamalar rozet toplamını değiştirmemeli.
  for (const row of dailyLogs) dayFor(row.study_date).minutes += row.duration_minutes || 0
  for (const [exams, getMinutes] of [[mockExams, mockExamMinutes], [branchExams, branchExamMinutes]]) {
    for (const exam of exams) {
      const duration = getMinutes(exam)
      if (!duration.estimated) dayFor(exam.exam_date).minutes += duration.minutes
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
    mockExamCount: mockExams.filter(exam => exam.mock_exam_subjects?.some(subject => questionCount(subject) > 0)).length,
    branchExamCount: branchExams.filter(exam => questionCount(exam) > 0 || (
      exam.correct == null && exam.incorrect == null && exam.empty == null && exam.score != null
    )).length,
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
    .map(metric => STUDY_BADGES.find(badge => badge.metric === metric && stats[metric] < badge.target))
    .filter(Boolean)
    .sort((a, b) => stats[b.metric] / b.target - stats[a.metric] / a.target)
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
