import { calcNet } from './examHelpers.js'
import { branchExamMinutes } from './examDuration.js'
import { accuracy, totals } from './insights.js'
import { examProgram, studyCatalog, studySubject } from './curriculum/studyCatalog.js'
import { foldTr, splitSubjectTopic } from './subjectSplit.js'
import { studyWindow } from './studentHomeStats.js'

// Match the existing topic-analysis success bands, with a minimum question sample.
export const TOPIC_STUDY_MIN_QUESTIONS = 10
export const TOPIC_STUDY_BANDS = { priority: 50, review: 75 }
const genericTopics = new Set(['genel', 'karma', 'brans denemesi', 'genel deneme', 'belirtilmemis', 'tum konular'])

export function topicIdentity(label, catalog) {
  const { subject: raw, topic } = splitSubjectTopic(label)
  const subject = studySubject(raw)
  if (foldTr(subject) === foldTr(studySubject(topic)) || genericTopics.has(foldTr(topic))) return null
  const match = catalog?.match(label)
  if (match) return match
  // Kişisel başlıkların yakın yazımlarından müfredat eşleşmesi çıkarmıyoruz.
  const key = (subject + ' - ' + topic).toLocaleLowerCase('tr-TR')
  return { key, subject, topic, custom: true }
}

function branchTopicLabel(exam) {
  if (!exam.subject?.trim() || !exam.topic?.trim()) return ''
  // "Fizik Bilimi" kendi başına bir konudur. Yalnız açık ders önekini ayır.
  if (!/[-–—]/.test(exam.topic)) return exam.subject + ' - ' + exam.topic
  const parsed = splitSubjectTopic(exam.topic)
  return foldTr(studySubject(parsed.subject)) === foldTr(studySubject(exam.subject)) && parsed.topic !== parsed.subject
    ? exam.topic
    : `${exam.subject} - ${exam.topic}`
}

function topicMeasurement(records) {
  const result = totals(records)
  const net = Math.round(records.reduce((sum, row) => sum + calcNet(row.correct, row.incorrect, row.examType), 0) * 100) / 100
  return {
    ...result,
    net: result.solved ? net : null,
    netPct: result.solved ? Math.max(0, Math.round(100 * net / result.solved)) : null,
    accuracy: accuracy(records),
    estimated: records.some(row => row.estimatedDuration && row.duration_minutes > 0),
  }
}

function studyStatus({ solved, netPct }) {
  if (solved < TOPIC_STUDY_MIN_QUESTIONS) return 'unmeasured'
  if (netPct < TOPIC_STUDY_BANDS.priority) return 'priority'
  if (netPct < TOPIC_STUDY_BANDS.review) return 'review'
  return 'strong'
}

// Aynı konuda hem TYT hem AYT varsa sınavsız günlük çalışmayı ikisinden
// birine atama. Her ölçüm yalnızca kendi serisinde görünür.
function separateExamTypes(group) {
  if (group.records.length < 2) return group
  const types = new Set(group.records.map(row => row.examType).filter(Boolean))
  if (!types.has('TYT') || !types.has('AYT')) return group
  const result = []
  const daily = group.records.filter(row => !row.examType)
  if (daily.length) result.push({ ...group, records: daily })
  for (const type of types) {
    result.push({
      ...group, key: group.key + ':' + type, topic: group.topic + ' · ' + type,
      records: group.records.filter(row => row.examType === type),
    })
  }
  return result
}

/** Topic-specific evidence only: daily records and explicitly tagged branch exams. */
export function buildTopicStudyNeeds({ dailyLogs = [], branchExams = [], topicOptions = [], catalog, today, days }) {
  const groups = new Map()
  function addTopic(label, record) {
    const program = examProgram(record?.examType)
    const otherProgram = catalog && program && program !== catalog.program
    const identity = topicIdentity(label, otherProgram ? studyCatalog(program) : catalog)
    if (!identity) return
    const key = otherProgram ? program + ':' + identity.key : identity.key
    if (!groups.has(key)) {
      const topic = otherProgram ? identity.topic + ' · ' + program : identity.topic
      groups.set(key, { ...identity, key, topic, records: [] })
    }
    if (record) groups.get(key).records.push(record)
  }

  for (const entry of catalog?.entries ?? []) groups.set(entry.key, { ...entry, records: [] })
  for (const label of topicOptions) addTopic(label)
  for (const log of studyWindow(dailyLogs, today, days)) addTopic(log.topic, { ...log, source: 'daily' })
  const taggedBranches = branchExams.map(exam => ({ ...exam, study_date: exam.exam_date }))
  for (const exam of studyWindow(taggedBranches, today, days)) {
    const duration = branchExamMinutes(exam)
    addTopic(branchTopicLabel(exam), {
      ...exam, source: 'branch', examType: exam.exam_type, duration_minutes: duration.minutes, estimatedDuration: duration.estimated,
    })
  }
  const statusOrder = { priority: 0, review: 1, strong: 2, unmeasured: 3 }
  return [...groups.values()].flatMap(separateExamTypes).map(group => {
    const summary = topicMeasurement(group.records)
    const dates = [...new Set(group.records.map(row => row.study_date))].sort()
    const trend = dates.map(date => ({ date, ...topicMeasurement(group.records.filter(row => row.study_date === date)) })).filter(row => row.solved > 0)
    return {
      ...group, ...summary, status: studyStatus(summary), lastDate: dates.at(-1) ?? null, trend,
      dailyCount: group.records.filter(row => row.source === 'daily').length,
      branchCount: group.records.filter(row => row.source === 'branch').length,
    }
  }).sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || (a.netPct ?? 101) - (b.netPct ?? 101) || b.solved - a.solved || a.topic.localeCompare(b.topic, 'tr'))
}
