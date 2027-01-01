import assert from 'node:assert/strict'
import { compareStudyPeriods, studyMetricDelta } from '../src/lib/studyComparison.js'
import { combineStudyEntries, totals } from '../src/lib/insights.js'
import { offsetStudyDate } from '../src/lib/studentHomeStats.js'

const today = '2026-12-21'
const log = (offset, topic, minutes, correct, incorrect, empty = 0) => ({
  study_date: offsetStudyDate(today, offset), topic, duration_minutes: minutes, correct, incorrect, empty,
})
const logs = [
  log(0, 'Matematik - Fonksiyonlar', 30, 8, 2),
  log(-6, 'matematik-problemler', 25, 9, 1, 2),
  log(-7, 'Matematik - Fonksiyonlar', 40, 4, 6),
  log(-13, 'Matematik - Fonksiyonlar', 25, 6, 4),
  log(-14, 'Matematik - Fonksiyonlar', 999, 10, 0),
  log(-1, 'Fizik - Hareket', 20, 2, 8),
  log(-9, 'Fizik - Hareket', 40, 8, 2),
  log(-2, 'Kimya - Mol', 60, 8, 2),
  log(-3, 'Biyoloji - Hücre', 20, 0, 0, 5),
  log(-10, 'Tarih - İlk Çağ', 10, 5, 0),
  log(-29, 'Türkçe - Paragraf', 31, 4, 3),
  log(-30, 'Türkçe - Paragraf', 32, 5, 5),
  log(-59, 'Türkçe - Paragraf', 33, 8, 2),
  log(-60, 'Türkçe - Paragraf', 999, 9, 1),
  log(1, 'Matematik - Fonksiyonlar', 999, 5, 5),
]
const mock = (offset, type, net, subject = 'Matematik') => ({ exam_date: offsetStudyDate(today, offset), exam_type: type, duration_minutes: 30, mock_exam_subjects: [{ subject, correct: 5, incorrect: 5, empty: 0, net }] })
const mockExams = [mock(0, 'TYT', 7.5), mock(-1, 'TYT', 12.5), mock(-7, 'TYT', 3.75), mock(-6, 'AYT', 30), mock(-8, 'AYT', 10), mock(-3, 'TYT', null, 'Kimya'), mock(-2, 'TYT', -1.25, 'Fizik'), mock(-10, 'TYT', 0, 'Fizik')]
const compare = (days, entries = logs, type = 'TYT') => compareStudyPeriods({ entries, mockExams, today, days, examType: type })
const row = (comparison, name) => comparison.subjects.find(item => item.subject === name)
const day = compare(1)
assert.deepEqual(day.currentDates, { start: today, end: today })
assert.deepEqual(day.previousDates, { start: '2026-12-20', end: '2026-12-20' })
assert.equal(row(day, 'Matematik').current.minutes, 30)
assert.equal(row(day, 'Fizik').previous.minutes, 20)
assert.equal(row(day, 'Kimya'), undefined)

const week = compare(7)
assert.deepEqual(week.currentDates, {start:'2026-12-15',end:today})
assert.deepEqual(week.previousDates, {start:'2026-12-08',end:'2026-12-14'})
const math = row(week, 'Matematik')
assert.deepEqual([math.current.solved, math.previous.solved, math.current.minutes, math.previous.minutes], [22,20,55,65])
assert.equal(studyMetricDelta(math.current.accuracy, math.previous.accuracy), 35)
assert.equal(studyMetricDelta(row(week, 'Fizik').current.accuracy, row(week, 'Fizik').previous.accuracy), -60)
assert.equal(studyMetricDelta(row(week, 'Kimya').current.accuracy, row(week, 'Kimya').previous.accuracy), null)
assert.equal(row(week, 'Biyoloji').current.accuracy, null)
assert.equal(row(week, 'Tarih').current.solved, 0)
assert.deepEqual([math.current.net, math.previous.net, math.current.examCount, math.previous.examCount], [10,3.75,2,1])
assert.equal(row(week, 'Kimya').current.net, null)
assert.equal(studyMetricDelta(row(week,'Fizik').current.net,row(week,'Fizik').previous.net), -1.25)
assert.equal(row(compare(7, logs, 'AYT'), 'Matematik').current.net, 30)
const month = compare(30)
assert.deepEqual(month.previousDates, {start:'2026-10-23',end:'2026-11-21'})
assert.deepEqual([row(month,'Türkçe').current.minutes,row(month,'Türkçe').previous.minutes],[31,65])
const combined = combineStudyEntries(logs, mockExams, [])
const combinedWeek = compare(7, combined)
assert.equal(combinedWeek.current.solved, totals(combined.filter(item => item.study_date >= week.currentDates.start && item.study_date <= today)).solved)
const empty = compareStudyPeriods({entries:[], mockExams:[], today, days:7, examType:'TYT'})
assert.equal(empty.current.accuracy,null)
assert.equal(empty.subjects.length,0)
console.log('Günlük, haftalık ve aylık karşılaştırma: tarih sınırları, ders eşleştirme, sıfır/eksik ölçüm, sınav türü, net ve toplam doğrulamaları geçti.')
