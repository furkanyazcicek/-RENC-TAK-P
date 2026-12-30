import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Archive, CheckCircle2, Filter, HelpCircle, Inbox, MessagesSquare, Plus, Presentation } from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { readAllRows } from '../lib/readAllRows'
import { useAuth } from '../context/AuthContext'
import { buildQuestionInsights, questionStats } from '../lib/insights'
import { hydrateAcademicQuestionMedia } from '../lib/learning/academicActivity/media'
import {
  isProductCapture,
  isProductCaptureState,
} from '../lib/productCapture'
import { BRAND, STATUS, colorForKey } from '../lib/chartTheme'
import QuestionInbox from '../components/QuestionInbox'
import TeacherQuestionForm from '../components/TeacherQuestionForm'
import SubjectTopicFilter, { useSubjectTopicFilter } from '../components/SubjectTopicFilter'
import { AppShell, Button, Modal, Tabs } from '../components/ui'
import { DashboardHero, DonutChart, InsightBar, MetricTile, Panel } from '../components/dashboard'

export default function Questions() {
  const { user, role } = useAuth()
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const summaryRef = useRef(null)
  const [tab, setTab] = useState('active')
  const [formOpen, setFormOpen] = useState(() => isProductCaptureState('form'))
  const closeForm = () => setFormOpen(false)

  const load = useCallback(async () => {
    if (!user) return
    if (isProductCapture()) {
      setQuestions([
        { id: 'capture-question-1', student_id: '44000000-0000-4000-8000-000000000001', content: 'Bu problemde hangi eşitliği kurmalıyım?', subject: 'Matematik', topic: 'Problemler', status: 'İnceleniyor', origin: 'student_submitted', created_at: '2026-09-13T08:30:00Z', profiles: { full_name: 'Deniz Kaya' } },
        { id: 'capture-question-2', student_id: '44000000-0000-4000-8000-000000000001', content: 'Bunu derste birlikte çözelim.', subject: 'Fizik', topic: 'Hareket', status: 'Derste Çözülecek', origin: 'teacher_shared', assigned_by: '44000000-0000-4000-8000-000000000003', created_at: '2026-09-12T12:00:00Z', profiles: { full_name: 'Deniz Kaya' } },
        { id: 'capture-question-3', student_id: '44000000-0000-4000-8000-000000000001', content: 'Çözümümü kontrol eder misiniz?', subject: 'Kimya', topic: 'Mol', status: 'Çözüldü', origin: 'student_submitted', teacher_reply: 'Mol oranını doğru kurmuşsun.', created_at: '2026-09-11T12:00:00Z', profiles: { full_name: 'Deniz Kaya' } },
      ])
      setLoading(false); return
    }
    const { data, error } = await readAllRows(() => supabase
      .from('questions')
      .select('*, profiles!questions_student_id_fkey(full_name)')
      .order('created_at', { ascending: false }).order('id'))

    setLoadError(Boolean(error))
    if (!error) setQuestions(await hydrateAcademicQuestionMedia(data ?? []))
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  /* --- Türetilen veriler --- */

  const stats = useMemo(() => questionStats(questions), [questions])
  const insights = useMemo(() => buildQuestionInsights(questions, role), [questions, role])

  // Aktif = henüz çözülmemiş, arşiv = çözülmüş. Filtre yalnızca görünen
  // listeye uygulanır; üstteki metrikler her zaman tümünü özetler.
  const currentList = useMemo(
    () => tab === 'active' ? questions.filter(q => q.status !== 'Çözüldü') : stats.solved,
    [questions, stats.solved, tab]
  )

  const { subject, topic, subjects, topics, filtered, selectSubject, selectTopic, reset } =
    useSubjectTopicFilter(currentList)

  // Sekme değişince ders/konu filtresi sıfırlanır — "Aktif"te seçilmiş bir
  // ders "Arşiv"de hiç bulunmayabilir ve kullanıcı boş listede kalırdı.
  useEffect(() => {
    reset()
    // reset kimliği her render'da değişmediği için tab yeterli bağımlılık
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab])

  const subjectCounts = useMemo(() => {
    const counts = {}
    currentList.forEach((q) => {
      if (q.subject) counts[q.subject] = (counts[q.subject] || 0) + 1
    })
    return counts
  }, [currentList])

  // Durum halkası kategorik paleti değil, durum renklerini kullanır —
  // bunlar karşılaştırılan seriler değil, sorunun bulunduğu aşamalardır.
  const statusSplit = [
    { label: 'İnceleniyor', count: stats.reviewing.length, color: STATUS.warning },
    { label: 'Derste çözülecek', count: stats.inClass.length, color: BRAND },
    { label: 'Çözüldü', count: stats.solved.length, color: STATUS.good },
  ].filter((d) => d.count > 0)

  // Ders halkasında her ders kendi sabit rengini alır; böylece aynı ders
  // uygulamanın her yerinde aynı renkte görünür.
  const subjectSplit = stats.subjects
    .slice(0, 6)
    .map((s) => ({ ...s, color: colorForKey(s.subject) }))


  const tabs = [
    {
      value: 'active',
      label: 'Bekleyen',
      count: questions.length - stats.solved.length,
    },
    { value: 'archive', label: 'Arşiv', count: stats.solved.length },
  ]

  if (loadError) return (
    <AppShell title="Gelen sorular"><div className="card p-5" role="status">
      <p>Soru kayıtları yüklenemedi.</p><Button onClick={load}>Yeniden dene</Button>
    </div></AppShell>
  )

  return (
    <AppShell
      title="Gelen sorular"
      showPageIntro={false}
      loading={loading}
      loadingLabel="Sorular yükleniyor…"
      headerAction={
        (
          <Button size="sm" icon={Plus} onClick={() => setFormOpen(true)}>
            <span className="hidden sm:inline">Öğrenciye Soru Gönder</span>
            <span className="sm:hidden">Gönder</span>
          </Button>
        )
      }
    >
      <DashboardHero asPageHeader title="Gelen soru kutusu" />

      {questions.length > 0 && (
        <details ref={summaryRef} className="border-y border-line">
          <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-700">Soru istatistikleri ve ders dağılımı</summary>
          <div className="grid gap-5 pb-5">
            <InsightBar insights={insights} title="Sorularında öne çıkanlar" />

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <MetricTile
                label="Toplam Soru"
                value={stats.total}
                hint={stats.thisWeek.length ? `bu hafta ${stats.thisWeek.length} yeni` : 'bu hafta yeni yok'}
                icon={MessagesSquare}
                tone="brand"
              />
              <MetricTile
                label="Yanıt Bekleyen"
                value={stats.reviewing.length}
                icon={Inbox}
                tone={stats.reviewing.length ? 'warning' : 'success'}
              />
              <MetricTile
                label="Derste Çözülecek"
                value={stats.inClass.length}
                icon={Presentation}
                tone="purple"
              />
              <MetricTile
                label="Çözülen"
                value={stats.solved.length}
                hint={stats.solvedPct != null ? `toplamın %${stats.solvedPct}'i` : '—'}
                icon={CheckCircle2}
                tone="success"
                onClick={stats.solved.length ? () => {
                  setTab('archive')
                  summaryRef.current.open = false
                  summaryRef.current.querySelector('summary').focus()
                } : undefined}
              />
            </div>

            {/* İki halkanın koşulları ayrıdır: hepsi aynı durumdaki sorular
                durum halkasını anlamsız kılar ama ders dağılımı yine değerlidir. */}
            {(statusSplit.length > 1 || subjectSplit.length > 1) && (
              <div className="grid gap-6 lg:grid-cols-2">
                {statusSplit.length > 1 && (
                  <Panel
                    title="Durum Dağılımı"
                    icon={HelpCircle}
                  >
                    <DonutChart data={statusSplit} centerLabel="soru" />
                  </Panel>
                )}

                {subjectSplit.length > 1 && (
                  <Panel
                    title="Ders Dağılımı"
                    icon={Filter}
                    footnote="Ders bilgisi girilmemiş sorular bu dağılıma dahil edilmez."
                  >
                    <DonutChart data={subjectSplit} centerLabel="soru" />
                  </Panel>
                )}
              </div>
            )}
          </div>
        </details>
      )}

      <Panel
        title="Gelen Kutusu"
        icon={tab === 'archive' ? Archive : Inbox}
        action={<Tabs items={tabs} value={tab} onChange={setTab} />}
        padding={false}
      >
        <div className="flex flex-col gap-4 px-3 pb-5 sm:px-5">
          {subjects.length > 0 && (
            <div className="border-b border-line pb-3">
              <SubjectTopicFilter
                subject={subject}
                topic={topic}
                subjects={subjects}
                topics={topics}
                counts={subjectCounts}
                onSelectSubject={selectSubject}
                onSelectTopic={selectTopic}
              />
            </div>
          )}

          <QuestionInbox
            questions={filtered}
            onChanged={load}
            filterable={false}
            emptyTitle={subject ? 'Bu ders/konuda soru yok' : tab === 'archive' ? 'Arşivde soru yok' : 'Gelen kutunuz boş'}
          />
        </div>
      </Panel>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Öğrenciye soru gönder"
        maxWidth="max-w-xl"
      >
        <TeacherQuestionForm onSubmitted={() => { load(); closeForm() }} />
      </Modal>
    </AppShell>
  )
}
