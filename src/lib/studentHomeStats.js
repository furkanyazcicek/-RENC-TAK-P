import { mockExamRows, subjectBreakdown, totals } from './insights.js'
import { splitSubjectTopic, subjectOf } from './subjectSplit.js'

const calendarDay = /^\d{4}-\d{2}-\d{2}$/

export function offsetStudyDate(key, offset) {
  const date = new Date(`${key}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function studyWindow(entries, today, days) {
  const start = offsetStudyDate(today, 1 - days)
  return entries.filter(({ study_date }) => study_date >= start && study_date <= today)
}

export function studyDays(entries, today) {
  const week = studyWindow(entries, today, 7)
  return Array.from({ length: 7 }, (_, index) => {
    const date = offsetStudyDate(today, index - 6)
    const records = week.filter((entry) => entry.study_date === date)
    return { date, records, ...totals(records) }
  })
}

export function lessonActivity(entries, today, days) {
  const inRange = studyWindow(entries, today, days).map((entry) => ({
    ...entry,
    subject: entry.subject?.trim() || subjectOf(entry.topic),
  }))
  const topics = new Map()
  const ordered = [...inRange].sort((a, b) => b.study_date.localeCompare(a.study_date))
  for (const { subject, topic, source } of ordered) {
    if (source === 'exam' || !topic?.trim()) continue
    const name = splitSubjectTopic(topic).topic
    if (name === subject) continue
    if (!topics.has(subject)) topics.set(subject, new Set())
    topics.get(subject).add(name)
  }
  return subjectBreakdown(inRange)
    .filter((item) => item.correct + item.incorrect > 0)
    .map((item) => ({
      ...item,
      answered: item.correct + item.incorrect,
      topics: [...(topics.get(item.subject) ?? [])].slice(0, 3),
    }))
    .sort((a, b) => b.answered - a.answered)
}

export function recentExamSeries(exams) {
  const valid = exams.filter(({ exam_type, exam_date, mock_exam_subjects }) =>
    exam_type && calendarDay.test(exam_date) && mock_exam_subjects?.length &&
    mock_exam_subjects.every(({ net }) => net != null && net !== '' && Number.isFinite(Number(net)))
  )
  const chronological = [...valid].sort((a, b) =>
    a.exam_date.localeCompare(b.exam_date) || (a.created_at ?? '').localeCompare(b.created_at ?? '')
  )
  const series = new Map()
  for (const exam of mockExamRows(chronological)) {
    if (!series.has(exam.examType)) series.set(exam.examType, [])
    series.get(exam.examType).push(exam)
  }
  for (const [type, rows] of series) series.set(type, rows.slice(-6))
  const latestType = chronological.at(-1)?.exam_type ?? null
  return { series, latestType }
}

export function chartStep(value) {
  if (value <= 1) return 1
  const factor = 10 ** Math.floor(Math.log10(value))
  return ([1, 2, 5, 10].find((unit) => unit * factor >= value) ?? 10) * factor
}
