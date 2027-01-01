import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, History, Minus, Pencil, Plus } from '../../components/ui/ArtIcon.js'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { branchSubjects as curriculumBranchSubjects, calcNet, buildSubjectPerformance, COMMON_SUBJECTS, resolveBranchExamNet } from '../../lib/examHelpers'
import { accuracy, combineStudyEntries, examTotalNet, splitBySource, totals, subjectBreakdown, toKey } from '../../lib/insights'
import { offsetStudyDate, recentExamSeries, studyWindow } from '../../lib/studentHomeStats'
import { studyCatalog, studyProgram } from '../../lib/curriculum/studyCatalog'
import { normalizeIdentityLabel } from '../../lib/learning/curriculumIdentity'
import { splitSubjectTopic, subjectOf } from '../../lib/subjectSplit'
import { branchExamMinutes, mockExamMinutes } from '../../lib/examDuration'
import { compareStudyPeriods, studyMetricDelta } from '../../lib/studyComparison'
import { buildTopicStudyNeeds, TOPIC_STUDY_BANDS, TOPIC_STUDY_MIN_QUESTIONS } from '../../lib/topicStudyNeeds'
import AddExamForm from '../../components/AddExamForm'
import { Modal } from '../../components/ui'
import AnalysisIcon from '../../components/study/AnalysisIcon'
import CommunitySubjectRail from './CommunitySubjectRail'
import '../../styles/analysis.css'
import StudyStopwatchCard from '../../components/study/StudyStopwatchCard'

const dateLabel = date => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
const number = value => value == null ? '—' : Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 2 })
export function displayStudyMinutes(value) {
  const minutes = Math.round(value || 0)
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} sa${minutes % 60 ? ` ${minutes % 60} dk` : ''}` : `${minutes} dk`
}

export function createPreviewStudyData() {
  const today = toKey(new Date())
  const entry = (id, offset, topic, duration_minutes, correct, incorrect, empty) => ({ id, study_date: offsetStudyDate(today, offset), topic, duration_minutes, correct, incorrect, empty, notes: null })
  const dailyLogs = [
    entry('d1',0,'Matematik - Fonksiyonlar',55,14,4,2), entry('d2',0,'Fizik - Hareket',35,10,2,2), entry('d3',0,'Türkçe - Paragraf',45,12,2,0),
    entry('d4',-1,'Kimya - Mol Kavramı',65,17,5,3), entry('d5',-1,'Matematik - Fonksiyonlar',45,13,5,2),
    entry('d6',-2,'Biyoloji - Hücre',40,15,2,1), entry('d7',-2,'Türkçe - Paragraf',30,12,3,0),
    entry('d8',-3,'Fizik - Hareket',45,13,6,1), entry('d9',-4,'Matematik - Problemler',90,27,6,2),
    entry('d10',-5,'Kimya - Mol Kavramı',45,14,5,1), entry('d11',-6,'Türkçe - Paragraf',40,17,3,0),
    entry('d12',-10,'Matematik - Denklemler',60,20,5,0), entry('d13',-17,'Fizik - Elektrik',40,10,5,2), entry('d14',-23,'Biyoloji - Kalıtım',45,14,4,1),
    entry('t1',-11,'Matematik - Geometri',45,6,8,6), entry('t2',-24,'Matematik - Geometri',50,5,10,5),
    entry('t3',-19,'Kimya - Kimyasal Tepkimeler',55,9,9,6), entry('t4',-27,'Fizik - Kuvvet',15,1,1,1),
    entry('d15',-32,'Matematik - Problemler',45,15,10,5), entry('d16',-33,'Türkçe - Paragraf',70,38,4,3),
    entry('d17',-37,'Fizik - Hareket',60,17,6,2), entry('d18',-39,'Kimya - Mol Kavramı',80,35,4,1),
    entry('d19',-43,'Matematik - Fonksiyonlar',60,18,9,3), entry('d20',-45,'Biyoloji - Hücre',45,12,6,2),
    entry('d21',-49,'Türkçe - Paragraf',60,37,5,3), entry('d22',-53,'Kimya - Mol Kavramı',75,30,5,0),
    entry('d23',-55,'Fizik - Elektrik',55,16,5,4), entry('d24',-58,'Matematik - Denklemler',45,14,9,2),
  ]
  const exam = (id, offset, exam_type, exam_name, subjects) => ({
    id, exam_date: offsetStudyDate(today, offset), exam_type, exam_name,
    duration_minutes: exam_type === 'TYT' ? 165 : 180,
    mock_exam_subjects: subjects.map(([subject, correct, incorrect, empty]) => ({ subject, correct, incorrect, empty, net: calcNet(correct, incorrect, exam_type) })),
  })
  const mockExams = [
    exam('e1',-29,'TYT','TYT 1',[['Türkçe',23,10,7],['Matematik',18,13,9],['Sosyal Bilimler',10,6,4],['Fen Bilimleri',7,7,6]]),
    exam('e2',-22,'TYT','TYT 2',[['Türkçe',26,8,6],['Matematik',19,12,9],['Sosyal Bilimler',11,5,4],['Fen Bilimleri',9,5,6]]),
    exam('e3',-15,'TYT','TYT 3',[['Türkçe',28,7,5],['Matematik',21,10,9],['Sosyal Bilimler',12,4,4],['Fen Bilimleri',10,5,5]]),
    exam('e4',-8,'TYT','TYT 4',[['Türkçe',29,6,5],['Matematik',23,8,9],['Sosyal Bilimler',12,4,4],['Fen Bilimleri',11,5,4]]),
    exam('e5',-3,'TYT','TYT 5',[['Türkçe',31,5,4],['Matematik',25,7,8],['Sosyal Bilimler',13,3,4],['Fen Bilimleri',12,4,4]]),
    exam('a1',-20,'AYT','AYT 1',[['Matematik',19,8,13],['Fizik',7,4,3],['Kimya',8,3,2],['Biyoloji',7,4,2]]),
    exam('a2',-9,'AYT','AYT 2',[['Matematik',23,6,11],['Fizik',9,3,2],['Kimya',9,2,2],['Biyoloji',8,3,2]]),
    exam('old-tyt1',-33,'TYT','TYT Hazırlık 3',[['Türkçe',34,4,2],['Matematik',13,16,11],['Sosyal Bilimler',11,6,3],['Fen Bilimleri',8,7,5]]),
    exam('old-tyt2',-43,'TYT','TYT Hazırlık 2',[['Türkçe',33,5,2],['Matematik',15,15,10],['Sosyal Bilimler',10,7,3],['Fen Bilimleri',6,8,6]]),
    exam('old-tyt3',-54,'TYT','TYT Hazırlık 1',[['Türkçe',32,6,2],['Matematik',14,14,12],['Sosyal Bilimler',10,6,4],['Fen Bilimleri',7,8,5]]),
    exam('old-ayt1',-36,'AYT','AYT Hazırlık 2',[['Matematik',15,12,13],['Fizik',8,4,2],['Kimya',11,1,1],['Biyoloji',5,6,2]]),
    exam('old-ayt2',-50,'AYT','AYT Hazırlık 1',[['Matematik',14,13,13],['Fizik',10,3,1],['Kimya',10,2,1],['Biyoloji',5,5,3]]),
  ]
  const branch = (id, offset, subject, topic, correct, incorrect, empty) => ({ id, exam_date: offsetStudyDate(today,offset), exam_type:'TYT', subject, topic, correct, incorrect, empty, duration_minutes:45, net:calcNet(correct,incorrect) })
  const branchExams = [branch('b1',-18,'Matematik','Problemler',20,10,10),branch('b2',-12,'Matematik','Fonksiyonlar',22,8,10),branch('b3',-6,'Matematik','Denklemler',26,6,8),branch('b4',-1,'Matematik','Fonksiyonlar',28,5,7),branch('b5',-14,'Fizik','Hareket',8,4,2),branch('b6',-7,'Fizik','Hareket',10,3,1),branch('old-b1',-34,'Matematik','Problemler',16,14,10),branch('old-b2',-46,'Fizik','Hareket',11,2,1)]
  return { dailyLogs, mockExams, branchExams }
}

function PageHeading({ title }) {
  return <header className="cd-page-title"><div><h1>{title}</h1></div></header>
}

function Segmented({ choices, value, onChange, label }) {
  return <div className="cd-segment cd-chart-segment" role="group" aria-label={label}>{choices.map(([id, text]) => <button type="button" key={id} aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>)}</div>
}

function DailyRecord({ row, showDate, onEdit }) {
  const { subject, topic } = splitSubjectTopic(row.topic)
  const n = row.correct + row.incorrect + row.empty
  return <article className="cd-log-row"><div className="cd-log-top"><div><strong>{subject}</strong><small>{topic}{showDate ? ` · ${dateLabel(row.study_date)}` : ''}</small></div><span className="cd-log-time"><Clock3 size={14} />{displayStudyMinutes(row.duration_minutes)}</span></div><dl className="cd-log-results"><div className="cd-result-correct"><dt>Doğru</dt><dd>{row.correct}</dd></div><div className="cd-result-incorrect"><dt>Yanlış</dt><dd>{row.incorrect}</dd></div><div><dt>Boş</dt><dd>{row.empty}</dd></div><div className="cd-log-net"><dt>Net</dt><dd>{n ? number(calcNet(row.correct,row.incorrect)) : '—'}</dd></div></dl>{onEdit&&<button className="cd-text-button cd-edit-record" type="button" onClick={()=>onEdit(row)}><Pencil size={16} />Kaydı düzenle</button>}</article>
}

function WorkShortcuts({ items, section, onToggle }) {
  return <nav className="cd-work-list" aria-label="Çalışma kısayolları">
    {items.map(({ label, icon, to, description, count }) => {
      const Action = to ? Link : 'button'
      const props = to ? { to } : {
        type: 'button',
        'aria-expanded': section === label,
        onClick: () => onToggle(section === label ? '' : label),
      }
      return <Action key={label} className="cd-work-shortcut" title={description} {...props}>
        <span className="cd-subject-illustration">
          <img src={`/images/interface/study-${icon}.webp`} alt="" width="52" height="52" />
        </span>
        <span>{label}</span>
        {count && <small>{count}</small>}
      </Action>
    })}
  </nav>
}

export function WorkView({ onOpen, notebookItems = [], logs, timer, openManual, openTimed, onDiscard, stopwatchContent, workLinks, onEdit }) {
  const today = toKey(new Date())
  const [selectedDate, setSelectedDate] = useState(today)
  const [history, setHistory] = useState(false)
  const [section, setSection] = useState('')
  const todaySummary = totals(logs.filter(log => log.study_date === today))
  const shown = logs.filter(row => history || row.study_date === selectedDate).sort((a,b) => b.study_date.localeCompare(a.study_date))
  const summary = totals(shown)
  return <>
    <PageHeading title="Çalışmalarım" />
    <WorkShortcuts items={workLinks ?? [
      { label: 'Defterim', icon: 'notebook', description: 'Kişisel kaynaklarım', count: `${notebookItems.length} çözüm` },
    ]} section={section} onToggle={setSection} />
    {section === 'Defterim' && <div className="cd-section"><h2>Kaynak çözümler</h2>{notebookItems.length ? notebookItems.map(item => <button key={item.solutionId} className="cd-list-line" onClick={() => onOpen(item.postId)}><span>{item.title}</span><ChevronRight size={18} /></button>) : <p>Bir çözümü defterine kaydettiğinde burada görünecek.</p>}</div>}
    <div className="cd-today-overview"><div><span>Bugün</span><strong>{displayStudyMinutes(todaySummary.minutes)}</strong></div><div><span>Çözülen soru</span><strong>{todaySummary.solved}</strong></div><div><span>Günlük net</span><strong>{todaySummary.solved ? number(calcNet(todaySummary.correct,todaySummary.incorrect)) : '—'}</strong></div></div>
    {stopwatchContent || <StudyStopwatchCard timer={timer} onFinish={openTimed} onSave={openTimed} onDiscard={onDiscard} />}
    <section className="cd-section cd-daily-panel">
      <div className="cd-study-heading">
        <h2>Günlük çalışma takibi</h2>
        <button type="button" className="cd-primary cd-add-record" onClick={openManual}>
          <Plus size={18} aria-hidden="true" />Kayıt ekle
        </button>
      </div>
      <div className="cd-daily-filter">
        <label>
          <CalendarDays size={18} aria-hidden="true" />
          <input aria-label="Kayıt tarihi" type="date" max={today} value={selectedDate}
            onChange={event => { setSelectedDate(event.target.value); setHistory(false) }} />
        </label>
        <button className="cd-secondary" type="button" aria-pressed={history} onClick={() => setHistory(!history)}>
          <History size={17} aria-hidden="true" />{history ? 'Seçili gün' : 'Tüm kayıtlar'}
        </button>
      </div>
      <div className="cd-daily-summary"><span>{shown.length} kayıt</span><strong>{displayStudyMinutes(summary.minutes)} · {summary.solved} soru</strong></div>
      <div className="cd-log-list">{shown.length ? shown.map(row => <DailyRecord key={row.id} row={row} showDate={history} onEdit={onEdit}/>) : <p>Bu gün için çalışma kaydı yok.</p>}</div>
    </section>
  </>
}

const COLORS = { correct: 'var(--cd-chart-correct)', incorrect: 'var(--cd-chart-incorrect)', empty: 'var(--cd-chart-empty)' }
const ANALYSIS_TABS = [
  ['study', 'Çalışma'], ['answers', 'Soru'], ['exams', 'Deneme'],
  ['branch', 'Branş'], ['comparison', 'Kıyasla'], ['topics', 'Konular'],
]

function AnalysisTabs({ tab, onChange }) {
  return (
    <div className="analysis-tabs" role="group" aria-label="Analiz grafiği">
      {ANALYSIS_TABS.map(([id, label]) => (
        <button type="button" key={id} aria-pressed={tab === id} onClick={() => onChange(id)}>
          <AnalysisIcon name={id} size={40} />
          {label}
        </button>
      ))}
    </div>
  )
}

function AnalysisTitle({ icon, children }) {
  return <h2 className="analysis-title"><AnalysisIcon name={icon} />{children}</h2>
}

export function AnalysisEmpty({ icon, children, action }) {
  return (
    <div className="analysis-empty">
      <AnalysisIcon name={icon} size={62} />
      <p role="status">{children}</p>
      {action}
    </div>
  )
}

function StudyMetrics({ summary, estimated, accurate, metric, onChange }) {
  const valueId = useId()
  const values = [
    ['minutes', 'Süre', durationLabel(summary.minutes, estimated)],
    ['solved', 'Soru', number(summary.solved)],
    ['accuracy', 'İsabet', accurate == null ? '—' : `%${number(accurate)}`],
  ]
  return (
    <div className="analysis-metrics" role="group" aria-label="Çalışma ölçüsü">
      {values.map(([id, label, value]) => (
        <button key={id} type="button" aria-label={label} aria-describedby={`${valueId}-${id}`} aria-pressed={id === metric} onClick={() => onChange(id)}>
          <span>{label}</span>
          <strong id={`${valueId}-${id}`}>{value}</strong>
        </button>
      ))}
    </div>
  )
}

const AXIS = { fill: 'var(--cd-muted)', fontSize: 10 }
const fullDate = date => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
const durationLabel = (minutes, estimated) => `${estimated ? '≈ ' : ''}${displayStudyMinutes(minutes)}`
const netLabel = value => value == null ? '—' : `${number(value)} net`
const deltaLabel = (value, previous) => previous == null ? '—' : `${value > previous ? '+' : ''}${number(value - previous)} net`

function TimelinePopover({ row, kind, percentage, valueKey, percentageLabel, position }) {
  const title = row.name ? `${row.name} · ${row.label}` : fullDate(row.date)
  const mainValue = kind === 'net' ? netLabel(row.net) : percentage ? `%${row[valueKey]} ${percentageLabel}` : `${durationLabel(row.minutes, row.estimated)} · ${number(row.solved)} soru`
  const result = row.correct != null && row.incorrect != null && row.empty != null
  return <div className="cd-chart-popover" aria-hidden="true" style={{ left: position.left }}>
    <span>{title}</span>
    <strong>{mainValue}</strong>
    {kind === 'net' && row.minutes != null && <small>{durationLabel(row.minutes, row.estimated)}{row.solved != null ? ` · ${number(row.solved)} soru` : ''}</small>}
    {result && <div className="cd-popover-answers"><span data-answer="correct">{number(row.correct)} D</span><span data-answer="incorrect">{number(row.incorrect)} Y</span><span>{number(row.empty)} B</span></div>}
  </div>
}

function Timeline({ rows, kind, metric = 'minutes', compact = false, selected, onSelect }) {
  const gradientId = useId()
  const plot = useRef(null)
  const scroll = useRef(null)
  const plotFrame = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [focused, setFocused] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [position, setPosition] = useState(null)
  const percentage = kind === 'accuracy' || kind === 'topicNet'
  const line = kind === 'net' || percentage
  const valueKey = kind === 'net' ? 'net' : kind === 'topicNet' ? 'netPct' : kind === 'accuracy' ? 'accuracy' : metric
  const percentageLabel = kind === 'topicNet' ? 'net başarısı' : 'isabet'
  const labels = new Map(rows.map(row => [row.key, row.label]))
  const selectedIndex = rows.findIndex(row => row.key === selected)
  const previewKey = focused ?? hovered ?? (pinned === selected ? pinned : null)
  const previewIndex = rows.findIndex(row => row.key === previewKey)
  const preview = rows[previewIndex]
  const activeKey = preview?.key ?? selected

  // Keep the chosen point visible in a horizontally scrollable window.
  useEffect(() => {
    const button = plot.current?.children[selectedIndex]
    const viewport = scroll.current
    if (!button || !viewport) return
    const buttonRect = button.getBoundingClientRect()
    const viewportRect = viewport.getBoundingClientRect()
    if (buttonRect.right > viewportRect.right) viewport.scrollLeft += buttonRect.right - viewportRect.right + 12
    if (buttonRect.left < viewportRect.left) viewport.scrollLeft -= viewportRect.left - buttonRect.left + 12
  }, [selectedIndex, rows.length])

  // Anchor the information bubble to the selected column, including within the 30-day plot.
  useEffect(() => {
    const button = plot.current?.children[previewIndex]
    const viewport = scroll.current
    const frame = plotFrame.current
    if (!button || !viewport || !frame) { setPosition(null); return }
    const update = () => {
      const buttonRect = button.getBoundingClientRect()
      const frameRect = frame.getBoundingClientRect()
      const center = buttonRect.left + buttonRect.width / 2 - frameRect.left
      if (center < 0 || center > frameRect.width) { setPosition(null); return }
      const half = Math.min(184, frameRect.width - 12) / 2
      const left = Math.max(half + 6, Math.min(frameRect.width - half - 6, center))
      setPosition({ left })
    }
    update()
    viewport.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    return () => { viewport.removeEventListener('scroll', update); observer.disconnect() }
  }, [previewIndex, rows.length])

  const choose = row => { setPinned(row.key); onSelect(row.key) }
  const navigate = (event, index) => {
    if (event.key === 'Escape') { setPinned(null); setFocused(null); setHovered(null); return }
    const offset = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1 : offset ? Math.max(0, Math.min(rows.length - 1, index + offset)) : null
    if (next == null) return
    event.preventDefault()
    setHovered(null)
    setFocused(rows[next].key)
    choose(rows[next])
    plot.current?.children[next]?.focus({ preventScroll: true })
  }
  const weekdayLabels = !line && rows.length === 7
  const axisLabel = weekdayLabels
    ? key => new Date(key + 'T12:00:00Z').toLocaleDateString('tr-TR', { weekday: 'short', timeZone: 'UTC' })
    : key => labels.get(key)
  const axis = <XAxis dataKey="key" tickFormatter={axisLabel} interval={weekdayLabels ? 0 : 'preserveEnd'} tick={AXIS} tickLine={false} axisLine={false} minTickGap={8} height={28} />
  const grid = <CartesianGrid vertical={false} stroke="var(--cd-line)" strokeDasharray="3 4" />
  const describe = row => {
    const title = row.name ? `${row.name}, ${row.label}` : fullDate(row.date)
    const value = kind === 'net' ? netLabel(row.net) : percentage ? `yüzde ${row[valueKey]} ${percentageLabel}` : `${durationLabel(row.minutes, row.estimated)}, ${number(row.solved)} soru`
    const answers = row.correct != null && row.incorrect != null && row.empty != null ? `, ${number(row.correct)} doğru, ${number(row.incorrect)} yanlış, ${number(row.empty)} boş` : ''
    return `${title}, ${value}${answers}`
  }
  const selectedRow = rows[selectedIndex]
  const selectedValue = selectedRow && (kind === 'net' ? netLabel(selectedRow.net) : percentage ? `%${selectedRow[valueKey]} ${percentageLabel}` : `${durationLabel(selectedRow.minutes, selectedRow.estimated)} · ${number(selectedRow.solved)} soru`)
  const columns = line && rows.length > 1 ? `0.5fr ${'1fr '.repeat(rows.length - 2)}0.5fr` : `repeat(${rows.length}, minmax(0, 1fr))`
  return <div className="cd-timeline">
    <div className="analysis-axis-caption">
      <span>{percentage ? percentageLabel : kind === 'net' ? 'Net' : kind === 'answers' || metric === 'solved' ? 'Soru sayısı' : 'Dakika'}</span>
      {rows.length > 7 && <span>Kaydırarak incele ↔</span>}
    </div>
    <div className={kind === 'topicNet' ? 'cd-chart-readout' : 'sr-only'} role="status">
      <span>{selectedRow ? (selectedRow.name ? `${selectedRow.name} · ${selectedRow.label}` : fullDate(selectedRow.date)) : 'Seçili gün'}</span>
      <strong>{selectedValue || 'Ölçüm yok'}</strong>
    </div>
    <div className="cd-chart-frame" ref={plotFrame}>
      <div className="cd-chart-scroll" ref={scroll}>
        <div className={`cd-chart-area ${compact ? 'compact' : ''}`} style={rows.length > 7 ? { minWidth: rows.length * 44 + 40 } : undefined}>
          <div className="cd-chart-visual" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              {line ? <LineChart data={rows} margin={{ left: 0, right: 12, top: 12, bottom: 2 }}>
                {grid}{axis}
                <YAxis tick={AXIS} tickLine={false} axisLine={false} width={34} domain={percentage ? [0, 100] : ['auto', 'auto']} tickFormatter={percentage ? value => `%${value}` : undefined} />
                <Line type="monotone" dataKey={valueKey} stroke="var(--cd-accent)" strokeWidth={2.8} dot={({ cx, cy, payload }) => <circle key={payload.key} cx={cx} cy={cy} r={payload.key === activeKey ? 6 : 3.5} fill={payload.key === activeKey ? 'var(--cd-accent)' : 'var(--cd-surface)'} stroke="var(--cd-accent)" strokeWidth={2} />} isAnimationActive={false} />
              </LineChart> : <BarChart data={rows} margin={{ left: 0, right: 6, top: 12, bottom: 2 }} barCategoryGap="19%">
                <defs>
                  <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--analysis-bar-top)" />
                    <stop offset="100%" stopColor="var(--analysis-bar-base)" />
                  </linearGradient>
                </defs>
                {grid}{axis}<YAxis tick={AXIS} tickLine={false} axisLine={false} width={34} allowDecimals={false} />
                {kind === 'answers' ? Object.entries(COLORS).map(([key, color]) => <Bar key={key} dataKey={key} stackId="answers" fill={color} isAnimationActive={false}>{rows.map(row => <Cell key={row.key} opacity={row.key === activeKey ? 1 : .72} />)}</Bar>) : <Bar dataKey={valueKey} radius={[8, 8, 3, 3]} maxBarSize={40} isAnimationActive={false}>
                  {rows.map(row => <Cell key={row.key} fill={row.key === activeKey ? 'var(--cd-accent)' : `url(#${gradientId})`} />)}
                </Bar>}
              </BarChart>}
            </ResponsiveContainer>
          </div>
          <div className="cd-chart-hit-area" data-line={line} ref={plot} role="group" aria-label={kind === 'net' ? 'Grafikteki denemeler' : 'Grafikteki günler'} style={{ gridTemplateColumns: columns }} onPointerLeave={() => setHovered(null)}>
            {rows.map((row, index) => <button type="button" key={row.key} tabIndex={index === Math.max(0, selectedIndex) ? 0 : -1} aria-pressed={row.key === selected} data-preview={row.key === activeKey} aria-label={describe(row)}
              onPointerEnter={event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') setHovered(row.key) }}
              onPointerMove={event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') { setFocused(null); setHovered(row.key) } }}
              onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocused(row.key) }} onBlur={() => setFocused(null)}
              onClick={() => { setFocused(null); setPinned(current => current === row.key ? null : row.key); onSelect(row.key) }} onKeyDown={event => navigate(event, index)} />)}
          </div>
        </div>
      </div>
      {preview && position && <TimelinePopover row={preview} kind={kind} percentage={percentage} valueKey={valueKey} percentageLabel={percentageLabel} position={position} />}
    </div>
    {kind === 'answers' && <div className="cd-answer-legend"><span data-answer="correct">Doğru</span><span data-answer="incorrect">Yanlış</span><span data-answer="empty">Boş</span></div>}
  </div>
}

function ChartHeader({ title, readout, detail, children }) {
  return (
    <div className="cd-chart-heading">
      <div>
        <h2>{title}</h2>
        {readout && <strong>{readout}</strong>}
        {detail && <small>{detail}</small>}
      </div>
      {children}
    </div>
  )
}

function AnswerResults({ result, net, netTitle = 'Net' }) {
  return <div className={`cd-question-summary ${netTitle ? '' : 'without-net'}`}>{[['correct', 'Doğru'], ['incorrect', 'Yanlış'], ['empty', 'Boş']].map(([key, label]) => <div key={key} data-answer={key}><small>{label}</small><strong>{number(result[key])}</strong></div>)}{netTitle && <div><small>{netTitle}</small><strong>{number(net)}</strong></div>}</div>
}

function DetailMetrics({ items }) {
  return <dl className="cd-detail-metrics">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

function SelectionHeading({ title, subtitle, rows, selected, onSelect }) {
  const index = rows.findIndex(row => row.key === selected)
  return <div className="cd-selection-heading"><div><small>{subtitle}</small><h3>{title}</h3></div><div className="cd-selection-arrows">
    <button type="button" aria-label="Önceki kayıt" disabled={index <= 0} onClick={() => onSelect(rows[index - 1].key)}><ChevronLeft size={19} /></button>
    <button type="button" aria-label="Sonraki kayıt" disabled={index < 0 || index >= rows.length - 1} onClick={() => onSelect(rows[index + 1].key)}><ChevronRight size={19} /></button>
  </div></div>
}

function DayList({ rows, selected, onSelect, today }) {
  return <details className="cd-day-history">
    <summary>
      <AnalysisIcon name="calendar" />
      <span>Çalışma geçmişi</span>
      <ChevronRight size={18} aria-hidden="true" />
    </summary>
    <div className="cd-day-list-head"><span>Tarih</span><span>Çalışma süresi</span><span>Soru</span></div>
    <div className="cd-day-list" role="group" aria-label="Günlük çalışma geçmişi">
      {[...rows].reverse().map(row => <button type="button" key={row.key} aria-pressed={row.key === selected} onClick={() => onSelect(row.key)} className="cd-day-row"><span><strong>{row.date === today ? 'Bugün' : row.label}</strong><small>{row.date === today ? row.label : fullDate(row.date).split(' ').at(-1)}</small></span><span>{durationLabel(row.minutes, row.estimated)}</span><strong>{number(row.solved)}</strong></button>)}
    </div>
  </details>
}

function DayDetail({ row, rows, onSelect, today, dailyLogs, mockExams, branchExams, detailRef }) {
  const logs = dailyLogs.filter(log => log.study_date === row.date)
  const general = mockExams.filter(exam => exam.exam_date === row.date)
  const branches = branchExams.filter(exam => exam.exam_date === row.date)
  const split = splitBySource(row.records)
  const dailyNet = split.logs.solved ? calcNet(split.logs.correct, split.logs.incorrect) : null
  const hasExams = general.length + branches.length > 0
  return <div className="cd-chart-selection" ref={detailRef}>
    {rows.length > 1 && <SelectionHeading subtitle={row.date === today ? 'Bugün' : 'Seçili gün'} title={fullDate(row.date)} rows={rows} selected={row.key} onSelect={onSelect} />}
    <DetailMetrics items={[["Çalışma süresi", durationLabel(row.minutes, row.estimated)], ['Toplam soru', number(row.solved)], ['İsabet', row.accuracy == null ? '—' : `%${row.accuracy}`]]} />
    <AnswerResults result={row} net={dailyNet} netTitle="Günlük net" />
    {hasExams && <div className="cd-day-source"><span>Günlük çalışma <b>{displayStudyMinutes(split.logs.minutes)} · {split.logs.solved} soru</b></span><span>Denemeler <b>{durationLabel(split.exams.minutes, split.hasEstimatedDuration)} · {split.exams.solved} soru</b></span></div>}
    {row.estimated && <p className="cd-chart-note">≈ Deneme süresinin bir bölümü tahmini.</p>}
    {row.records.length ? <div className="cd-selected-records"><h4>O günün çalışmaları</h4>
      {logs.map(log => { const { subject, topic } = splitSubjectTopic(log.topic); const result = totals([log]); return <div className="cd-analysis-record" key={log.id}><span><strong>{subject} · {topic}</strong><small>{displayStudyMinutes(result.minutes)} · {result.correct} D · {result.incorrect} Y · {result.empty} B</small></span><b>{result.solved ? netLabel(calcNet(result.correct, result.incorrect)) : '—'}</b></div> })}
      {general.map(exam => { const result = totals(exam.mock_exam_subjects || []); const duration = mockExamMinutes(exam); return <div className="cd-analysis-record" key={exam.id}><span><strong>{exam.exam_name || `${exam.exam_type} denemesi`}</strong><small>{durationLabel(duration.minutes, duration.estimated)} · {result.correct} D · {result.incorrect} Y · {result.empty} B</small></span><b>{netLabel(examTotalNet(exam))}</b></div> })}
      {branches.map(exam => { const duration = branchExamMinutes(exam); return <div className="cd-analysis-record" key={exam.id}><span><strong>{exam.subject} · {exam.topic || 'Branş denemesi'}</strong><small>{durationLabel(duration.minutes, duration.estimated)} · {number(exam.correct)} D · {number(exam.incorrect)} Y · {number(exam.empty)} B</small></span><b>{netLabel(resolveBranchExamNet(exam))}</b></div> })}
    </div> : <p className="cd-chart-note">Bu gün için çalışma kaydı yok.</p>}
  </div>
}

function ExamDetail({ row, rows, onSelect, exam, branch = false }) {
  const previous = rows[rows.findIndex(item => item.key === row.key) - 1]
  const duration = branch ? branchExamMinutes(exam) : mockExamMinutes(exam)
  const subjects = exam.mock_exam_subjects || []
  const result = branch ? exam : totals(subjects)
  const count = branch && [result.correct, result.incorrect, result.empty].every(value => value == null) ? null : totals(branch ? [exam] : subjects).solved
  return <div className="cd-chart-selection">
    <SelectionHeading subtitle={fullDate(row.date)} title={row.name || (branch ? row.topic || exam.subject : `${exam.exam_type} denemesi`)} rows={rows} selected={row.key} onSelect={onSelect} />
    <DetailMetrics items={[["Net", netLabel(row.net)], ['Süre', durationLabel(duration.minutes, duration.estimated)], ['Toplam soru', number(count)]]} />
    <AnswerResults result={result} netTitle={null} />
    <div className="cd-exam-summary"><span>Önceki denemeye göre</span><strong>{deltaLabel(row.net, previous?.net)}</strong></div>
    {!branch && subjects.length > 0 && <div className="cd-exam-subject-list"><h4>Ders sonuçları</h4><div className="cd-result-table-head"><span>Ders</span><span>D</span><span>Y</span><span>B</span><span>Net</span></div>{subjects.map((subject, index) => <div className="cd-result-table-row" key={`${subject.subject}-${index}`}><strong>{subject.subject}</strong><span>{number(subject.correct)}</span><span>{number(subject.incorrect)}</span><span>{number(subject.empty)}</span><b>{number(subject.net)}</b></div>)}</div>}
  </div>
}

function SubjectChart({ title, rows, selected, onSelect, exams = false, children }) {
  const [opened, setOpened] = useState(null)
  return <section className="cd-section cd-subject-analysis">
    <AnalysisTitle icon={exams ? 'subjects' : 'distribution'}>{title}</AnalysisTitle>
    <div className="cd-subject-chart-list">{rows.map(row => <button type="button" className="cd-chart-subject" key={row.subject} aria-pressed={row.subject === selected} onClick={() => { setOpened(row.subject); onSelect(row.subject) }}>
      <span>{row.subject}</span><strong>{exams ? netLabel(row.avgNet) : `${number(row.solved)} soru`}</strong>
      <div className="cd-subject-track"><i style={{ width: `${Math.min(100, Math.max(0, exams ? row.success : row.pct))}%` }} /></div>
      {opened === row.subject && selected === row.subject && <span className="cd-chart-row-note">{exams ? `${row.examCount} deneme · %${row.success} net başarısı` : `${durationLabel(row.minutes, row.estimated)} · ${number(row.correct)} D · ${number(row.incorrect)} Y · ${number(row.solved - row.correct - row.incorrect)} B`}</span>}
    </button>)}</div>
    {children}
  </section>
}

function StudySubjectDetail({ lesson, dailyRows }) {
  const days = [...dailyRows].reverse().map(row => {
    const records = row.records.filter(item => (item.subject || subjectOf(item.topic)).trim() === lesson.subject)
    return { ...row, ...totals(records), estimated: records.some(item => item.estimatedDuration && item.duration_minutes > 0) }
  }).filter(row => row.minutes || row.solved)
  return <div className="cd-chart-selection">
    <h3>{lesson.subject}</h3>
    <DetailMetrics items={[
      ['Çalışma süresi', durationLabel(lesson.minutes, days.some(row => row.estimated))],
      ['Toplam soru', number(lesson.solved)],
      ['İsabet', lesson.accuracy == null ? '—' : `%${lesson.accuracy}`],
    ]} />
    <AnswerResults result={{ ...lesson, empty: lesson.solved - lesson.correct - lesson.incorrect }} netTitle={null} />
    <div className="cd-lesson-days">{days.map(row => <div className="cd-analysis-record" key={row.key}>
      <span><strong>{row.label}</strong><small>{durationLabel(row.minutes, row.estimated)}</small></span><b>{number(row.solved)} soru</b>
    </div>)}</div>
  </div>
}

function ExamSubjectDetail({ lesson, exams, type }) {
  return <div className="cd-chart-selection">
    <h3>{lesson.subject}</h3>
    <DetailMetrics items={[["Ortalama", netLabel(lesson.avgNet)], ['Deneme', lesson.examCount], ['Net başarısı', `%${lesson.success}`]]} />
    {[...exams].sort((a, b) => b.exam_date.localeCompare(a.exam_date)).flatMap(exam =>
      (exam.mock_exam_subjects || []).filter(subject => subject.subject === lesson.subject).map((subject, index) =>
        <div className="cd-analysis-record" key={`${exam.id}-${index}`}>
          <span><strong>{exam.exam_name || type}</strong><small>{dateLabel(exam.exam_date)} · {number(subject.correct)} D · {number(subject.incorrect)} Y · {number(subject.empty)} B</small></span>
          <b>{netLabel(subject.net)}</b>
        </div>
      )
    )}
  </div>
}

const COMPARISON_METRICS = [
  ['accuracy', 'İsabet'], ['solved', 'Soru'], ['minutes', 'Süre'], ['net', 'Deneme neti'],
]

function comparisonValue(result, metric) {
  if (result[metric] == null) return '—'
  if (metric === 'minutes') return durationLabel(result.minutes, result.estimated)
  if (metric === 'accuracy') return `%${number(result.accuracy)}`
  if (metric === 'net') return netLabel(result.net)
  return `${number(result.solved)} soru`
}

function comparisonDelta(delta, metric, estimated = false) {
  if (delta == null) return '—'
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  const amount = Math.abs(delta)
  if (metric === 'minutes') return `${estimated ? '≈ ' : ''}${sign}${displayStudyMinutes(amount)}`
  const unit = metric === 'accuracy' ? 'puan' : metric === 'net' ? 'net' : 'soru'
  return `${sign}${number(amount)} ${unit}`
}

function ComparisonChange({ delta, metric, estimated, className = '' }) {
  const direction = delta == null ? 'missing' : delta > 0 ? 'up' : delta < 0 ? 'down' : 'same'
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : Minus
  return <span className={`cd-compare-change ${className}`} data-direction={direction}>
    {delta != null && <Icon size={15} strokeWidth={2.2} aria-hidden="true" />}
    {comparisonDelta(delta, metric, estimated)}
  </span>
}

function ComparisonSummary({ comparison }) {
  const { current, previous } = comparison
  return <div className="cd-compare-overview" aria-label="Dönemlerin genel karşılaştırması">
    {['minutes', 'solved', 'accuracy'].map(metric => <div key={metric}>
      <small>{metric === 'minutes' ? 'Çalışma süresi' : metric === 'solved' ? 'Toplam soru' : 'İsabet'}</small>
      <strong>{comparisonValue(current, metric)}</strong>
      <span className="cd-compare-prior">Önceki {comparisonValue(previous, metric)}</span>
      <ComparisonChange delta={studyMetricDelta(current[metric], previous[metric])} metric={metric} estimated={current.estimated || previous.estimated} />
    </div>)}
  </div>
}

function SubjectComparisonDetail({ row, metric, examType }) {
  const { subject, current, previous } = row
  const metrics = metric === 'net' ? [
    ['net', `${examType} ort. net`], ['examCount', 'Deneme sayısı'],
  ] : [['accuracy', 'İsabet'], ['solved', 'Soru'], ['minutes', 'Çalışma süresi']]
  const value = (result, key) => key === 'examCount' ? number(result.examCount) : comparisonValue(result, key)
  return <div className="cd-chart-selection cd-compare-detail" aria-label={`${subject} karşılaştırma ayrıntıları`}>
    <div className="cd-compare-detail-heading"><h3>{subject}</h3><ComparisonChange delta={row.delta} metric={metric} estimated={current.estimated || previous.estimated} /></div>
    <div className="cd-compare-detail-table">
      <div className="cd-compare-table-head"><span>Ölçüm</span><span>Önceki dönem</span><span>Son dönem</span></div>
      {metrics.map(([key, label]) => <div key={key} className={key === metric ? 'is-metric' : ''}>
        <strong>{label}</strong><span>{value(previous, key)}</span><b>{value(current, key)}</b>
      </div>)}
      {metric !== 'net' && [['correct', 'Doğru'], ['incorrect', 'Yanlış'], ['empty', 'Boş']].map(([key, label]) => <div key={key}><strong>{label}</strong><span>{number(previous[key])}</span><b>{number(current[key])}</b></div>)}
    </div>
    {row.delta == null && <p className="cd-chart-note">Değişimi hesaplamak için her iki dönemde de ölçüm bulunmalı.</p>}
    {metric !== 'net' && (current.estimated || previous.estimated) && <p className="cd-chart-note">≈ Tahmini deneme süresi içerir.</p>}
  </div>
}

function ComparisonView({ entries, mockExams, today }) {
  const [days, setDays] = useState(1)
  const [metric, setMetric] = useState('accuracy')
  const [selectedSubject, setSelectedSubject] = useState(null)
  const examTypes = [...new Set(mockExams.map(exam => exam.exam_type).filter(Boolean))].sort((a, b) => a === 'TYT' ? -1 : b === 'TYT' ? 1 : a.localeCompare(b, 'tr'))
  const [chosenType, setChosenType] = useState('TYT')
  const examType = examTypes.includes(chosenType) ? chosenType : examTypes[0]
  const comparison = useMemo(() => compareStudyPeriods({ entries, mockExams, today, days, examType }), [entries, mockExams, today, days, examType])
  const hasRecords = comparison.subjects.length > 0
  const performance = metric === 'accuracy' || metric === 'net'
  const rows = comparison.subjects.filter(row => metric === 'net'
    ? row.current.net != null || row.previous.net != null
    : row.current.recordCount > 0 || row.previous.recordCount > 0)
    .map(row => ({ ...row, delta: studyMetricDelta(row.current[metric], row.previous[metric]) }))
    .sort((a, b) => (b.delta ?? -Infinity) - (a.delta ?? -Infinity) || a.subject.localeCompare(b.subject, 'tr'))
  const selected = rows.find(row => row.subject === selectedSubject) || rows[0]
  const comparable = rows.filter(row => row.delta != null)
  const up = comparable.filter(row => row.delta > 0).length
  const down = comparable.filter(row => row.delta < 0).length
  const same = comparable.length - up - down
  const missing = rows.length - comparable.length
  const scale = Math.max(1, ...comparable.map(row => Math.abs(row.delta)))
  const rangeText = ({ start, end }) => start === end ? dateLabel(end) : `${dateLabel(start)} – ${dateLabel(end)}`
  return <>
    <section className="cd-section cd-compare-card">
      <div className="cd-compare-heading">
        <div><h2>Dönem karşılaştırması</h2></div>
        <Segmented label="Karşılaştırma dönemi" choices={[[1, 'Günlük'], [7, 'Haftalık'], [30, 'Aylık']]} value={days} onChange={setDays} />
      </div>
      <div className="cd-compare-dates">
        <div><span>{days === 1 ? 'Dün' : `Önceki ${days} gün`}</span><strong>{rangeText(comparison.previousDates)}</strong></div>
        <div><span>{days === 1 ? 'Bugün' : `Son ${days} gün`}</span><strong>{rangeText(comparison.currentDates)}</strong></div>
      </div>
      {hasRecords ? <>
        <div className="cd-compare-heading cd-compare-graph-heading"><div><h3>Derslere göre değişim</h3></div></div>
        <Segmented label="Karşılaştırma ölçüsü" choices={COMPARISON_METRICS} value={metric} onChange={setMetric} />
        {metric === 'net' && examTypes.length > 0 && <label className="cd-branch-select">Deneme türü<select value={examType} onChange={event => setChosenType(event.target.value)}>{examTypes.map(type => <option key={type}>{type}</option>)}</select></label>}
        {rows.length ? <>
          <div className="cd-compare-tally" aria-label="Derslerin değişim özeti">
            <span data-direction="up"><ArrowUpRight size={16} /> <b>{up}</b> {performance ? 'ilerleme' : 'artış'}</span>
            <span data-direction="down"><ArrowDownRight size={16} /> <b>{down}</b> {performance ? 'gerileme' : 'azalış'}</span>
            <span><Minus size={16} /> <b>{same}</b> sabit</span>
            {missing > 0 && <span>{missing} ölçüm eksik</span>}
          </div>
          <div className="cd-compare-axis" aria-hidden="true"><div><span>{performance ? 'Gerileme' : 'Azalış'}</span><span>0</span><span>{performance ? 'İlerleme' : 'Artış'}</span></div></div>
          <div className="cd-compare-graph" role="group" aria-label="Derslerin değişim grafiği">
            {rows.map(row => <button type="button" className="cd-compare-row" key={row.subject} aria-pressed={row.subject === selected.subject} onClick={() => setSelectedSubject(row.subject)}>
              <span className="cd-compare-name"><strong>{row.subject}</strong><small>{comparisonValue(row.previous, metric)} → {comparisonValue(row.current, metric)}</small></span>
              <span className="cd-compare-track" aria-hidden="true">
                {row.delta != null && <i data-direction={row.delta > 0 ? 'up' : row.delta < 0 ? 'down' : 'same'} style={{ width: row.delta === 0 ? undefined : `${50 * Math.abs(row.delta) / scale}%` }} />}
              </span>
              <ComparisonChange delta={row.delta} metric={metric} estimated={row.current.estimated || row.previous.estimated} />
              {selectedSubject === row.subject && <span className="cd-chart-row-note">{metric === 'net' ? `Deneme sayısı ${row.previous.examCount} → ${row.current.examCount}` : metric === 'accuracy' ? `Soru sayısı ${number(row.previous.solved)} → ${number(row.current.solved)}` : `İsabet ${comparisonValue(row.previous, 'accuracy')} → ${comparisonValue(row.current, 'accuracy')}`}</span>}
            </button>)}
          </div>
          <SubjectComparisonDetail row={selected} metric={metric} examType={examType} />
        </> : <p>Bu dönemlerde karşılaştırılabilecek {metric === 'net' ? 'deneme sonucu' : 'çalışma kaydı'} yok.</p>}
      </> : (
        <AnalysisEmpty icon="comparison">
          Bu iki dönemde kayıt yok.
        </AnalysisEmpty>
      )}
    </section>
    {hasRecords && <section className="cd-section cd-compare-card">
      <AnalysisTitle icon="trend">Genel dönem özeti</AnalysisTitle>
      <ComparisonSummary comparison={comparison} />
      <p className="cd-chart-note">Çalışma ve soru toplamlarına denemeler dahil.{comparison.current.estimated || comparison.previous.estimated ? ' ≈ Tahmini deneme süresi içerir.' : ''}</p>
      {!comparison.previous.recordCount && <p className="cd-chart-note">Önceki döneme ait çalışma kaydı bulunmuyor.</p>}
    </section>}
  </>
}

const TOPIC_STATUS = {
  priority: { label: 'Öncelikli', short: 'Öncelikli', color: 'var(--cd-chart-incorrect)' },
  review: { label: 'Pekiştir', short: 'Pekiştir', color: 'var(--cd-topic-review)' },
  strong: { label: 'Güçlü', short: 'Güçlü', color: 'var(--cd-chart-correct)' },
  unmeasured: { label: 'Ölçüm bekliyor', short: 'Ölçüm bekler', color: 'var(--cd-chart-empty)' },
}

function TopicStatus({ status }) {
  return <span className="cd-topic-status" data-status={status}>{TOPIC_STATUS[status].label}</span>
}

function TopicNeedGraph({ rows, metric, selected, onSelect, showSubject }) {
  const [opened, setOpened] = useState(null)
  const netMode = metric === 'net'
  const scale = Math.max(1, ...rows.map(row => row.incorrect + row.empty))
  return <div className="cd-topic-graph-wrap">
    <div className="cd-topic-chart-axis" data-metric={metric} aria-hidden="true"><div>{netMode ? <><span>%0</span><span>%50</span><span>%75</span><span>%100</span></> : <><span>0</span><span>{number(scale)} soru</span></>}</div></div>
    <div className="cd-topic-graph" role="group" aria-label={netMode ? 'Konu net başarı grafiği' : 'Konu yanlış ve boş dağılımı'}>
      {rows.map(row => <button type="button" key={row.key} className="cd-topic-graph-row" aria-pressed={row.key === selected} onClick={() => { setOpened(row.key); onSelect(row.key) }}>
        <span className="cd-topic-graph-name"><strong>{row.topic}</strong><small>{showSubject && `${row.subject} · `}{number(row.solved)} soru{row.net != null && ` · ${netLabel(row.net)}`}{row.accuracy != null && ` · %${row.accuracy} isabet`}{row.custom && ' · Özel kayıt'}</small></span>
        <span className="cd-topic-graph-track" data-metric={metric} aria-hidden="true">
          {netMode ? row.netPct != null && <i style={{ width: `${row.netPct}%`, background: TOPIC_STATUS[row.status].color }} /> : <><i style={{ width: `${100 * row.incorrect / scale}%`, background: COLORS.incorrect }} /><i style={{ width: `${100 * row.empty / scale}%`, background: COLORS.empty }} /></>}
        </span>
        <span className="cd-topic-graph-value"><b>{netMode ? row.netPct == null ? '—' : `%${row.netPct}` : row.solved ? `${number(row.incorrect + row.empty)} soru` : '—'}</b><TopicStatus status={row.status} /></span>
        {opened === row.key && selected === row.key && <span className="cd-chart-row-note">{row.solved ? `${number(row.correct)} D · ${number(row.incorrect)} Y · ${number(row.empty)} B` : 'Bu dönemde soru kaydı yok.'}</span>}
      </button>)}
    </div>
    {!netMode && <div className="cd-answer-legend"><span data-answer="incorrect">Yanlış</span><span data-answer="empty">Boş</span></div>}
  </div>
}

function TopicAnswerChart({ row }) {
  return <div className="cd-topic-answers">
    <h4>Cevap dağılımı</h4>
    {row.solved > 0 && <div className="cd-topic-answer-track" aria-hidden="true">{Object.entries(COLORS).map(([key, color]) => <i key={key} style={{ background: color, width: `${100 * row[key] / row.solved}%` }} />)}</div>}
    <AnswerResults result={row} net={row.net} />
  </div>
}

function topicAction(row) {
  if (row.status === 'unmeasured') return row.solved
    ? `İlk değerlendirme için en az ${TOPIC_STUDY_MIN_QUESTIONS - row.solved} soru daha çöz ve sonucunu kaydet.`
    : 'Bu konuda ölçüm bulunmuyor. Bir soru seti çözerek ilk sonucunu kaydet.'
  if (row.status === 'priority') return `${row.incorrect} yanlış ve ${row.empty} boş soru var. Önce konuyu tekrar et, ardından yanlış ve boş soruları yeniden çöz.`
  if (row.status === 'review') return `${row.incorrect + row.empty} yanlış veya boş soruyu incele, ardından benzer sorularla konuyu pekiştir.`
  return 'Konu sonuçların güçlü görünüyor. Kısa tekrarlarla bilgini canlı tut.'
}

function TopicNeedDetail({ row }) {
  const [selectedDate, setSelectedDate] = useState(null)
  const trend = row.trend.map(point => ({ ...point, key: point.date, label: dateLabel(point.date) }))
  const chosen = trend.find(point => point.key === selectedDate) || trend.at(-1)
  return <div className="cd-chart-selection cd-topic-detail" aria-label={`${row.topic} konu ayrıntıları`}>
    <div className="cd-topic-detail-heading"><div><small>{row.subject}</small><h3>{row.topic}</h3></div><TopicStatus status={row.status} /></div>
    <DetailMetrics items={[
      ['Net başarısı', row.netPct == null ? '—' : `%${row.netPct}`],
      ['Toplam soru', number(row.solved)],
      ['Çalışma süresi', durationLabel(row.minutes, row.estimated)],
    ]} />
    <TopicAnswerChart row={row} />
    <div className="cd-topic-evidence"><span>{row.dailyCount} günlük kayıt · {row.branchCount} branş denemesi</span><span>{row.lastDate ? `Son çalışma ${dateLabel(row.lastDate)}` : 'Bu dönemde kayıt yok'}</span></div>
    <div className="cd-topic-recommendation" data-status={row.status}><strong>Çalışma önerisi</strong><p>{topicAction(row)}</p></div>
    {chosen && <div className="cd-topic-trend">
      <h4>Net başarısının gelişimi</h4>
      <Timeline rows={trend} kind="topicNet" compact selected={chosen.key} onSelect={setSelectedDate} />
      <div className="cd-topic-day-results"><span><b>{number(chosen.correct)}</b> doğru</span><span><b>{number(chosen.incorrect)}</b> yanlış</span><span><b>{number(chosen.empty)}</b> boş</span><span><b>{number(chosen.net)}</b> net</span></div>
    </div>}
  </div>
}

function TopicNeedsView({ dailyLogs, branchExams, catalog, today }) {
  const [query, setQuery] = useState('')
  const [days, setDays] = useState(1)
  const [status, setStatus] = useState('all')
  const [metric, setMetric] = useState('net')
  const [selectedKey, setSelectedKey] = useState(null)
  const all = useMemo(() => buildTopicStudyNeeds({ dailyLogs, branchExams, catalog, today, days }), [dailyLogs, branchExams, catalog, today, days])
  const [selectedSubject, setSubject] = useState(() => all.find(row => row.lastDate)?.subject ?? 'Matematik')
  const subject = selectedSubject ?? all[0]?.subject ?? ''
  const available = new Set(all.map(row => row.subject))
  if (subject) available.add(subject)
  const subjects = [
    ...COMMON_SUBJECTS.filter(name => available.has(name)),
    ...[...available].filter(name => !COMMON_SUBJECTS.includes(name)).sort((a, b) => a.localeCompare(b, 'tr')),
  ]
  const bySubject = subject ? all.filter(row => row.subject === subject) : all
  function changeSubject(name) {
    setSubject(name)
    setQuery('')
    setStatus('all')
    setSelectedKey(null)
  }
  const search = normalizeIdentityLabel(query)
  const matches = search
    ? bySubject.filter(row => (row.searchText || normalizeIdentityLabel(row.topic)).includes(search))
    : bySubject
  const totalsByStatus = Object.keys(TOPIC_STATUS).map(key => [key, matches.filter(row => row.status === key).length])
  const rows = matches.filter(row => status === 'all' || row.status === status)
  if (metric === 'errors') rows.sort((a, b) => (b.incorrect + b.empty) - (a.incorrect + a.empty))
  const chosen = rows.find(row => row.key === selectedKey) || rows[0]
  return <section className="cd-section cd-topic-needs-card">
    <div className="cd-compare-heading"><div><h2>Konu bazlı gelişim</h2></div><Segmented label="Konu analiz dönemi" choices={[[1, 'Bugün'], [7, 'Haftalık'], [30, 'Aylık'], [60, '60 gün']]} value={days} onChange={setDays} /></div>
    {all.length > 0 ? <>
      <CommunitySubjectRail subjects={subjects} value={subject} onChange={changeSubject} />
      <div className="cd-topic-overview" role="group" aria-label="Konu çalışma önceliği filtreleri">{totalsByStatus.map(([key, count]) => <button type="button" key={key} data-status={key} aria-pressed={status === key} onClick={() => setStatus(status === key ? 'all' : key)}><strong>{count}</strong><small>{TOPIC_STATUS[key].short}</small></button>)}</div>
      <div className="cd-topic-graph-heading"><div><h3>{metric === 'net' ? 'Konu başarı sıralaması' : 'Yanlış ve boş soru dağılımı'}</h3><p role="status">{catalog.program !== 'KPSS' && 'MEB · '}{catalog.title} · {subject || 'Tüm dersler'} · {rows.length} konu</p></div>{status !== 'all' && <button type="button" className="cd-text-button" onClick={() => setStatus('all')}>Tüm konular</button>}</div>
      <input className="cd-topic-search" type="search" aria-label="Konu ara" placeholder="Konu ara" value={query} onChange={event => { setQuery(event.target.value); setStatus('all') }} />
      <Segmented label="Konu grafiği ölçüsü" choices={[["net", "Net başarısı"], ["errors", "Yanlış + boş"]]} value={metric} onChange={setMetric} />
      {chosen ? <>
        <TopicNeedGraph key={[subject, status, search, metric].join('|')} rows={rows} metric={metric} selected={chosen.key} onSelect={setSelectedKey} showSubject={!subject} />
        <TopicNeedDetail key={chosen.key} row={chosen} />
      </> : <p className="cd-chart-note">{search && !matches.length ? 'Aramanla eşleşen konu bulunamadı.' : bySubject.length ? 'Bu filtreye uygun konu bulunmuyor.' : `${days === 1 ? 'Bugün' : `Son ${days} günde`} bu derse ait konu kaydı yok.`}</p>}
      <details className="cd-topic-method"><summary>Öncelik nasıl hesaplanıyor?</summary><p>Net başarısı, netin toplam soru sayısına oranıdır (en düşük %0). En az {TOPIC_STUDY_MIN_QUESTIONS} soru ölçülen konularda %{TOPIC_STUDY_BANDS.priority} altı öncelikli, %{TOPIC_STUDY_BANDS.priority}–{TOPIC_STUDY_BANDS.review - 1} arası pekiştirme, %{TOPIC_STUDY_BANDS.review} ve üzeri güçlü olarak gösterilir. Daha az soru kaydı olan konular ölçüm bekler.</p><p>Konusu belirtilmiş günlük kayıtlar ve branş denemeleri kullanılır. ≈ işaretli süreler tahmindir.</p><p>{catalog.program !== 'KPSS' && 'Konu listesi 2026–2027 MEB programlarına dayanır. '}Listede karşılığı bulunmayan başlıklar özel kayıt olarak ayrı değerlendirilir.</p></details>
    </> : (
      <AnalysisEmpty icon="topics">
        {days === 1 ? 'Bugün' : `Son ${days} günde`} konu kaydı yok.
      </AnalysisEmpty>
    )}
  </section>
}

export function AnalysisView({ data, profile, initialTab = 'study', actions, reloadExams }) {
  const { dailyLogs, mockExams, branchExams } = data
  const catalog = useMemo(() => studyCatalog(studyProgram(profile, mockExams, branchExams)), [profile, mockExams, branchExams])
  const today = toKey(new Date())
  const dayDetailRef = useRef(null)
  const [tab, setTab] = useState(initialTab)
  const [metric, setMetric] = useState('minutes')
  const [period, setPeriod] = useState(1)
  const [selectedDate, setSelectedDate] = useState(today)
  const [examType, setExamType] = useState('TYT')
  const [examKey, setExamKey] = useState(null)
  const [branchSubject, setBranchSubject] = useState(null)
  const [addingBranch, setAddingBranch] = useState(false)
  const [branchKey, setBranchKey] = useState(null)
  const [studySubject, setStudySubject] = useState(null)
  const [examSubject, setExamSubject] = useState(null)
  const entries = useMemo(() => combineStudyEntries(dailyLogs, mockExams, branchExams), [dailyLogs, mockExams, branchExams])
  const isDaily = period === 1
  const rangeEnd = isDaily ? selectedDate : today
  const range = useMemo(() => studyWindow(entries, rangeEnd, period), [entries, rangeEnd, period])
  const logsInRange = useMemo(() => studyWindow(dailyLogs, rangeEnd, period), [dailyLogs, rangeEnd, period])
  const summary = totals(range)
  const dailyRows = useMemo(() => Array.from({ length: period }, (_, index) => {
    const date = offsetStudyDate(rangeEnd, index + 1 - period)
    const records = range.filter(item => item.study_date === date)
    return { key: date, date, label: dateLabel(date), records, ...totals(records), accuracy: accuracy(records), estimated: records.some(item => item.estimatedDuration && item.duration_minutes > 0) }
  }), [rangeEnd, period, range])
  const day = dailyRows.find(row => row.key === selectedDate) || dailyRows.at(-1)
  const { series, latestType } = useMemo(() => recentExamSeries(mockExams), [mockExams])
  const examTypes = [...series.keys()]
  const type = series.has(examType) ? examType : latestType
  const examRows = (series.get(type) || []).map(row => {
    const exam = mockExams.find(item => item.id === row.id)
    const duration = mockExamMinutes(exam)
    return { ...totals(row.subjects), key: row.id, date: row.date, label: dateLabel(row.date), net: row.totalNet, name: row.examName, minutes: duration.minutes, estimated: duration.estimated }
  })
  const chosenExam = examRows.find(row => row.key === examKey) || examRows.at(-1)
  const selectedExams = mockExams.filter(exam => exam.exam_type === type)
  const examSubjects = buildSubjectPerformance(selectedExams)
  const examLesson = examSubjects.find(row => row.subject === examSubject) || examSubjects[0]
  const recordedSubjects = branchExams.map(exam => exam.subject).filter(Boolean)
  const branchSubjects = [...new Set([...curriculumBranchSubjects(catalog), ...recordedSubjects])]
  const selectedBranch = branchSubjects.includes(branchSubject) ? branchSubject : recordedSubjects[0] || branchSubjects[0]
  const branchRows = branchExams.filter(exam => exam.subject === selectedBranch).map(exam => {
    const duration = branchExamMinutes(exam)
    const counts = [exam.correct, exam.incorrect, exam.empty].some(value => value != null) ? totals([exam]) : {}
    return { ...counts, key: exam.id, date: exam.exam_date, label: dateLabel(exam.exam_date), net: resolveBranchExamNet(exam), topic: exam.topic, name: exam.topic || exam.subject, minutes: duration.minutes, estimated: duration.estimated }
  }).filter(row => row.net != null).sort((a, b) => a.date.localeCompare(b.date))
  const chosenBranch = branchRows.find(row => row.key === branchKey) || branchRows.at(-1)
  const accuracyRows = dailyRows.filter(row => row.accuracy != null)
  const subjectRows = subjectBreakdown(range).filter(row => row.solved > 0 || row.minutes > 0).map(row => ({ ...row, estimated: range.some(item => String(item.subject || subjectOf(item.topic) || 'Genel').trim() === row.subject && item.estimatedDuration && item.duration_minutes > 0) }))
  const lesson = subjectRows.find(row => row.subject === studySubject) || subjectRows[0]
  const accurate = accuracy(range)
  const dailySummary = totals(logsInRange)
  const estimated = dailyRows.some(row => row.estimated)
  const changePeriod = value => { setPeriod(value); if (selectedDate < offsetStudyDate(today, 1 - value)) setSelectedDate(today) }
  const dailyTab = tab === 'study' || tab === 'answers'
  const hasDailyData = tab === 'answers' ? summary.solved > 0 : range.length > 0
  const selectHistoryDay = key => {
    setSelectedDate(key)
    dayDetailRef.current?.scrollIntoView({ block: 'nearest' })
  }
  return <div className="analysis-page">
    <header className="analysis-head">
      <h1>Analiz</h1>
      {actions}
    </header>
    <AnalysisTabs tab={tab} onChange={setTab} />
    {tab === 'comparison' && <ComparisonView entries={entries} mockExams={mockExams} today={today} />}
    {tab === 'topics' && <TopicNeedsView dailyLogs={dailyLogs} branchExams={branchExams} catalog={catalog} today={today} />}
    {dailyTab && <section className="cd-section cd-analysis-card">
      <ChartHeader
        title={tab === 'study' ? 'Çalışma ritmi' : 'Soru dağılımı'}
        detail={!isDaily && `${dailyRows[0].label} – ${dailyRows.at(-1).label}`}
      >
        <Segmented label="Tarih aralığı" choices={[[1, 'Günlük'], [7, 'Haftalık'], [30, 'Aylık']]} value={period} onChange={changePeriod} />
      </ChartHeader>
      {isDaily && <div className="cd-selection-heading">
        <div aria-live="polite"><small>{day.date === today ? 'Bugün' : 'Seçili gün'}</small><h3>{fullDate(day.date)}</h3></div>
        <div className="cd-selection-arrows">
          <button type="button" aria-label="Önceki gün" onClick={() => setSelectedDate(offsetStudyDate(day.date, -1))}><ChevronLeft size={19} /></button>
          <button type="button" aria-label="Sonraki gün" disabled={day.date >= today} onClick={() => setSelectedDate(offsetStudyDate(day.date, 1))}><ChevronRight size={19} /></button>
        </div>
      </div>}
      {hasDailyData ? <>
        {!isDaily && <>
          {tab === 'study' ? (
            <StudyMetrics summary={summary} estimated={estimated} accurate={accurate} metric={metric} onChange={setMetric} />
          ) : (
            <div className="cd-period-answers">
              <strong>{number(summary.solved)} soru</strong>
              <AnswerResults result={summary} net={dailySummary.solved ? calcNet(dailySummary.correct, dailySummary.incorrect) : null} netTitle="Günlük net" />
            </div>
          )}
          {tab === 'study' && metric === 'accuracy' ? (
            accuracyRows.length
              ? <Timeline rows={accuracyRows} kind="accuracy" selected={day.key} onSelect={setSelectedDate} />
              : <p>Bu dönemde isabet oranını hesaplamak için işaretlenmiş soru yok.</p>
          ) : (
            <Timeline rows={dailyRows} kind={tab} metric={metric} selected={day.key} onSelect={setSelectedDate} />
          )}
        </>}
        <DayDetail row={day} rows={dailyRows} onSelect={setSelectedDate} today={today} dailyLogs={dailyLogs} mockExams={mockExams} branchExams={branchExams} detailRef={dayDetailRef} />
        {!isDaily && <DayList rows={dailyRows} selected={day.key} onSelect={selectHistoryDay} today={today} />}
      </> : (
        <AnalysisEmpty
          icon={tab}
          action={actions && <Link to="/gunluk-takip">Çalışma kaydet <ChevronRight size={16} /></Link>}
        >
          {isDaily ? 'Bu tarihte' : `Son ${period} günde`} {tab === 'study' ? 'çalışma' : 'soru'} kaydı yok.
        </AnalysisEmpty>
      )}
    </section>}
    {tab === 'exams' && <>
      <section className="cd-section cd-analysis-card">
        <ChartHeader title={`${type || 'Genel deneme'} net gelişimi`} readout={chosenExam && netLabel(examRows.at(-1).net)} detail={chosenExam && `Son ${examRows.length} deneme`}>
          {examTypes.length > 1 && <Segmented label="Deneme türü" choices={examTypes.map(value => [value, value])} value={type} onChange={value => { setExamType(value); setExamKey(null); setExamSubject(null) }} />}
        </ChartHeader>
        {chosenExam ? <>
          <Timeline rows={examRows} kind="net" selected={chosenExam.key} onSelect={setExamKey} />
          <ExamDetail row={chosenExam} rows={examRows} onSelect={setExamKey} exam={selectedExams.find(exam => exam.id === chosenExam.key)} />
        </> : <AnalysisEmpty icon="exams">Henüz genel deneme sonucu yok.</AnalysisEmpty>}
      </section>
      {examLesson && <SubjectChart key={type} title={`Derslere göre ${type} net ortalamaları`} rows={examSubjects} selected={examLesson.subject} onSelect={setExamSubject} exams>
        <ExamSubjectDetail lesson={examLesson} exams={selectedExams} type={type} />
      </SubjectChart>}
    </>}
    {tab === 'branch' && <section className="cd-section cd-analysis-card">
      <ChartHeader title="Branş denemesi net grafiği" readout={chosenBranch && netLabel(branchRows.at(-1).net)} detail={chosenBranch && `${branchRows.length} ${selectedBranch || ''} denemesi`} />
      <div className="analysis-branch-controls">
        <label className="cd-branch-select">Ders<select value={selectedBranch || ''} onChange={event => { setBranchSubject(event.target.value); setBranchKey(null) }}>
          {branchSubjects.map(value => <option key={value} value={value}>{value}</option>)}
        </select></label>
        {reloadExams && <button type="button" className="cd-text-button" onClick={() => setAddingBranch(true)}><Plus size={18} />Deneme ekle</button>}
      </div>
      {addingBranch && <Modal open onClose={() => setAddingBranch(false)} title="Branş denemesi sonucu" maxWidth="max-w-2xl">
        <AddExamForm bare defaultProgram={catalog.program} initialSubject={selectedBranch} onAdded={subject => {
          setBranchSubject(subject)
          setBranchKey(null)
          setAddingBranch(false)
          reloadExams()
        }} />
      </Modal>}
      {chosenBranch ? <>
        <Timeline rows={branchRows} kind="net" selected={chosenBranch.key} onSelect={setBranchKey} />
        <ExamDetail row={chosenBranch} rows={branchRows} onSelect={setBranchKey} exam={branchExams.find(exam => exam.id === chosenBranch.key)} branch />
        <div className="cd-branch-list">{[...branchRows].reverse().map(row => <button type="button" className="cd-list-line cd-exam-row" key={row.key} aria-pressed={row.key === chosenBranch.key} onClick={() => setBranchKey(row.key)}>
          <span><strong>{row.name}</strong><small>{row.label}</small></span><b>{netLabel(row.net)}</b><ChevronRight size={15} />
        </button>)}</div>
      </> : <AnalysisEmpty icon="branch">{selectedBranch} için henüz branş denemesi sonucu yok.</AnalysisEmpty>}
    </section>}
    {tab === 'answers' && !isDaily && hasDailyData && <section className="cd-section cd-analysis-card">
      <ChartHeader title="İsabet gelişimi" readout={accuracyRows.length ? `%${accuracyRows.at(-1).accuracy}` : '—'} />
      {accuracyRows.length ? <>
        <Timeline rows={accuracyRows} kind="accuracy" compact selected={day.key} onSelect={setSelectedDate} />
        <div className="cd-chart-selection"><h3>{fullDate(day.date)}</h3><DetailMetrics items={[["İsabet", day.accuracy == null ? '—' : `%${day.accuracy}`], ['İşaretlenen', number(day.correct + day.incorrect)], ['Doğru', number(day.correct)]]} /></div>
      </> : <p>Bu aralıkta işaretlenmiş soru sonucu yok.</p>}
    </section>}
    {tab === 'answers' && hasDailyData && lesson && <SubjectChart title="Derslere göre soru dağılımı" rows={subjectRows} selected={lesson.subject} onSelect={setStudySubject}>
      <StudySubjectDetail lesson={lesson} dailyRows={dailyRows} />
    </SubjectChart>}
  </div>
}
