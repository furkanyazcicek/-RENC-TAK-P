import { calcNet } from './examHelpers.js'
import { branchExamMinutes } from './examDuration.js'
import { accuracy, totals } from './insights.js'
import { splitSubjectTopic } from './subjectSplit.js'
import { studyWindow } from './studentHomeStats.js'

// Match the existing topic-analysis success bands, with a minimum question sample.
export const TOPIC_STUDY_MIN_QUESTIONS = 10
export const TOPIC_STUDY_BANDS = { priority: 50, review: 75 }
const genericTopics = new Set(['genel', 'karma', 'branş denemesi', 'belirtilmemiş'])

export function topicIdentity(label) {
  const { subject, topic } = splitSubjectTopic(label)
  const name = topic.toLocaleLowerCase('tr-TR')
  if (subject.toLocaleLowerCase('tr-TR') === name || genericTopics.has(name)) return null
  return { key: `${subject.toLocaleLowerCase('tr-TR')} - ${name}`, subject, topic }
}

function branchTopicLabel(exam) {
  if (!exam.subject || !exam.topic) return ''
  const parsed = splitSubjectTopic(exam.topic)
  return parsed.subject === exam.subject && parsed.topic !== parsed.subject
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

/** Topic-specific evidence only: daily records and explicitly tagged branch exams. */
export function buildTopicStudyNeeds({ dailyLogs, branchExams, topicOptions, today, days }) {
  const groups = new Map()
  function addTopic(label, record) {
    const identity = topicIdentity(label)
    if (!identity) return
    if (!groups.has(identity.key)) groups.set(identity.key, { ...identity, records: [] })
    if (record) groups.get(identity.key).records.push(record)
  }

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
  return [...groups.values()].map(group => {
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
