import { buildSubjectPerformance } from './examHelpers.js'
import { accuracy, splitBySource, totals } from './insights.js'
import { offsetStudyDate, studyWindow } from './studentHomeStats.js'
import { subjectOf } from './subjectSplit.js'

function periodBounds(end, days) {
  return { start: offsetStudyDate(end, 1 - days), end }
}

function studyMetrics(records) {
  return {
    ...totals(records),
    accuracy: accuracy(records),
    estimated: splitBySource(records).hasEstimatedDuration,
    recordCount: records.length,
  }
}

function groupBySubject(records) {
  const groups = new Map()
  for (const record of records) {
    const name = String(record.subject || subjectOf(record.topic) || 'Genel').trim() || 'Genel'
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(record)
  }
  return groups
}

function examMetrics(exams, bounds, type) {
  const valid = exams.filter(exam => exam.exam_type === type && exam.exam_date >= bounds.start && exam.exam_date <= bounds.end)
    .map(exam => ({
      ...exam,
      mock_exam_subjects: (exam.mock_exam_subjects || []).filter(subject => subject.subject && subject.net != null && subject.net !== '' && Number.isFinite(Number(subject.net))),
    }))
  return new Map(buildSubjectPerformance(valid).map(row => [row.subject, row]))
}

/** Compare two adjacent, equal-length Turkish calendar-day windows. */
export function compareStudyPeriods({ entries, mockExams, today, days, examType }) {
  const currentDates = periodBounds(today, days)
  const previousDates = periodBounds(offsetStudyDate(today, -days), days)
  const currentRecords = studyWindow(entries, currentDates.end, days)
  const previousRecords = studyWindow(entries, previousDates.end, days)
  const currentGroups = groupBySubject(currentRecords)
  const previousGroups = groupBySubject(previousRecords)
  const currentExams = examMetrics(mockExams, currentDates, examType)
  const previousExams = examMetrics(mockExams, previousDates, examType)
  const names = new Set([...currentGroups.keys(), ...previousGroups.keys(), ...currentExams.keys(), ...previousExams.keys()])
  const metricsFor = (name, groups, exams) => ({
    ...studyMetrics(groups.get(name) || []),
    net: exams.get(name)?.avgNet ?? null,
    examCount: exams.get(name)?.examCount ?? 0,
  })
  return {
    currentDates,
    previousDates,
    current: studyMetrics(currentRecords),
    previous: studyMetrics(previousRecords),
    subjects: [...names].map(subject => ({
      subject,
      current: metricsFor(subject, currentGroups, currentExams),
      previous: metricsFor(subject, previousGroups, previousExams),
    })),
  }
}

/** Missing accuracy and net observations have no measurable change. */
export function studyMetricDelta(current, previous) {
  return current == null || previous == null ? null : Math.round((current - previous) * 100) / 100
}
