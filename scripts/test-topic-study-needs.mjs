import assert from 'node:assert/strict'
import { buildTopicStudyNeeds } from '../src/lib/topicStudyNeeds.js'

const today = '2026-12-21'
const log = (date, topic, correct, incorrect, empty, minutes = 20) => ({ study_date: date, topic, correct, incorrect, empty, duration_minutes: minutes })
const dailyLogs = [
  log('2026-12-21', 'Matematik - Fonksiyonlar', 3, 5, 2),
  log('2026-12-20', 'matematik-fonksiyonlar', 2, 5, 3),
  log('2026-12-15', 'Fizik - Hareket', 8, 1, 1),
  log('2026-12-19', 'Biyoloji - Hücre', 8, 1, 1),
  log('2026-12-19', 'Kimya - Mol', 1, 2, 0),
  log('2026-12-18', 'Fizik - Elektrik', 0, 0, 0),
  log('2026-12-16', 'Türkçe - Paragraf', 0, 0, 10),
  log('2026-12-14', 'Matematik - Fonksiyonlar', 100, 0, 0),
  log('2026-12-22', 'Matematik - Fonksiyonlar', 100, 0, 0),
  log('2026-12-20', 'Matematik', 0, 100, 0),
]
const branchExams = [
  { exam_date:'2026-12-17', exam_type:'LGS', subject:'Matematik', topic:'Fonksiyonlar', correct:3, incorrect:3, empty:4, duration_minutes:15 },
  { exam_date:'2026-12-17', exam_type:'TYT', subject:'Fizik', topic:'Hareket', correct:5, incorrect:2, empty:3 },
  { exam_date:'2026-12-17', exam_type:'TYT', subject:'Biyoloji', topic:'Biyoloji - Hücre', correct:9, incorrect:1, empty:0 },
  { exam_date:'2026-12-18', exam_type:'TYT', subject:'Fizik', topic:'Genel', correct:0, incorrect:100, empty:0 },
  { exam_date:'2026-12-18', exam_type:'TYT', subject:'Türkçe', topic:'Dil Bilgisi', net:10 },
]
const topicOptions = ['Matematik - Fonksiyonlar', 'Fizik - Elektrik', 'Türkçe - Dil Bilgisi', 'Kimya - Tepkimeler']
const rows = buildTopicStudyNeeds({ dailyLogs, branchExams, topicOptions, today, days:7 })
const topic = name => rows.find(row => row.topic === name)
const functions = topic('Fonksiyonlar')
assert.equal(functions.solved, 30)
assert.equal(functions.net,4.5) // daily net 2.5; LGS net 2
assert.equal(functions.netPct,15)
assert.equal(functions.status,'priority')
assert.deepEqual([functions.dailyCount,functions.branchCount,functions.trend.length],[2,1,3])
assert.equal(rows.filter(row => row.topic.toLocaleLowerCase('tr-TR') === 'fonksiyonlar').length,1)
assert.equal(topic('Hareket').status,'review')
assert.equal(topic('Hareket').estimated,true)
assert.equal(topic('Hücre').status,'strong')
assert.equal(topic('Hücre').solved,20)
assert.equal(topic('Mol').status,'unmeasured')
assert.equal(topic('Elektrik').netPct,null)
assert.equal(topic('Elektrik').minutes,20)
assert.equal(topic('Paragraf').netPct,0)
assert.equal(topic('Paragraf').status,'priority')
assert.equal(topic('Dil Bilgisi').status,'unmeasured')
assert.equal(topic('Tepkimeler').lastDate,null)
assert.equal(rows.some(row => row.topic === 'Genel' || row.topic === 'Matematik'),false)
assert.equal(buildTopicStudyNeeds({dailyLogs:[],branchExams:[],topicOptions:[],today,days:7}).length,0)
console.log('Konu eksikleri: kayıt dönemi, konu eşleştirme, net katsayıları, örneklem, ölçümsüz konu, tahmini süre ve öncelik testleri geçti.')
