import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnalysisEmpty, AnalysisView, displayStudyMinutes } from './community/CommunityStudyPanels'
import { readAllRows } from '../lib/readAllRows'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft } from 'lucide-react'
import AnalysisIcon from '../components/study/AnalysisIcon'

import StudyTimeChart from '../components/StudyTimeChart'
import MockExamTrendChart from '../components/MockExamTrendChart'
import BranchExamNetChart from '../components/BranchExamNetChart'
import { formatBranchExamResult } from '../lib/examHelpers'
import TopicBarChart from '../components/TopicBarChart'
import TrendLineChart from '../components/TrendLineChart'
import QuestionDistributionChart from '../components/QuestionDistributionChart'
import TopicProgressTable from '../components/TopicProgressTable'
import TopicHierarchyAccordion from '../components/TopicHierarchyAccordion'
import SubjectNetTable from '../components/SubjectNetTable'
import DateFilterControl from '../components/DateFilterControl'
import DependentSubjectTopicSelect from '../components/DependentSubjectTopicSelect'
import ExamTypeTabs from '../components/ExamTypeTabs'
import DailyLogsList from '../components/DailyLogsList'

import { AppShell, Badge, Button, Modal, PageLoader, TimeRangeTabs } from '../components/ui'
import {
  ActivityStrip,
  MetricTile,
  Panel,
} from '../components/dashboard'

import {
  buildDailyAccuracyTrend,
  buildNetTrend,
  buildSubjectDistribution,
  buildSubjectTopicHierarchy,
  buildTopicStats,
  buildCurriculumTopicOptions,
  resolveCurriculumExamTypes,
} from '../lib/topicHelpers'
import { buildSubjectPerformance } from '../lib/examHelpers'
import {
  buildAnalyticsCaptureData,
  isProductCapture,
} from '../lib/productCapture'
import {
  accuracy,
  combineStudyEntries,
  lastNDays,
  splitBySource,
  studyStreak,
  subjectBreakdown,
  totals,
} from '../lib/insights'

function panelIcon(name) {
  return function PanelIcon() {
    return <AnalysisIcon name={name} />
  }
}

const TimerIcon = panelIcon('timer')
const AnswerIcon = panelIcon('correct')
const TargetIcon = panelIcon('target')
const ExamIcon = panelIcon('exams')
const StreakIcon = panelIcon('streak')
const TrendIcon = panelIcon('trend')
const DistributionIcon = panelIcon('distribution')
const TopicIcon = panelIcon('topics')
const DetailIcon = panelIcon('inspect')
const BranchIcon = panelIcon('branch')
const SubjectIcon = panelIcon('subjects')
const CalendarIcon = panelIcon('calendar')

function AnalysisHighlights({ subject, split }) {
  const { exams, hasEstimatedDuration } = split
  const contributions = []
  if (exams.minutes > 0) contributions.push(`${hasEstimatedDuration ? '≈ ' : ''}${displayStudyMinutes(exams.minutes)}`)
  if (exams.solved > 0) contributions.push(`${exams.solved} soru`)
  if (!subject?.solved && !contributions.length) return null
  return (
    <section className="analysis-insights" aria-label="Öne çıkanlar">
      {subject?.solved > 0 && (
        <div>
          <AnalysisIcon name="subjects" size={30} />
          <span>En çok soru</span>
          <strong>{subject.subject} · {subject.solved} soru</strong>
        </div>
      )}
      {contributions.length > 0 && (
        <div>
          <AnalysisIcon name="exams" size={30} />
          <span>Denemelerin payı</span>
          <strong>{contributions.join(' · ')}</strong>
        </div>
      )}
      {hasEstimatedDuration && <p>≈ Süresi girilmeyen denemeler için standart sınav süresi kullanıldı.</p>}
    </section>
  )
}

const ANALYTICS_RANGES = [
  { value: 'day', label: 'Günlük', description: 'Bugünün verileri', days: 1 },
  { value: 'week', label: 'Haftalık', description: 'Son 7 gün', days: 7 },
  { value: 'month', label: 'Aylık', description: 'Son 30 gün', days: 30 },
  { value: 'year', label: 'Yıllık', description: 'Son 12 ay', days: 365 },
]

function parseAnalyticsDate(value) {
  if (!value) return null
  const text = String(value)
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T12:00:00`) : new Date(text)
  return Number.isNaN(date.getTime()) ? null : date
}

function isWithinRange(value, days) {
  const date = parseAnalyticsDate(value)
  if (!date) return false
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  const start = new Date(today)
  start.setDate(start.getDate() - (days - 1))
  start.setHours(0, 0, 0, 0)
  return date >= start && date <= today
}

/**
 * Analiz — grafiklerin ve tabloların tamamı.
 *
 * Bu sayfa eskiden "Profil & Analiz" adıyla açılış sayfasıydı; öğrenci
 * daha giriş yapar yapmaz on beş grafiğin içine düşüyordu. Artık açılış
 * /anasayfa'da; buraya isteyerek gelinir. Karşılığında:
 *
 *   - AI Koç kartı Anasayfa'ya taşındı (öneri günlük iş, analiz değil).
 *   - Günlük kayıt formu Çalışmalarım ekranında.
 *
 * Burada kalan tek şey okumaktır: ne oldu, nasıl gidiyor, nerede zayıfım.
 */
export default function Analytics() {
  const { user } = useAuth()
  const captureMode = isProductCapture()
  const [searchParams] = useSearchParams()
  const [loadError, setLoadError] = useState(false)
  const [librarySubjects, setLibrarySubjects] = useState([])
  const [libraryTopics, setLibraryTopics] = useState([])
  const [dailyLogs, setDailyLogs] = useState([])
  const [mockExams, setMockExams] = useState([]) // genel denemeler (LGS/TYT/AYT/KPSS)
  const [branchExams, setBranchExams] = useState([]) // branş denemeleri (`exams` tablosu)
  const [loading, setLoading] = useState(true)

  // 1) Çalışma süresi sütununa tıklanınca o günün detayı
  const [selectedDay, setSelectedDay] = useState(null)
  // 2) Soru dağılımı için tarih filtresi (null = tüm zamanlar)
  const [distributionDate, setDistributionDate] = useState(null)
  // 3) Deneme türü sekmesi — türler asla aynı grafikte karışmaz
  const [examType, setExamType] = useState(null)
  // 4) Üst metrik kartlarına tıklanınca açılan detay modalı
  const [detailModal, setDetailModal] = useState(null)
  // 5) Gelişim grafiği için bağımlı Ders/Konu filtresi
  const [trendSubject, setTrendSubject] = useState(null)
  const [trendTopic, setTrendTopic] = useState(null)
  // 6) Sayfanın tamamını süzen zaman aralığı — varsayılan mevcut haftalık görünüm.
  const [timeRange, setTimeRange] = useState('week')

  const loadData = useCallback(async () => {
    if (captureMode) {
      const captureData = buildAnalyticsCaptureData()
      setDailyLogs(captureData.dailyLogs)
      setMockExams(captureData.mockExams)
      setBranchExams(captureData.branchExams)
      setLoading(false)
      return
    }
    if (!user) return
    setLoadError(false)
    const [logsRes, mockRes, branchRes, subjectsRes, topicsRes] = await Promise.all([
      readAllRows(() => supabase
        .from('daily_logs')
        .select('*')
        .eq('student_id', user.id)
        .order('study_date', { ascending: false }).order('id')),
      readAllRows(() => supabase
        .from('mock_exams')
        .select('*, mock_exam_subjects(*)')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }).order('id')),
      readAllRows(() => supabase
        .from('exams')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false }).order('id')),
      readAllRows(() => supabase.from('library_subjects').select('id, name, exam_type').order('id')),
      readAllRows(() => supabase.from('library_topics').select('id, name, subject_id').order('id')),
    ])
    setLoadError(Boolean(logsRes.error || mockRes.error || branchRes.error))
    setLibrarySubjects(subjectsRes.data ?? [])
    setLibraryTopics(topicsRes.data ?? [])
    setDailyLogs(logsRes.data ?? [])
    setMockExams(mockRes.data ?? [])
    setBranchExams(branchRes.data ?? [])
    setLoading(false)
  }, [captureMode, user])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Sekme seçilmemişse en son girilen türü varsayılan yap
  useEffect(() => {
    if (examType === null && mockExams.length > 0) setExamType(mockExams[0].exam_type)
  }, [mockExams, examType])

  const activeRange = ANALYTICS_RANGES.find((range) => range.value === timeRange) ?? ANALYTICS_RANGES[1]

  const rangeDailyLogs = useMemo(
    () => dailyLogs.filter((log) => isWithinRange(log.study_date, activeRange.days)),
    [dailyLogs, activeRange.days]
  )

  const rangeMockExams = useMemo(
    () => mockExams.filter((exam) => isWithinRange(exam.exam_date, activeRange.days)),
    [mockExams, activeRange.days]
  )

  const rangeBranchExams = useMemo(
    () => branchExams.filter((exam) => isWithinRange(exam.exam_date ?? exam.created_at, activeRange.days)),
    [branchExams, activeRange.days]
  )

  const examCountsByType = useMemo(() => {
    const counts = {}
    rangeMockExams.forEach((e) => {
      counts[e.exam_type] = (counts[e.exam_type] ?? 0) + 1
    })
    return counts
  }, [rangeMockExams])

  const examsForType = useMemo(
    () => rangeMockExams.filter((e) => e.exam_type === (examType ?? mockExams[0]?.exam_type)),
    [rangeMockExams, mockExams, examType]
  )

  const selectedDayLogs = useMemo(
    () => rangeDailyLogs.filter((l) => l.study_date === selectedDay),
    [rangeDailyLogs, selectedDay]
  )

  const distributionLogs = useMemo(
    () => (distributionDate ? rangeDailyLogs.filter((l) => l.study_date === distributionDate) : rangeDailyLogs),
    [rangeDailyLogs, distributionDate]
  )
  const subjectDistribution = useMemo(
    () => buildSubjectDistribution(distributionLogs),
    [distributionLogs]
  )

  const hierarchy = useMemo(() => buildSubjectTopicHierarchy(rangeDailyLogs), [rangeDailyLogs])

  const filteredTrend = useMemo(
    () => buildNetTrend(rangeDailyLogs, trendSubject, trendTopic),
    [rangeDailyLogs, trendSubject, trendTopic]
  )

  /* ---- Özet ve içgörü hesapları ---- */
  /* Denemeler de çalışmadır: deneme soruları ve süreleri artık günlük
     istatistiklere katılır. Denemeleri günlük kayıt biçimine çeviren tek
     yer lib/insights.js; burada yalnızca birleştirip veriyoruz. */
  const studyEntries = useMemo(
    () => combineStudyEntries(rangeDailyLogs, rangeMockExams, rangeBranchExams),
    [rangeDailyLogs, rangeMockExams, rangeBranchExams]
  )
  const sourceSplit = useMemo(() => splitBySource(studyEntries), [studyEntries])

  const rangeDays = useMemo(
    () => lastNDays(studyEntries, activeRange.days),
    [studyEntries, activeRange.days]
  )
  const activityDays = useMemo(() => {
    if (timeRange !== 'year') return rangeDays
    const buckets = []
    const today = new Date()
    for (let offset = 11; offset >= 0; offset -= 1) {
      const month = new Date(today.getFullYear(), today.getMonth() - offset, 1)
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      const monthTotals = totals(studyEntries.filter((entry) => entry.study_date?.startsWith(key)))
      buckets.push({
        date: key,
        label: month.toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' }),
        minutes: monthTotals.minutes,
        solved: monthTotals.solved,
        correct: monthTotals.correct,
        incorrect: monthTotals.incorrect,
      })
    }
    return buckets
  }, [rangeDays, studyEntries, timeRange])
  const streak = useMemo(() => studyStreak(studyEntries), [studyEntries])
  const overall = useMemo(() => totals(studyEntries), [studyEntries])
  const overallAccuracy = useMemo(() => accuracy(studyEntries), [studyEntries])
  const rangeSubjects = useMemo(() => subjectBreakdown(studyEntries), [studyEntries])
  // Süre grafiği de denemeleri kapsar — yoksa üstteki "Toplam Çalışma"
  // kartıyla altındaki grafik farklı iki rakam gösterirdi.
  const studyByDay = useMemo(() => {
    const map = {}
    studyEntries.forEach((l) => {
      map[l.study_date] = (map[l.study_date] ?? 0) + (l.duration_minutes || 0)
    })
    return Object.entries(map)
      .map(([date, minutes]) => ({ date, minutes }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [studyEntries])

  const rangeSolvedBreakdown = useMemo(() => {
    if (timeRange === 'year') {
      return activityDays.map((month) => ({
        date: month.date,
        label: month.label,
        count: month.solved,
      }))
    }
    return rangeDays.map((day) => ({
      date: day.date,
      label: new Date(`${day.date}T12:00:00`).toLocaleDateString('tr-TR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
      count: day.solved,
    }))
  }, [activityDays, rangeDays, timeRange])

  const allExamsSorted = useMemo(() => {
    const branch = rangeBranchExams.map((e) => ({
      id: `exam-${e.id}`,
      type: 'Branş',
      label: e.exam_name || e.topic,
      date: e.exam_date ?? e.created_at,
      detail: formatBranchExamResult(e),
    }))
    const general = rangeMockExams.map((e) => ({
      id: `mock-${e.id}`,
      type: 'Genel',
      label: `${e.exam_type}${e.exam_name ? ' — ' + e.exam_name : ''}`,
      date: e.exam_date,
      detail: `${
        Math.round((e.mock_exam_subjects?.reduce((s, x) => s + Number(x.net || 0), 0) ?? 0) * 100) /
        100
      } net`,
    }))
    return [...branch, ...general].sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [rangeBranchExams, rangeMockExams])

  if (loading) return <PageLoader label="Analizin hazırlanıyor…" />

  if (loadError) return (
    <AppShell title="Analiz">
      <div className="cd-section" role="status">
        <p>Çalışma kayıtların yüklenemedi.</p>
        <Button onClick={loadData}>Yeniden dene</Button>
      </div>
    </AppShell>
  )

  if (searchParams.get('gorunum') !== 'ayrintili') return (
    <AppShell title="Analiz" showPageIntro={false} width="narrow">
      <AnalysisView data={{ dailyLogs, mockExams, branchExams }}
        actions={
          <div className="analysis-actions">
            <Link to="/analiz/denemeler" aria-label="Deneme kaydet">
              <AnalysisIcon name="record" size={24} />
              Deneme kaydet
            </Link>
            <Link to="/analiz?gorunum=ayrintili" aria-label="Ayrıntılı analiz">
              <AnalysisIcon name="trend" size={24} />
              Ayrıntılar
            </Link>
          </div>
        }
        topicOptions={buildCurriculumTopicOptions(librarySubjects, libraryTopics, resolveCurriculumExamTypes(mockExams))}
      />
    </AppShell>
  )

  const lastExamOfType = examsForType[0]
  const lastExamNet = lastExamOfType
    ? Math.round(
        (lastExamOfType.mock_exam_subjects?.reduce((sum, s) => sum + Number(s.net || 0), 0) ?? 0) *
          100
      ) / 100
    : null

  // Bir önceki denemeye göre net değişimi
  const prevExamOfType = examsForType[1]
  const prevExamNet = prevExamOfType
    ? Math.round(
        (prevExamOfType.mock_exam_subjects?.reduce((sum, s) => sum + Number(s.net || 0), 0) ?? 0) *
          100
      ) / 100
    : null
  const netDelta = lastExamNet != null && prevExamNet != null ? lastExamNet - prevExamNet : null

  const subjectPerformance = buildSubjectPerformance(examsForType)
  const topicStats = buildTopicStats(rangeDailyLogs)
  const dailyAccuracyTrend = buildDailyAccuracyTrend(rangeDailyLogs)

  const totalExamCount = rangeBranchExams.length + rangeMockExams.length
  const hasRecords = studyEntries.length > 0 || totalExamCount > 0
  const activeExamType = examType ?? mockExams[0]?.exam_type ?? 'TYT'

  const selectedDayLabel = selectedDay
    ? new Date(selectedDay).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        weekday: 'long',
      })
    : ''

  const netTrendSpark = examsForType
    .slice(0, 8)
    .map((e) => e.mock_exam_subjects?.reduce((s, x) => s + Number(x.net || 0), 0) ?? 0)
    .reverse()

  return (
    <AppShell
      title="Analiz"
      width="default"
      className="analysis-detail"
      showPageIntro={false}
      headerAction={
        <Button as={Link} to="/analiz" variant="ghost" size="sm" icon={ArrowLeft}>Analize dön</Button>
      }
    >
      <header className="analysis-head">
        <h1>Ayrıntılı analiz</h1>
        {hasRecords && <div className="analysis-streak">
          <AnalysisIcon name="streak" size={26} />
          {streak ? `${streak} günlük seri` : 'Seri yok'}
        </div>}
      </header>

      <TimeRangeTabs
        options={ANALYTICS_RANGES}
        value={timeRange}
        onChange={(nextRange) => {
          setTimeRange(nextRange)
          setSelectedDay(null)
          setDistributionDate(null)
          setDetailModal(null)
        }}
      />

      {hasRecords ? <>
        <div className="analysis-detail-metrics">
          <MetricTile
            label="Çalışma süresi"
            value={displayStudyMinutes(overall.minutes)}
            icon={TimerIcon}
            tone="brand"
            trend={rangeDays.map((d) => d.minutes)}
            hint={activeRange.description}
            onClick={() => setDetailModal('study')}
          />
          <MetricTile
            label="Toplam soru"
            value={overall.solved}
            icon={AnswerIcon}
            tone="accent"
            trend={rangeDays.map((d) => d.solved)}
            hint={overallAccuracy == null ? activeRange.description : `%${overallAccuracy} isabet`}
            onClick={() => setDetailModal('solved')}
          />
          <MetricTile
            label={`Son ${activeExamType} neti`}
            value={lastExamNet != null ? lastExamNet.toLocaleString('tr-TR') : '—'}
            icon={TargetIcon}
            tone="success"
            trend={netTrendSpark.length > 1 ? netTrendSpark : null}
            delta={
              netDelta != null && netDelta !== 0
                ? {
                    value: `${netDelta > 0 ? '+' : '−'}${Math.abs(netDelta).toLocaleString('tr-TR')}`,
                    direction: netDelta > 0 ? 'up' : 'down',
                  }
                : null
            }
            hint={netDelta != null ? 'önceki denemeye göre' : `${examsForType.length} deneme`}
            onClick={() => setDetailModal('lastExam')}
          />
          <MetricTile
            label="Deneme sayısı"
            value={totalExamCount}
            icon={ExamIcon}
            tone="accent"
            hint={`${rangeBranchExams.length} branş · ${rangeMockExams.length} genel`}
            onClick={() => setDetailModal('allExams')}
          />
        </div>

        <AnalysisHighlights subject={rangeSubjects[0]} split={sourceSplit} />

        {/* ---------- ÇALIŞMA DÜZENİ ---------- */}
        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-5">
          <Panel
            title={`${activeRange.label} çalışma süresi`}
            icon={CalendarIcon}
          >
            <StudyTimeChart
              logs={studyEntries}
              range={timeRange}
              selectedDate={selectedDay}
              onBarClick={(bucket) => {
                if (bucket.minutes > 0) setSelectedDay(bucket.date)
              }}
            />
          </Panel>

          <Panel
            title="Çalışma düzenin"
            icon={StreakIcon}
            iconTone="#D97706"
            footnote={
              streak >= 2
                ? `Şu anda ${streak} günlük kesintisiz bir serin var — bozma.`
                : 'Üst üste iki gün çalıştığında serin burada görünmeye başlar.'
            }
          >
            <ActivityStrip
              days={activityDays}
              periodLabel={activeRange.description}
              activeUnitLabel={timeRange === 'year' ? 'ayda' : 'günde'}
            />

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Toplam</p>
                <p className="mt-1 font-display text-lg font-bold tabular text-ink">
                  {displayStudyMinutes(overall.minutes)}
                </p>
              </div>
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Doğru</p>
                <p className="mt-1 font-display text-lg font-bold tabular text-success-600">
                  {overall.correct}
                </p>
              </div>
              <div>
                <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Yanlış</p>
                <p className="mt-1 font-display text-lg font-bold tabular text-danger-600">
                  {overall.incorrect}
                </p>
              </div>
            </div>
          </Panel>
        </div>

        {/* ---------- GENEL GELİŞİM ---------- */}
        <div className="grid lg:grid-cols-2 gap-5">
          <Panel
            title="Genel başarı gelişimi"
            icon={TrendIcon}
            iconTone="#059669"
          >
            <TrendLineChart data={dailyAccuracyTrend} />
          </Panel>

          <Panel
            title="Derslere göre soru dağılımı"
            icon={DistributionIcon}
            iconTone="#DB2777"
            action={<DateFilterControl value={distributionDate} onChange={setDistributionDate} />}
          >
            <QuestionDistributionChart data={subjectDistribution} />
          </Panel>
        </div>

        {/* ---------- KONULARA GÖRE BAŞARI ---------- */}
        <Panel
          title="Konulara göre başarı"
          icon={TopicIcon}
          iconTone="#0891B2"
          footnote="Net Başarı % = Toplam Net / Toplam Soru × 100 — boş bırakılan sorular formülden çıkarılmaz."
        >
          <TopicHierarchyAccordion hierarchy={hierarchy} />
        </Panel>

        {/* ---------- DERS/KONU FİLTRELİ GELİŞİM ---------- */}
        <Panel
          title="Zaman içindeki gelişim"
          icon={DetailIcon}
          action={
            <DependentSubjectTopicSelect
              logs={rangeDailyLogs}
              subject={trendSubject}
              topic={trendTopic}
              onSubjectChange={(s) => {
                setTrendSubject(s)
                setTrendTopic(null)
              }}
              onTopicChange={setTrendTopic}
            />
          }
        >
          <TrendLineChart data={filteredTrend} />
        </Panel>

        {/* ---------- DENEME ANALİZİ ---------- */}
        <section className="analysis-exam-section flex flex-col gap-5">
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              <h2 className="section-title">Deneme analizi</h2>
            </div>
            <ExamTypeTabs value={activeExamType} onChange={setExamType} counts={examCountsByType} />
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <Panel title={`${activeExamType} net gelişimi`} icon={TrendIcon} iconTone="#059669">
              <MockExamTrendChart exams={examsForType} />
            </Panel>
            <Panel
              title={`${activeExamType} ders başarısı`}
              icon={TargetIcon}
              footnote="Net Başarı Yüzdesi = (Ortalama Net / Toplam Soru Sayısı) × 100 — boş bırakılan sorular dışlanmaz."
            >
              <TopicBarChart
                data={subjectPerformance}
                tooltipLabel="Net Başarı"
                emptyText={`Henüz ${activeExamType} sonucu girilmemiş.`}
              />
            </Panel>
          </div>

          <SubjectNetTable data={subjectPerformance} />
        </section>

        {/* ---------- BRANŞ DENEMESİ ---------- */}
        <Panel
          title="Branş denemesi netleri"
          icon={BranchIcon}
          iconTone="#E11D48"
        >
          <BranchExamNetChart exams={rangeBranchExams} />
        </Panel>

        {/* ---------- KONU BAZLI GELİŞİM ---------- */}
        <Panel
          title="Konu bazlı gelişim"
          icon={SubjectIcon}
          iconTone="#DB2777"
        >
          <TopicProgressTable stats={topicStats} />
        </Panel>
      </> : (
        <AnalysisEmpty icon="calendar">
          Seçtiğin dönemde kayıt yok. Başka bir dönem seçebilir veya yeni bir çalışma ya da deneme ekleyebilirsin.
        </AnalysisEmpty>
      )}

      <section className="analysis-record-actions">
        <h2>Yeni kayıt ekle</h2>
        {rangeDailyLogs.length > 0 && <Badge tone="neutral">{rangeDailyLogs.length} çalışma kaydı</Badge>}
        <div className="analysis-actions">
          <Link to="/gunluk-takip"><AnalysisIcon name="study" size={24} />Çalışma kaydet</Link>
          <Link to="/analiz/denemeler"><AnalysisIcon name="record" size={24} />Deneme kaydet</Link>
        </div>
      </section>

      {/* ---------- MODALLAR ---------- */}
      <Modal open={!!selectedDay} onClose={() => setSelectedDay(null)} title={selectedDayLabel}>
        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-surface-muted border border-line p-3">
            <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Çalışma</p>
            <p className="mt-1 font-display text-xl font-bold tabular text-ink">
              {displayStudyMinutes(selectedDayLogs.reduce((s, l) => s + (l.duration_minutes || 0), 0))}
            </p>
          </div>
          <div className="rounded-xl bg-surface-muted border border-line p-3">
            <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Çözülen</p>
            <p className="mt-1 font-display text-xl font-bold tabular text-ink">
              {selectedDayLogs.reduce(
                (s, l) => s + (l.correct || 0) + (l.incorrect || 0) + (l.empty || 0),
                0
              )}{' '}
              <span className="text-xs font-semibold text-ink/55">soru</span>
            </p>
          </div>
        </div>
        <DailyLogsList logs={selectedDayLogs} readOnly title="" />
      </Modal>

      <Modal open={detailModal === 'study'} onClose={() => setDetailModal(null)} title="Çalışma Geçmişi">
        {studyByDay.length === 0 ? (
          <p className="text-sm text-ink/55">Henüz çalışma kaydı yok.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {studyByDay.map((d) => (
              <li key={d.date} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-ink/70">
                  {new Date(d.date).toLocaleDateString('tr-TR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    weekday: 'long',
                  })}
                </span>
                <span className="font-semibold tabular text-brand-600">
                  {displayStudyMinutes(d.minutes)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal
        open={detailModal === 'solved'}
        onClose={() => setDetailModal(null)}
        title={`${activeRange.label} Soru Dağılımı`}
      >
        <ul className="flex flex-col divide-y divide-line">
          {rangeSolvedBreakdown.map((d) => (
            <li key={d.date} className="flex items-center justify-between py-2.5 text-sm">
              <span className="capitalize text-ink/70">{d.label}</span>
              <span
                className={`font-semibold tabular ${d.count > 0 ? 'text-accent-600' : 'text-ink/45'}`}
              >
                {d.count} soru
              </span>
            </li>
          ))}
        </ul>
      </Modal>

      <Modal open={detailModal === 'allExams'} onClose={() => setDetailModal(null)} title="Tüm Denemeler">
        {allExamsSorted.length === 0 ? (
          <p className="text-sm text-ink/55">Henüz deneme girilmemiş.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {allExamsSorted.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge tone={e.type === 'Genel' ? 'brand' : 'accent'} size="sm">
                      {e.type}
                    </Badge>
                    <span className="truncate text-ink/70">{e.label}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/50">
                    {new Date(e.date).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular text-ink">{e.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal
        open={detailModal === 'lastExam'}
        onClose={() => setDetailModal(null)}
        title={`Son ${activeExamType} — Ders Bazlı Net`}
      >
        {!lastExamOfType ? (
          <p className="text-sm text-ink/55">Henüz {activeExamType} sonucu girilmemiş.</p>
        ) : (
          <>
            <p className="mb-3 text-xs text-ink/55">
              {new Date(lastExamOfType.exam_date).toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
              {lastExamOfType.exam_name ? ` — ${lastExamOfType.exam_name}` : ''}
            </p>
            <ul className="flex flex-col divide-y divide-line">
              {(lastExamOfType.mock_exam_subjects ?? []).map((s) => (
                <li key={s.id ?? s.subject} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink/70">{s.subject}</span>
                  <span className="font-semibold tabular text-success-600">
                    {Number(s.net).toFixed(2)} net
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>

      <Modal
        open={detailModal === 'examCount'}
        onClose={() => setDetailModal(null)}
        title={`Tüm ${activeExamType} Denemeleri`}
      >
        {examsForType.length === 0 ? (
          <p className="text-sm text-ink/55">Henüz {activeExamType} sonucu girilmemiş.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {examsForType.map((e) => {
              const totalNet = e.mock_exam_subjects?.reduce((sum, s) => sum + Number(s.net || 0), 0) ?? 0
              return (
                <li key={e.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink/70">
                    {new Date(e.exam_date).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    {e.exam_name ? ` — ${e.exam_name}` : ''}
                  </span>
                  <span className="font-semibold tabular text-brand-600">
                    {Math.round(totalNet * 100) / 100} net
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Modal>
    </AppShell>
  )
}
