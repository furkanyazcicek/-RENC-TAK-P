import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, ClipboardList } from 'lucide-react'
import { Button, EmptyState } from '../ui'
import { formatNumber, splitBySource } from '../../lib/insights'
import { splitSubjectTopic } from '../../lib/subjectSplit'
import { chartStep, lessonActivity, recentExamSeries, studyDays } from '../../lib/studentHomeStats'

const VIEWS = [
  { value: 'study', label: 'Çalışma ritmi' },
  { value: 'exams', label: 'Denemeler' },
  { value: 'subjects', label: 'Dersler' },
]
const METRICS = [{ value: 'minutes', label: 'Süre' }, { value: 'answers', label: 'Soru' }]
const PERIODS = [{ value: 7, label: '7 gün' }, { value: 30, label: '30 gün' }]
const SUBJECT_METRICS = [{ value: 'answers', label: 'Soru sayısı' }, { value: 'accuracy', label: 'Doğruluk' }]
const weekdays = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: 'UTC' })
const dateShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dateLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' })
const dateAtNoon = (date) => new Date(`${date}T12:00:00Z`)

function duration(minutes) {
  const rounded = Math.round(minutes)
  if (rounded < 60) return `${formatNumber(rounded, 0)} dk`
  const hours = `${formatNumber(Math.floor(rounded / 60), 0)} sa`
  return rounded % 60 ? `${hours} ${rounded % 60} dk` : hours
}

function Segmented({ label, items, value, onChange, className = '' }) {
  return (
    <div className={`study-segmented ${className}`} role="group" aria-label={label}>
      {items.map((item) => (
        <button key={item.value} type="button" aria-pressed={value === item.value} onClick={() => onChange(item.value)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}

function ChartHeading({ title, subtitle, children }) {
  return (
    <div className="study-chart-heading">
      <div><h3>{title}</h3><p>{subtitle}</p></div>
      {children && <div className="study-chart-tools">{children}</div>}
    </div>
  )
}

function Readout({ value, label }) {
  return <p className="study-readout"><strong>{value}</strong><span>{label}</span></p>
}

function Selection({ label, title, summary, children }) {
  return (
    <section className="study-selection" aria-label={label}>
      <div aria-live="polite" aria-atomic="true">
        <p>{label}</p><h4>{title}</h4>{summary}
      </div>
      <div className="study-selection-details">{children}</div>
    </section>
  )
}

function Pair({ first, second }) {
  return (
    <dl className="study-pair">
      {[first, second].map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}

function navigateSelection(event, items, select) {
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
  if (!step) return
  const buttons = [...event.currentTarget.querySelectorAll('button')]
  const current = buttons.indexOf(event.target.closest('button'))
  const next = buttons[current + step]
  if (current < 0 || !next) return
  event.preventDefault()
  select(items[current + step].key)
  next.focus()
}

function Plot({ points, selected, select, labels, kind, ticks, baseline }) {
  const min = ticks[0]
  const max = ticks.at(-1)
  const position = (value) => 100 * (value - min) / (max - min)
  const pointLine = points.map((point, index) =>
    `${100 * (index + 0.5) / points.length},${100 - position(point.value)}`
  ).join(' ')
  return (
    <div className={`study-plot study-plot--${kind}`}>
      <div className="study-gridlines" aria-hidden="true">
        {[...ticks].reverse().map((value) => <div key={value}><span>{formatNumber(value)}</span></div>)}
      </div>
      {kind === 'line' && (
        <svg className="study-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {baseline != null && <line x1="0" x2="100" y1={100 - position(baseline)} y2={100 - position(baseline)} />}
          <polyline points={pointLine} />
        </svg>
      )}
      <div
        className="study-plot-controls" role="group" aria-label={labels}
        onKeyDown={(event) => navigateSelection(event, points, select)}
      >
        {points.map((point) => (
          <button
            key={point.key} type="button" aria-pressed={point.key === selected}
            aria-label={`${point.label}, ${point.formatted}`}
            style={{ '--point-value': `${position(point.value)}%` }}
            onClick={() => select(point.key)}
          >
            <span className="study-plot-track" aria-hidden="true">
              <i className={`study-mark study-mark--${kind}`} />
              {kind === 'bar' && point.key === selected && <span className="study-bar-value">{point.formatted}</span>}
            </span>
            <span className="study-plot-label" aria-hidden="true">{point.short}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ActivityEmpty({ icon, title, description, to, action }) {
  return (
    <EmptyState compact className="study-empty" icon={icon} title={title} description={description}
      action={<Button as={Link} to={to} variant="secondary" size="sm" iconRight={ArrowRight}>{action}</Button>} />
  )
}

function StudyRhythm({ entries, todayKey }) {
  const [metric, setMetric] = useState('minutes')
  const [selectedKey, setSelectedKey] = useState(null)
  const days = useMemo(() => studyDays(entries, todayKey), [entries, todayKey])
  const day = days.find(({ date }) => date === selectedKey) ?? days.at(-1)
  const isTime = metric === 'minutes'
  const format = isTime ? duration : (value) => `${formatNumber(value, 0)} soru`
  const points = days.map(({ date, minutes, correct, incorrect }) => {
    const value = isTime ? minutes : correct + incorrect
    return { key: date, label: dateLong.format(dateAtNoon(date)), short: weekdays.format(dateAtNoon(date)), value, formatted: format(value) }
  })
  const total = points.reduce((sum, point) => sum + point.value, 0)
  const step = chartStep(Math.max(...points.map(({ value }) => value)) / 4)
  const ticks = [0, step, step * 2, step * 3, step * 4]
  const weekSource = splitBySource(days.flatMap(({ records }) => records))
  const examAnswers = weekSource.exams.correct + weekSource.exams.incorrect

  return (
    <>
      <ChartHeading title="Son 7 gün" subtitle={`${dateShort.format(dateAtNoon(days[0].date))} – ${dateShort.format(dateAtNoon(todayKey))}`}>
        <Segmented label="Çalışma ölçüsü" items={METRICS} value={metric} onChange={setMetric} />
      </ChartHeading>
      {!days.some(({ records }) => records.length) ? (
        <ActivityEmpty icon={BarChart3} title="Bu hafta çalışma kaydın yok" description="Eklediğin çalışmaların süre ve soru sayıları burada görünür." to="/gunluk-takip" action="Çalışma kaydet" />
      ) : (
        <>
          <Readout value={format(total)} label={isTime ? 'Toplam çalışma süresi' : 'Toplam cevaplanan soru'} />
          <Plot points={points} selected={day.date} select={setSelectedKey} kind="bar" labels="Çalışma günü seç" ticks={ticks} />
          <p className="study-chart-note">Bir gün seçerek kayıtlarını incele.
            {isTime && weekSource.exams.minutes > 0 && ` Denemeler ${duration(weekSource.exams.minutes)} katkı sağladı.`}
            {isTime && weekSource.hasEstimatedDuration && ' Süresi girilmemiş denemelerde standart sınav süresi kullanıldı.'}
            {!isTime && examAnswers > 0 && ` Denemelerden ${formatNumber(examAnswers, 0)} cevap dahil.`}
          </p>
          <Selection label="Seçili gün" title={dateLong.format(dateAtNoon(day.date))} summary={
            <Pair first={['Çalışma süresi', duration(day.minutes)]} second={['Cevaplanan soru', formatNumber(day.correct + day.incorrect, 0)]} />
          }>
            {day.records.length ? (
              <>
                <ul>
                  {day.records.slice(0, 4).map((record, index) => {
                    const { subject, topic } = splitSubjectTopic(record.topic)
                    const estimated = record.estimatedDuration && record.duration_minutes > 0
                    return (
                      <li key={record.id ?? index}>
                        <strong>{subject === topic ? subject : `${subject} · ${topic}`}</strong>
                        <span>{estimated ? 'Yaklaşık ' : ''}{duration(record.duration_minutes || 0)} · {formatNumber((record.correct || 0) + (record.incorrect || 0), 0)} cevap{record.source === 'exam' ? ' · Deneme' : ''}</span>
                      </li>
                    )
                  })}
                </ul>
                {day.records.length > 4 && <p className="study-more">+{day.records.length - 4} kayıt</p>}
                <Link className="study-text-link" to="/gunluk-takip">Günlük Takip <ArrowRight aria-hidden="true" /></Link>
              </>
            ) : <p>Bu gün için çalışma kaydı yok.</p>}
          </Selection>
        </>
      )}
    </>
  )
}

function ExamProgress({ exams }) {
  const { series, latestType } = useMemo(() => recentExamSeries(exams), [exams])
  const [selectedType, setSelectedType] = useState(null)
  const [selectedKey, setSelectedKey] = useState(null)
  const [compareFirst, setCompareFirst] = useState(false)
  if (!latestType) {
    return <ActivityEmpty icon={ClipboardList} title="Henüz neti olan bir genel denemen yok" description="İlk genel denemeni kaydettiğinde ders netlerin burada görünür." to="/analiz/denemeler" action="Denemelere git" />
  }

  const type = series.has(selectedType) ? selectedType : latestType
  const rows = series.get(type)
  const exam = rows.find(({ id }) => id === selectedKey) ?? rows.at(-1)
  const previous = compareFirst ? rows[0] : rows[rows.indexOf(exam) - 1]
  const delta = previous ? Math.round((exam.totalNet - previous.totalNet) * 100) / 100 : null
  const values = rows.map(({ totalNet }) => totalNet)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = chartStep(Math.max(max - min, 4) / 3)
  const bottom = Math.floor(min / step) * step - step
  const top = Math.ceil(max / step) * step + step
  const ticks = Array.from({ length: 1 + Math.round((top - bottom) / step) }, (_, index) => bottom + step * index)
  const points = rows.map(({ id, date, examName, totalNet }) => ({
    key: id, label: `${dateShort.format(dateAtNoon(date))}${examName ? `, ${examName}` : ''}`,
    short: dateShort.format(dateAtNoon(date)), value: totalNet, formatted: `${formatNumber(totalNet)} net`,
  }))
  const typeChoices = [...series.keys()].map((value) => ({ value, label: value }))

  return (
    <>
      <ChartHeading title={`${type} net gelişimi`} subtitle={`Son ${rows.length} genel deneme`}>
        {typeChoices.length > 1 && <Segmented label="Sınav türü" items={typeChoices} value={type} onChange={setSelectedType} />}
        {rows.length > 1 && (
          <label className="study-compare"><input type="checkbox" checked={compareFirst} onChange={(event) => setCompareFirst(event.target.checked)} />İlk denemeyle karşılaştır</label>
        )}
      </ChartHeading>
      <Readout value={`${formatNumber(exam.totalNet)} net`} label={`${dateShort.format(dateAtNoon(exam.date))} · Seçili deneme`} />
      <Plot points={points} selected={exam.id} select={setSelectedKey} kind="line" labels="Genel deneme seç" ticks={ticks}
        baseline={compareFirst && rows.length > 1 ? rows[0].totalNet : null} />
      <p className="study-chart-note">
        {compareFirst && rows.length > 1 ? 'Kesikli çizgi, grafikteki ilk denemenin netini gösterir.' : 'Ders dökümü için grafikten bir deneme seç.'}
      </p>
      <Selection label="Seçili deneme" title={exam.examName || `${dateShort.format(dateAtNoon(exam.date))} · ${type}`} summary={
        delta != null && <p className="study-delta">{delta > 0 ? '+' : ''}{formatNumber(delta)} net · {compareFirst ? 'grafikteki ilk denemeye' : 'önceki denemeye'} göre</p>
      }>
        <ul className="study-exam-details">
          {exam.subjects.map((subject, index) => <li key={`${subject.subject}-${index}`}><strong>{subject.subject}</strong><span>{formatNumber(subject.net)} net</span></li>)}
        </ul>
        <Link className="study-text-link" to="/analiz/denemeler">Denemelere git <ArrowRight aria-hidden="true" /></Link>
      </Selection>
    </>
  )
}

function SubjectActivity({ entries, todayKey }) {
  const [period, setPeriod] = useState(7)
  const [metric, setMetric] = useState('answers')
  const [selectedKey, setSelectedKey] = useState(null)
  const scrollRef = useRef(null)
  const all = useMemo(() => lessonActivity(entries, todayKey, period), [entries, todayKey, period])
  const selected = all.find(({ subject }) => subject === selectedKey) ?? all[0]
  const isCount = metric === 'answers'
  const allAnswered = all.reduce((sum, row) => sum + row.answered, 0)
  const allCorrect = all.reduce((sum, row) => sum + row.correct, 0)
  const max = isCount ? all[0]?.answered || 1 : 100
  const points = all.map((row) => ({
    key: row.subject, row, value: isCount ? row.answered : row.accuracy,
    label: isCount ? `${formatNumber(row.answered, 0)} soru` : `%${formatNumber(row.accuracy, 0)}`,
  }))

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [period])

  return (
    <>
      <ChartHeading title="Derslere göre çalışma" subtitle="Günlük çalışmalar ve denemeler">
        <Segmented label="Derslerin zaman aralığı" items={PERIODS} value={period} onChange={setPeriod} />
        <Segmented label="Ders ölçüsü" items={SUBJECT_METRICS} value={metric} onChange={setMetric} />
      </ChartHeading>
      {!selected ? (
        <ActivityEmpty icon={BarChart3} title="Bu aralıkta cevaplanan soru yok" description="Soru sonuçlarını kaydettiğinde derslere göre dağılımı inceleyebilirsin." to="/gunluk-takip" action="Günlük Takip’e git" />
      ) : (
        <>
          <Readout value={isCount ? `${formatNumber(allAnswered, 0)} soru` : `%${formatNumber(Math.round(allCorrect / allAnswered * 100), 0)}`}
            label={isCount ? 'Toplam cevaplanan' : 'Genel doğruluk'} />
          <div className="study-subjects" ref={scrollRef} role="group" aria-label="Ders seç"
            onKeyDown={(event) => navigateSelection(event, points, setSelectedKey)}>
            {points.map(({ key, row, value, label }) => (
              <button key={key} type="button" aria-pressed={key === selected.subject}
                aria-label={`${key}, ${label}`} onClick={() => setSelectedKey(key)} style={{ '--point-value': `${value / max * 100}%` }}>
                <span>{key}</span><i aria-hidden="true" /><strong>{label}</strong>
              </button>
            ))}
          </div>
          <p className="study-chart-note">{isCount ? `Çubuk ölçeği 0–${formatNumber(max, 0)} soru.` : 'Doğru sayısı, cevaplanan sorulara bölünür. Boşlar hesaba katılmaz.'}</p>
          <Selection label="Seçili ders" title={selected.subject} summary={
            <Pair first={['Cevaplanan', `${formatNumber(selected.answered, 0)} soru`]} second={['Doğruluk', `%${formatNumber(selected.accuracy, 0)}`]} />
          }>
            <ul>
              {selected.topics.length > 0 && <li><strong>Son çalışılan konular</strong><span>{selected.topics.join(', ')}</span></li>}
              <li><strong>Soru dökümü</strong><span>{formatNumber(selected.correct, 0)} doğru · {formatNumber(selected.incorrect, 0)} yanlış</span></li>
            </ul>
            <Link className="study-text-link" to="/analiz">Analizde incele <ArrowRight aria-hidden="true" /></Link>
          </Selection>
        </>
      )}
    </>
  )
}

export default function StudentActivity({ entries, exams, todayKey, studyUnavailable, examsUnavailable, onRetry }) {
  const [view, setView] = useState('study')
  const unavailable = view === 'exams' ? examsUnavailable : studyUnavailable

  return (
    <section className="student-activity" aria-label="Çalışma özeti">
      <h2 className="sr-only">Çalışma özeti</h2>
      <Segmented label="Grafik görünümü" items={VIEWS} value={view} onChange={setView} className="study-view-picker" />
      {unavailable ? (
        <div className="study-data-error" role="status">
          <p><strong>Bu grafik için gereken kayıtlar yüklenemedi.</strong></p>
          <Button variant="secondary" size="sm" onClick={onRetry}>Yeniden dene</Button>
        </div>
      ) : (
        <>
          <div hidden={view !== 'study'}><StudyRhythm entries={entries} todayKey={todayKey} /></div>
          <div hidden={view !== 'exams'}><ExamProgress exams={exams} /></div>
          <div hidden={view !== 'subjects'}><SubjectActivity entries={entries} todayKey={todayKey} /></div>
        </>
      )}
    </section>
  )
}
