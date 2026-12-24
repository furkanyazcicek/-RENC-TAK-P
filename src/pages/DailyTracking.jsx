import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CalendarRange,
  CircleHelp,
  ChevronRight,
  NotebookPen,
  CheckCircle2,
  Clock,
  Flame,
  PieChart,
  Target,
  UsersRound,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { readAllRows } from '../lib/readAllRows'
import { useAuth } from '../context/AuthContext'
import { captureStudentProfile, isProductCapture } from '../lib/productCapture'
import { buildTopicOptions, resolveCurriculumExamTypes } from '../lib/topicHelpers'
import { STATUS } from '../lib/chartTheme'
import {
  accuracy,
  buildInsights,
  combineStudyEntries,
  formatMinutes,
  lastNDays,
  splitBySource,
  studyStreak,
  subjectBreakdown,
  totals,
  weekOverWeek,
} from '../lib/insights'
import DailyLogForm from '../components/DailyLogForm'
import DailyStudyStopwatch from '../components/study/DailyStudyStopwatch'
import StudyRecordForm from '../components/study/StudyRecordForm'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import { WorkView } from './community/CommunityStudyPanels'
import DailyLogsList from '../components/DailyLogsList'
import DailyLogEditModal from '../components/DailyLogEditModal'
import { AppShell, Button, Modal } from '../components/ui'
import {
  ActivityStrip,
  DashboardHero,
  DonutChart,
  InsightBar,
  MetricTile,
  Panel,
  SourceNote,
  SubjectBars,
} from '../components/dashboard'

export default function DailyTracking() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const academic = useAcademicActivity()
  const [manualOpen,setManualOpen] = useState(false)
  const [dailyLogs, setDailyLogs] = useState([])
  const [mockExams, setMockExams] = useState([]) // sınav türü + istatistiklere katkı
  const [branchExams, setBranchExams] = useState([]) // branş denemeleri de çalışmaya sayılır
  const [librarySubjects, setLibrarySubjects] = useState([]) // müfredat dersleri
  const [libraryTopics, setLibraryTopics] = useState([]) // müfredat konuları
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [editingLog, setEditingLog] = useState(null)

  const load = useCallback(async () => {
    if (!user) return
    if (isProductCapture()) {
      setDailyLogs([
        { id: 'capture-log-1', student_id: user.id, study_date: '2026-09-13', topic: 'Matematik - Problemler', duration_minutes: 45, correct: 18, incorrect: 3, empty: 1, notes: 'Yeni nesil sorular' },
        { id: 'capture-log-2', student_id: user.id, study_date: '2026-09-12', topic: 'Fizik - Hareket', duration_minutes: 35, correct: 12, incorrect: 2, empty: 0, notes: null },
      ])
      setMockExams([]); setBranchExams([]); setLibrarySubjects([]); setLibraryTopics([])
      setProfile(captureStudentProfile()); setLoading(false); return
    }
    const [
      logsRes,
      mockExamsRes,
      branchExamsRes,
      librarySubjectsRes,
      libraryTopicsRes,
      profileRes,
    ] = await Promise.all([
      readAllRows(() => supabase
        .from('daily_logs')
        .select('*')
        .eq('student_id', user.id)
        .order('study_date', { ascending: false }).order('id')),
      // Sınav türünü belirlemenin yanı sıra artık istatistiklere de
      // giriyorlar; alt ders satırları ve süre bu yüzden gerekli.
      readAllRows(() => supabase
        .from('mock_exams')
        .select('exam_type, exam_date, exam_name, duration_minutes, mock_exam_subjects(*)')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }).order('id')),
      readAllRows(() => supabase
        .from('exams')
        .select('*')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }).order('id')),
      readAllRows(() => supabase.from('library_subjects').select('*').order('id')),
      readAllRows(() => supabase.from('library_topics').select('*').order('id')),
      supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    ])
    setLoadError(Boolean(logsRes.error || mockExamsRes.error || branchExamsRes.error))
    setDailyLogs(logsRes.data ?? [])
    setMockExams(mockExamsRes.data ?? [])
    setBranchExams(branchExamsRes.data ?? [])
    setLibrarySubjects(librarySubjectsRes.data ?? [])
    setLibraryTopics(libraryTopicsRes.data ?? [])
    setProfile(profileRes.data ?? null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  /* --- Türetilen veriler --- */

  /* Denemeler de çalışmadır (bkz. lib/insights.js).
     ALTTAKİ KAYIT LİSTESİ yalnızca günlük kayıtları gösterir — burası
     onların düzenlendiği sayfa, deneme satırı oraya karışmamalı. Ama
     ÜSTTEKİ ÖZET KARTLARI denemeleri de kapsar ki rakam Anasayfa,
     Analiz ve Veli Paneli'ndekiyle aynı olsun. */
  const studyEntries = useMemo(
    () => combineStudyEntries(dailyLogs, mockExams, branchExams),
    [dailyLogs, mockExams, branchExams]
  )
  const sourceSplit = useMemo(() => splitBySource(studyEntries), [studyEntries])

  const days = useMemo(() => lastNDays(studyEntries, 21), [studyEntries])
  const wow = useMemo(() => weekOverWeek(studyEntries), [studyEntries])
  const streak = useMemo(() => studyStreak(studyEntries), [studyEntries])
  const overall = useMemo(() => totals(studyEntries), [studyEntries])
  const overallAccuracy = useMemo(() => accuracy(studyEntries), [studyEntries])
  const subjects = useMemo(() => subjectBreakdown(studyEntries), [studyEntries])
  const insights = useMemo(
    () => buildInsights(studyEntries, { audience: 'student' }),
    [studyEntries]
  )

  const topicOptions = useMemo(
    () =>
      buildTopicOptions(
        dailyLogs,
        librarySubjects,
        libraryTopics,
        resolveCurriculumExamTypes(mockExams)
      ),
    [dailyLogs, librarySubjects, libraryTopics, mockExams]
  )

  const minutesTrend = days.slice(-7).map((d) => d.minutes)
  const solvedTrend = days.slice(-7).map((d) => d.solved)

  const minutesDelta =
    wow.prevWeek.minutes === 0 && wow.thisWeek.minutes === 0
      ? null
      : {
          value: formatMinutes(Math.abs(wow.minutesDelta)),
          direction:
            wow.minutesDelta > 0 ? 'up' : wow.minutesDelta < 0 ? 'down' : 'flat',
        }

  const solvedDelta =
    wow.prevWeek.solved === 0 && wow.thisWeek.solved === 0
      ? null
      : {
          value: `${Math.abs(wow.solvedDelta)} soru`,
          direction: wow.solvedDelta > 0 ? 'up' : wow.solvedDelta < 0 ? 'down' : 'flat',
        }

  // Doğru / yanlış / boş dağılımı — hepsi sıfırsa halka hiç çizilmez.
  // Burada kategorik palet yerine DURUM renkleri kullanılır: bunlar
  // karşılaştırılan seriler değil, doğrudan doğru/yanlış durumlarıdır;
  // "doğru"nun mavi, "yanlış"ın yeşil olması okuyucuyu yanıltırdı.
  const answerSplit = [
    { label: 'Doğru', count: overall.correct, color: STATUS.good },
    { label: 'Yanlış', count: overall.incorrect, color: STATUS.danger },
    { label: 'Boş', count: overall.empty, color: STATUS.neutral },
  ].filter((d) => d.count > 0)

  const firstName = profile?.full_name?.split(' ')[0]

  if (loadError) return (
    <AppShell title="Çalışmalarım"><div className="card p-5" role="status">
      <p>Çalışma kayıtların yüklenemedi.</p><Button onClick={load}>Yeniden dene</Button>
    </div></AppShell>
  )

  if (params.get('gorunum') !== 'ayrintili') return <AppShell title="Çalışmalarım" showPageIntro={false} width="narrow" loading={loading}>
    <WorkView logs={dailyLogs} onEdit={setEditingLog} openManual={()=>setManualOpen(true)}
      stopwatchContent={<DailyStudyStopwatch topicOptions={topicOptions} onSubmitted={load}/>}
      workLinks={<div className="cd-work-list">{[
        ['/sorular','Sorunlu sorular','Çözüm takibi',CircleHelp,'mint'],
        ['/defterim','Defterim','Kişisel notlarım',NotebookPen,'peach'],
        ['/analiz/denemeler','Denemelerim','Genel ve branş sınavları',Target,'lavender'],
        ['/anasayfa?gorunum=calisma','Çalışma özetim','Bekleyen sorular ve etkinlikler',CalendarRange,'mint'],
        ['/gunluk-takip?gorunum=ayrintili','Ayrıntılı takip','Tüm çalışma istatistiklerim',PieChart,'lavender'],
      ].map(([to,label,copy,Icon,color])=><Link key={to} className="cd-work-row" to={to}><span className={`cd-work-icon ${color}`}><Icon size={24} strokeWidth={1.65}/></span><span><strong>{label}</strong><small>{copy}</small></span><ChevronRight size={17}/></Link>)}</div>}/>
    <Modal open={manualOpen} title="Günlük çalışma kaydet" onClose={()=>setManualOpen(false)}>
      {manualOpen&&<StudyRecordForm topicOptions={topicOptions} onCancel={()=>setManualOpen(false)} onSave={async(payload,options)=>{
        if(!academic)return {status:'unavailable',message:'Oturumunu kontrol edip tekrar dene.'}
        const response=await academic.performSensitive('daily_log_create',payload,options)
        if(response.status==='saved'){setManualOpen(false);load()}
        return {...response,message:academicStatusMessage(response.status)}
      }}/>}
    </Modal>
    {editingLog?.student_id===user?.id&&<DailyLogEditModal key={editingLog.id} log={editingLog} onClose={()=>setEditingLog(null)} onUpdated={()=>{setEditingLog(null);load()}}/>}
  </AppShell>

  return (
    <AppShell
      title="Çalışmalarım"
      subtitle="Her gün ne çalıştığını kaydet, gelişimini izle"
      loading={loading}
      loadingLabel="Çalışma kayıtların yükleniyor…"
      width="wide"
      showPageIntro={false}
    >
      <DashboardHero
        asPageHeader
        eyebrow="Günlük Çalışma"
        title={firstName ? `${firstName}, çalışma kayıtların` : 'Çalışma kayıtların'}
        subtitle={
          dailyLogs.length
            ? `${dailyLogs.length} çalışma kaydı üzerinden hesaplandı`
            : 'İlk kaydını girdiğinde haftalık tempon burada görünecek'
        }
        badge={streak >= 2 ? { label: `${streak} günlük seri`, tone: 'amber' } : null}
        highlights={
          dailyLogs.length
            ? [
                { label: 'Bu hafta', value: formatMinutes(wow.thisWeek.minutes) },
                { label: 'Bu hafta soru', value: wow.thisWeek.solved },
                {
                  label: 'İsabet',
                  value: overallAccuracy != null ? `%${overallAccuracy}` : '—',
                },
              ]
            : []
        }
      />

      <nav className="liquid-work-links" aria-label="Çalışma araçları">
        <Link to="/topluluk"><UsersRound size={20} aria-hidden="true" /> Topluluk</Link>
        <Link to="/sorular"><CircleHelp size={20} aria-hidden="true" /> Soru arşivim</Link>
        <Link to="/defterim"><NotebookPen size={20} aria-hidden="true" /> Defterim</Link>
        <Link to="/analiz/denemeler"><Target size={20} aria-hidden="true" /> Denemelerim</Link>
      </nav>
      <div className="student-record-grid grid items-start gap-5">
        <div className="grid min-w-0 gap-5">
          <DailyStudyStopwatch topicOptions={topicOptions} onSubmitted={load} />
          <DailyLogForm onSubmitted={load} existingTopics={topicOptions} />
        </div>
        <DailyLogsList logs={dailyLogs} allowEdit showNet onEditClick={setEditingLog} />
      </div>

      <InsightBar insights={insights} title="Çalışmanda öne çıkanlar" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricTile
          label="Bu Hafta Çalışma"
          value={formatMinutes(wow.thisWeek.minutes)}
          hint="geçen haftaya göre"
          icon={Clock}
          tone="brand"
          delta={minutesDelta}
          trend={minutesTrend}
        />
        <MetricTile
          label="Bu Hafta Soru"
          value={wow.thisWeek.solved}
          hint="geçen haftaya göre"
          icon={CheckCircle2}
          tone="info"
          delta={solvedDelta}
          trend={solvedTrend}
        />
        <MetricTile
          label="Genel İsabet"
          value={overallAccuracy != null ? `%${overallAccuracy}` : '—'}
          hint={`${overall.correct + overall.incorrect} işaretlenen soruda`}
          icon={Target}
          tone={
            overallAccuracy == null
              ? 'brand'
              : overallAccuracy >= 75
                ? 'success'
                : overallAccuracy >= 55
                  ? 'accent'
                  : 'warning'
          }
        />
        <MetricTile
          label="Kesintisiz Seri"
          value={streak ? `${streak} gün` : '—'}
          hint={streak ? 'ara vermeden' : 'bugün başlayabilirsin'}
          icon={Flame}
          tone={streak >= 5 ? 'success' : 'purple'}
        />
      </div>

      <SourceNote split={sourceSplit} />

      <Panel
        title="Son 21 Gün"
        description="Her kare bir gün; koyulaştıkça o gün daha çok çalışılmış demektir"
        icon={CalendarRange}
        footnote="Kutunun üzerine gelince o günün süresi ve çözülen soru sayısı görünür."
      >
        <ActivityStrip days={days} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        {subjects.length > 0 && (
          <Panel
            title="Ders Dağılımı"
            description="Çözdüğün soruların derslere göre payı"
            icon={PieChart}
            footnote="Bir satırın üzerine gelince o dersteki isabet oranın belirir."
          >
            <SubjectBars data={subjects.slice(0, 8)} />
          </Panel>
        )}

        {answerSplit.length > 0 && (
          <Panel
            title="Doğru / Yanlış / Boş"
            description="Tüm kayıtlarının toplam dağılımı"
            icon={Target}
            footnote="Boşlar isabet oranına dahil edilmez; isabet = doğru ÷ (doğru + yanlış)."
          >
            <DonutChart data={answerSplit} centerLabel="soru" />
          </Panel>
        )}
      </div>

      {editingLog?.student_id === user?.id && (
        <DailyLogEditModal
          key={editingLog.id}
          log={editingLog}
          onClose={() => setEditingLog(null)}
          onUpdated={() => { setEditingLog(null); load() }}
        />
      )}
    </AppShell>
  )
}
