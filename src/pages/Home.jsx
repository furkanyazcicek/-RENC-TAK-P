import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, BookOpenText, CalendarDays, NotebookPen, Target, UsersRound } from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { readAllRows } from '../lib/readAllRows'
import { useAuth } from '../context/AuthContext'
import { splitSubjectTopic } from '../lib/subjectSplit'
import { needsExamSetup, resolveExamCountdown } from '../lib/examProfile'
import { combineStudyEntries, formatMinutes, toKey } from '../lib/insights'
import ExamSetupCard, { isExamSetupSnoozed } from '../components/ExamSetupCard'
import StudentActivity from '../components/dashboard/StudentActivity'
import { AppShell, Button, EmptyState } from '../components/ui'
import '../styles/student-workspace.css'

const EMPTY = []
const DATE = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const TODAY = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'Europe/Istanbul' })
const SHORTCUTS = [
  { to: '/gunluk-takip', label: 'Çalışma Kaydet', Icon: CalendarDays },
  { to: '/gunluk-takip/denemeler', label: 'Denemelerim', Icon: Target },
  { to: '/defterim', label: 'Defterim', Icon: NotebookPen },
]

function dateLabel(date) {
  return date ? DATE.format(new Date(`${toKey(date)}T12:00:00Z`)) : ''
}

async function loadRecords(studentId, signal) {
  const columns = {
    daily_logs: '*',
    mock_exams: 'id, exam_type, exam_name, exam_date, created_at, duration_minutes, mock_exam_subjects(*)',
    exams: '*',
  }
  const order = { daily_logs: 'study_date', mock_exams: 'exam_date', exams: 'exam_date' }
  const sources = Object.keys(columns)
  const results = await Promise.allSettled(sources.map((source) => readAllRows(() => {
    let query = supabase.from(source).select(columns[source]).eq('student_id', studentId).abortSignal(signal)
    if (order[source]) query = query.order(order[source], { ascending: false })
    return query.order('id')
  })))
  const rows = {}
  const unavailable = new Set()
  sources.forEach((source, index) => {
    const result = results[index]
    if (result.status === 'fulfilled' && !result.value.error && Array.isArray(result.value.data)) {
      rows[source] = result.value.data
    } else {
      rows[source] = EMPTY
      unavailable.add(source)
    }
  })
  return { studentId, rows, unavailable }
}

export default function Home() {
  const { user, profile } = useAuth()
  const studentId = user?.id
  const [recordState, setRecordState] = useState(null)
  const [refresh, setRefresh] = useState(0)
  const [setupSnoozed, setSetupSnoozed] = useState(() => isExamSetupSnoozed())

  useEffect(() => {
    if (!studentId) return undefined
    const controller = new AbortController()
    loadRecords(studentId, controller.signal).then((snapshot) => {
      if (!controller.signal.aborted) setRecordState(snapshot)
    })
    return () => controller.abort()
  }, [studentId, refresh])

  const snapshot = recordState?.studentId === studentId ? recordState : null
  const dailyLogs = snapshot?.rows.daily_logs ?? EMPTY
  const exams = snapshot?.rows.mock_exams ?? EMPTY
  const branchExams = snapshot?.rows.exams ?? EMPTY
  const entries = useMemo(() => combineStudyEntries(dailyLogs, exams, branchExams), [dailyLogs, exams, branchExams])
  const countdown = resolveExamCountdown(profile)
  const today = new Date()
  const todayKey = toKey(today)
  const firstName = profile?.full_name?.trim().split(/\s+/)[0]
  const unavailable = snapshot?.unavailable
  const studyUnavailable = ['daily_logs', 'mock_exams', 'exams'].some((source) => unavailable?.has(source))
  const retry = () => setRefresh((count) => count + 1)

  return (
    <AppShell
      title="Çalışma alanı"
      loading={!snapshot}
      loadingLabel="Öğrenci panelin hazırlanıyor…"
      showPageIntro={false}
      className="student-workspace-main"
      headerAction={
        <Button as={Link} to="/analiz" variant="ghost" size="sm" icon={BarChart3} className="study-header-analysis">
          <span className="hidden sm:inline">Analize git</span><span className="sm:hidden">Analiz</span>
        </Button>
      }
    >
      <header className="study-intro">
        <div>
          <time dateTime={todayKey}>{TODAY.format(today)}</time>
          <h1>Merhaba{firstName ? `, ${firstName}` : ''}</h1>
        </div>
        {countdown && (
          <Link className="study-countdown" to="/profil">
            <CalendarDays aria-hidden="true" />
            <span>{countdown.label} {countdown.year} · <strong>{countdown.passed ? 'Hedefini güncelle' : `${countdown.daysLeft} gün kaldı`}</strong>{countdown.isEstimate && !countdown.passed && ' (tahmini)'}</span>
          </Link>
        )}
      </header>
      <Link to="/topluluk" className="liquid-community-entry">
        <span className="liquid-community-icon"><UsersRound size={24} aria-hidden="true"/></span>
        <span><strong>Topluluk</strong></span>
        <ArrowRight size={20} aria-hidden="true"/>
      </Link>
      {needsExamSetup(profile) && !setupSnoozed && (
        <ExamSetupCard onSaved={() => setSetupSnoozed(false)} onSnooze={() => setSetupSnoozed(true)} />
      )}
      <div className="study-main-grid" key={studentId}>
        <StudentActivity entries={entries} exams={exams} todayKey={todayKey} onRetry={retry}
          studyUnavailable={studyUnavailable} examsUnavailable={unavailable?.has('mock_exams')} />
      </div>

      <div className="study-below-grid">
        <section className="study-section">
          <h2>Hızlı işlemler</h2>
          <ul className="study-rows study-shortcuts">
            {SHORTCUTS.map(({ to, label, Icon }) => (
              <li key={to}><Link to={to}><Icon aria-hidden="true" /><span><strong>{label}</strong></span><ArrowRight aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </section>
        <section className="study-section">
          <div className="study-section-title"><h2>Son çalışmalar</h2><Link className="study-text-link" to="/gunluk-takip">Tüm kayıtlar <ArrowRight aria-hidden="true" /></Link></div>
          {unavailable?.has('daily_logs') ? (
            <div className="study-retry" role="status"><p>Çalışma kayıtları yüklenemedi.</p><button type="button" onClick={retry}>Yeniden dene</button></div>
          ) : dailyLogs.length ? (
            <ul className="study-rows">
              {dailyLogs.slice(0, 5).map((log) => {
                const { subject, topic } = splitSubjectTopic(log.topic)
                return (
                  <li key={log.id} className="study-log-row">
                    <BookOpenText aria-hidden="true" />
                    <span><strong>{subject === topic ? subject : topic}</strong><small>{[subject !== topic && subject, dateLabel(log.study_date)].filter(Boolean).join(' · ')}</small></span>
                    <span className="tabular-nums">{formatMinutes(log.duration_minutes)}</span>
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState icon={CalendarDays} title="Henüz çalışma kaydın yok" className="study-empty" compact />}
        </section>
      </div>
    </AppShell>
  )
}
