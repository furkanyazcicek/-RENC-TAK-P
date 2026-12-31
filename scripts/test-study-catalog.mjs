import assert from 'node:assert/strict'
import { studyCatalog, studyProgram } from '../src/lib/curriculum/studyCatalog.js'
import { buildTopicOptions, buildTopicStats, resolveCurriculumExamTypes, resolveTopicLabel } from '../src/lib/topicHelpers.js'
import { buildTopicStudyNeeds, topicIdentity } from '../src/lib/topicStudyNeeds.js'

const today = '2027-01-01'
const mock = { exam_type: 'TYT', exam_date: '2026-12-01' }
assert.equal(studyProgram({ grade: 8 }, [mock]), 'LGS')
assert.equal(studyProgram({ grade: 12 }), 'YKS')
assert.equal(studyProgram({ grade: 13, target_exam: 'KPSS' }), 'KPSS')
assert.equal(studyProgram({ target_exam: 'LGS' }), 'LGS')
assert.equal(studyProgram(null, [mock], [{ exam_type: 'LGS', exam_date: today }]), 'LGS')
assert.equal(studyProgram(null), 'YKS')
const allKeys = new Set()
for (const [program, count] of Object.entries({
  5: 74, 6: 77, 7: 81, 9: 151, 10: 157, 11: 143, LGS: 79, YKS: 505, KPSS: 53,
})) {
  const profile = Number(program)
    ? { grade: Number(program), target_exam: Number(program) < 8 ? 'LGS' : 'YKS' }
    : { target_exam: program }
  const types = resolveCurriculumExamTypes([mock], profile)
  const catalog = studyCatalog(program)
  const options = buildTopicOptions([], [], [], types)
  assert.equal(options.length, count)
  assert.equal(catalog.entries.length, count)
  const dailyLogs = []
  const branchExams = []
  for (const entry of catalog.entries) {
    assert(!allKeys.has(entry.key), entry.key)
    allKeys.add(entry.key)
    assert(entry.topic.length <= 140, entry.topic)
    assert.equal(topicIdentity(entry.label, catalog)?.key, entry.key, entry.label)
    assert(options.includes(entry.label), entry.label)
    const topic = resolveTopicLabel(entry.label, options)
    assert.equal(topic, entry.label)
    dailyLogs.push({ study_date: today, topic, correct: 6 })
    branchExams.push({ exam_date: today, subject: entry.subject, topic: entry.topic, correct: 4 })
  }
  const rows = buildTopicStudyNeeds({ dailyLogs, branchExams, catalog, today, days: 7 })
  assert.equal(rows.length, count)
  assert(rows.every(row => !row.custom && row.solved === 10 && row.dailyCount === 1 && row.branchCount === 1))
}

const catalog = studyCatalog('YKS')
const lgs = studyCatalog('LGS')
assert.equal(lgs.match('Geometri - Üçgenler'), lgs.match('Matematik - Üçgenler'))
assert(lgs.match('Türkçe - Cümle Türleri') && lgs.match('Türkçe - Görsel Okuma'))
assert(lgs.match('Fen Bilimleri - Biyoteknoloji'))
assert(!lgs.match('Matematik - Türev'))
assert.equal(catalog.match('Fizik - acisal momentum').topic, 'Açısal Momentum')
assert.equal(catalog.match('matematik-obeb okek').topic, 'EBOB ve EKOK')
assert.equal(catalog.match('Matematik - İntegral').key, 'meb:2027:YKS:mat.12.6')
assert(!catalog.match('Geometri - Katı Cisimler'))
assert(!catalog.match('Fizik - İntegral'))
assert(!catalog.match('Matematik - Denklem'))
assert(!catalog.match('Matematik - Değişimin Matematiği (1)'))
assert.equal(resolveTopicLabel('Fizik - Akışkanlar', buildTopicOptions([], [], [], ['9'])), 'Fizik - Akışkanlar · 9. sınıf')
assert.notEqual(studyCatalog('9').match('Kimya - Etkileşim · 9. sınıf').key,
  studyCatalog('10').match('Kimya - Etkileşim · 10. sınıf').key)
assert(!studyCatalog('10').match('Kimya - Etkileşim · 9. sınıf'))

const dailyLogs = ['Matematik - Fonksiyonlar', 'matematik-fonksiyon kavramı', 'Matematik - İntegral',
  'Fizik - Kendi notum', 'Matematik', 'Fizik - Karma'].map(topic => ({ topic, study_date: today, correct: 10 }))
const branchExams = [
  ['Fizik', 'Fizik', 'TYT'], ['Fizik', 'Fizik Bilimine Giriş', 'TYT'],
  ['Matematik', 'Fonksiyonlar', 'AYT'], ['Matematik', 'Fonksiyonlar', 'TYT'],
  ['Matematik', 'Olasılık', 'LGS'], ['Matematik', 'Olasılık', 'TYT'],
].map(([subject, topic, exam_type]) => ({ subject, topic, exam_type, exam_date: today, correct: 12 }))
const rows = buildTopicStudyNeeds({ catalog, today, days: 7, dailyLogs, branchExams })
const find = name => rows.find(row => row.topic === name)
assert.equal(buildTopicStats(dailyLogs, catalog).find(row => row.topic === 'Fonksiyonlar').correct, 20)
assert.equal(find('Fonksiyonlar').solved, 20)
assert.equal(find('Fonksiyonlar · TYT').solved, 12)
assert.equal(find('Fonksiyonlar · AYT').solved, 12)
assert.equal(find('Olasılık').solved, 12)
assert.equal(find('Basit Olayların Olma Olasılığı · LGS').solved, 12)
assert.equal(find('Fizik Bilimine Giriş').solved, 12)
assert.equal(find('Kendi notum').custom, true)
assert.equal(find('İntegral').solved, 10)
assert.equal(find('Belirsiz İntegral').netPct, null)
assert.equal(find('Belirli İntegral ve Uygulamaları').status, 'unmeasured')
assert.equal(rows.reduce((sum, row) => sum + row.solved, 0), 100)
const options = buildTopicOptions(dailyLogs, [{ id: 1, exam_type: 'AYT', name: 'Fizik' }],
  [{ subject_id: 1, name: 'Özel çalışma' }, { subject_id: 1, name: 'acisal momentum' }], ['TYT', 'AYT'])
assert(options.includes('Fizik - Özel çalışma') && options.includes('Fizik - Kendi notum'))
assert(options.includes('Fizik - Açısal Momentum') && !options.includes('Fizik - Acisal momentum'))
console.log(allKeys.size, 'başlık, program seçimi, günlük ve branş eşleşmeleri, eski adlar ve sonuç ayrımı doğrulandı.')
