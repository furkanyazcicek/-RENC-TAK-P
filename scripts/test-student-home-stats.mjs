import test from 'node:test'
import assert from 'node:assert/strict'
import { combineStudyEntries } from '../src/lib/insights.js'
import { lessonActivity, offsetStudyDate, recentExamSeries, studyDays } from '../src/lib/studentHomeStats.js'

const today = '2026-01-03'

test('haftalık grafik yıl sınırını, boş günleri ve deneme katkısını doğru gösterir', () => {
  const entries = combineStudyEntries(
    [{ study_date: today, topic: 'Türkçe - Paragraf', duration_minutes: 25, correct: 12, incorrect: 3, empty: 1 }],
    [],
    [{ exam_date: '2025-12-30', subject: 'Matematik', topic: 'Problemler', duration_minutes: 45, correct: 18, incorrect: 2, empty: 4 }],
  )
  const days = studyDays(entries, today)
  assert.equal(offsetStudyDate(today, -6), '2025-12-28')
  assert.equal(days.length, 7)
  assert.deepEqual(days.map((day) => day.minutes), [0, 0, 45, 0, 0, 0, 25])
  assert.equal(days[2].correct + days[2].incorrect, 20)
  assert.equal(days[2].solved, 24)
  assert.equal(days[0].records.length, 0)
})

test('ders görünümünde cevaplanmış soru paydası boşları dışarıda bırakır ve dönem değişir', () => {
  const entries = [
    { study_date: today, topic: 'matematik-Problemler', correct: 5, incorrect: 5, empty: 4 },
    { study_date: '2025-12-20', topic: 'Matematik - Fonksiyonlar', correct: 8, incorrect: 0 },
    { study_date: today, topic: 'Matematik - TYT', subject: 'Matematik', correct: 3, incorrect: 2, source: 'exam' },
    { study_date: today, topic: 'Fizik - Hareket', correct: 0, incorrect: 0, empty: 4 },
    { study_date: '2026-01-04', topic: 'Matematik - Türev', correct: 9, incorrect: 0 },
  ]
  assert.deepEqual(lessonActivity(entries, today, 7).map(({ subject, answered, accuracy, topics }) =>
    [subject, answered, accuracy, topics]), [['Matematik', 15, 53, ['Problemler']]])
  assert.deepEqual(lessonActivity(entries, today, 30).map(({ answered, accuracy, topics }) =>
    [answered, accuracy, topics]), [[23, 70, ['Problemler', 'Fonksiyonlar']]])
})

test('net geçmişi sınav türüne göre ayrılır, ölçülmüş sıfır ve negatif net korunur', () => {
  const row = (id, type, date, net) => ({
    id, exam_type: type, exam_date: date,
    mock_exam_subjects: [{ subject: 'Matematik', net }],
  })
  const exams = [
    row('latest-empty', 'AYT', today, null),
    row('negative', 'TYT', '2025-12-31', '-1.25'),
    row('zero', 'AYT', '2026-01-01', 0),
    row('previous', 'TYT', '2025-12-29', '10.5'),
  ]
  const { series, latestType } = recentExamSeries(exams)
  assert.equal(latestType, 'AYT')
  assert.deepEqual(series.get('TYT').map(({ totalNet }) => totalNet), [10.5, -1.25])
  assert.deepEqual(series.get('AYT').map(({ totalNet }) => totalNet), [0])
})
