import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Award,
  FlaskConical,
  ListChecks,
  Plus,
  Target,
  TrendingUp,
} from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import {
  captureStudentProfile,
  isProductCapture,
  isProductCaptureState,
} from '../lib/productCapture'
import { buildSubjectPerformance } from '../lib/examHelpers'
import { buildExamInsights, examStats, formatNumber, mockExamRows } from '../lib/insights'
import MockExamTrendChart from '../components/MockExamTrendChart'
import MockExamForm from '../components/MockExamForm'
import AddExamForm from '../components/AddExamForm'
import BranchExamList from '../components/BranchExamList'
import { AppShell, Button, Modal, Tabs, useToast } from '../components/ui'
import {
  DashboardHero,
  ExamAccordion,
  InsightBar,
  MetricTile,
  Panel,
  SubjectBars,
} from '../components/dashboard'

const EXAM_TYPE_ALL = 'Tümü'

export default function MockExams() {
  const { user } = useAuth()
  const academic = useAcademicActivity()
  const toast = useToast()
  const [exams, setExams] = useState([]) // genel denemeler (LGS/TYT/AYT/KPSS)
  const [branchExams, setBranchExams] = useState([]) // branş denemeleri
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const [mockModalOpen, setMockModalOpen] = useState(() => isProductCaptureState('mock-form'))
  const [branchModalOpen, setBranchModalOpen] = useState(() => isProductCaptureState('branch-form'))
  const [typeFilter, setTypeFilter] = useState(EXAM_TYPE_ALL)
  const [listTab, setListTab] = useState('general')

  const load = useCallback(async () => {
    if (!user) return
    if (isProductCapture()) {
      setExams([{ id: 'capture-exam-1', student_id: user.id, exam_type: 'TYT', exam_name: 'Gelişim Denemesi', exam_date: '2026-09-12', duration_minutes: 165, mock_exam_subjects: [
        { id: 'capture-subject-1', subject: 'Matematik', correct: 30, incorrect: 6, empty: 4, net: 28.5 },
        { id: 'capture-subject-2', subject: 'Türkçe', correct: 32, incorrect: 5, empty: 3, net: 30.75 },
      ] }])
      setBranchExams([{ id: 'capture-branch-1', subject: 'Fizik', topic: 'Hareket', exam_date: '2026-09-10', correct: 9, incorrect: 2, empty: 1, net: 8.5 }])
      setProfile(captureStudentProfile()); setLoading(false); return
    }
    const [mockRes, examsRes, profileRes] = await Promise.all([
      supabase
        .from('mock_exams')
        .select('*, mock_exam_subjects(*)')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }),
      supabase
        .from('exams')
        .select('*')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }),
      supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    ])
    setExams(mockRes.data ?? [])
    setBranchExams(examsRes.data ?? [])
    setProfile(profileRes.data ?? null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  /* --- Türetilen veriler --- */

  const examTypes = useMemo(() => {
    const set = new Set(exams.map((e) => e.exam_type).filter(Boolean))
    return Array.from(set).sort()
  }, [exams])

  const typeCounts = useMemo(() => {
    const counts = {}
    exams.forEach((e) => {
      counts[e.exam_type] = (counts[e.exam_type] || 0) + 1
    })
    return counts
  }, [exams])

  // Grafik ve ders dağılımı seçili sınav türüne göre daralır; metrikler ve
  // içgörüler ise her zaman tüm denemeler üzerinden hesaplanır — sekme
  // değiştirmek "genel durumum ne" cevabını değiştirmemeli.
  const filteredExams = useMemo(
    () => (typeFilter === EXAM_TYPE_ALL ? exams : exams.filter((e) => e.exam_type === typeFilter)),
    [exams, typeFilter]
  )

  const stats = useMemo(() => examStats(exams), [exams])
  const insights = useMemo(() => buildExamInsights(exams, branchExams), [exams, branchExams])
  const rows = useMemo(() => mockExamRows(filteredExams), [filteredExams])

  const subjectPerformance = useMemo(() => {
    const perf = buildSubjectPerformance(filteredExams)
    return perf.map((p) => ({
      subject: p.subject,
      pct: p.success,
      solved: p.examCount,
      avgNet: p.avgNet,
    }))
  }, [filteredExams])

  const deltaBadge =
    stats.delta == null || stats.delta === 0
      ? null
      : {
          value: `${formatNumber(Math.abs(stats.delta))} net`,
          direction: stats.delta > 0 ? 'up' : 'down',
        }

  async function handleDeleteExam(id) {
    const response = await academic.perform('mock_exam_delete', { record_id: id })
    if (response.status === 'saved') load()
    else toast.error(academicStatusMessage(response.status))
  }

  const firstName = profile?.full_name?.split(' ')[0]

  return (
    <AppShell
      title="Denemeler"
      loading={loading}
      loadingLabel="Denemelerin yükleniyor…"
      showPageIntro={false}
      headerAction={
        <Button size="sm" icon={Plus} onClick={() => setMockModalOpen(true)}>
          <span className="hidden sm:inline">Deneme Ekle</span>
          <span className="sm:hidden">Ekle</span>
        </Button>
      }
    >
      <DashboardHero
        asPageHeader
        eyebrow="Denemeler"
        title={firstName ? `${firstName}, deneme tablon` : 'Deneme tablon'}
        badge={stats.lastExam?.exam_type ? { label: stats.lastExam.exam_type, tone: 'amber' } : null}
        highlights={
          stats.count
            ? [
                { label: 'Son net', value: formatNumber(stats.lastNet) },
                { label: 'Ortalama', value: formatNumber(stats.avgNet) },
                { label: 'En iyi', value: formatNumber(stats.bestNet) },
              ]
            : []
        }
      />

      <InsightBar insights={insights} title="Denemelerinde öne çıkanlar" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricTile
          label="Son Deneme"
          value={stats.lastNet != null ? formatNumber(stats.lastNet) : '—'}
          hint="net"
          icon={TrendingUp}
          tone="brand"
          delta={deltaBadge}
          trend={stats.series}
        />
        <MetricTile
          label="Ortalama Net"
          value={stats.avgNet != null ? formatNumber(stats.avgNet) : '—'}
          hint={stats.count ? `${stats.count} deneme boyunca` : 'henüz deneme yok'}
          icon={Target}
          tone="info"
        />
        <MetricTile
          label="En İyi Net"
          value={stats.bestNet != null ? formatNumber(stats.bestNet) : '—'}
          icon={Award}
          tone="accent"
        />
        <MetricTile
          label="Toplam Deneme"
          value={stats.count + branchExams.length}
          hint={`${stats.count} genel · ${branchExams.length} branş`}
          icon={ListChecks}
          tone="purple"
        />
      </div>

      <Panel
        title="Net Gelişimi"
        icon={TrendingUp}
        action={
          examTypes.length > 1 ? (
            <Tabs
              items={[
                { value: EXAM_TYPE_ALL, label: 'Tümü', count: exams.length },
                ...examTypes.map((t) => ({ value: t, label: t, count: typeCounts[t] })),
              ]}
              value={typeFilter}
              onChange={setTypeFilter}
            />
          ) : null
        }
        footnote="Kesikli gri çizgi, seçili denemelerin ortalama netidir. Net = doğru − yanlış/4 (LGS'de yanlış/3)."
      >
        <MockExamTrendChart exams={filteredExams} />
      </Panel>

      {subjectPerformance.length > 0 && (
        <Panel
          title="Ders Bazlı Ortalama Net"
          icon={Target}
          footnote="Yüzde, doğru/yanlış sayımı değil net oranıdır: ortalama net ÷ ortalama soru sayısı."
        >
          <SubjectBars data={subjectPerformance} showAccuracy={false} unit="deneme" />
        </Panel>
      )}

      <Panel
        title="Deneme Kayıtları"
        icon={ListChecks}
        padding={false}
        action={
          <Tabs
            items={[
              { value: 'general', label: 'Genel', count: rows.length },
              { value: 'branch', label: 'Branş', count: branchExams.length },
            ]}
            value={listTab}
            onChange={setListTab}
          />
        }
      >
        <div className="px-5 pb-5">
          {listTab === 'general' ? (
            <ExamAccordion
              rows={rows}
              onDelete={handleDeleteExam}
              emptyTitle={
                typeFilter === EXAM_TYPE_ALL
                  ? 'Henüz deneme sonucu yok'
                  : `${typeFilter} türünde deneme yok`
              }
              emptyAction={
                <Button icon={Plus} onClick={() => setMockModalOpen(true)}>
                  Deneme Ekle
                </Button>
              }
            />
          ) : (
            <BranchExamList
              exams={branchExams}
              onChanged={load}
              emptyAction={
                <Button icon={Plus} onClick={() => setBranchModalOpen(true)}>
                  Branş Denemesi Ekle
                </Button>
              }
            />
          )}
        </div>

        {listTab === 'branch' && branchExams.length > 0 && (
          <div className="px-5 pb-5">
            <Button
              variant="secondary"
              size="sm"
              icon={FlaskConical}
              onClick={() => setBranchModalOpen(true)}
            >
              Branş Denemesi Ekle
            </Button>
          </div>
        )}
      </Panel>

      <Modal
        open={mockModalOpen}
        onClose={() => setMockModalOpen(false)}
        title="Yeni Deneme Sonucu"
        maxWidth="max-w-2xl"
      >
        <MockExamForm
          onSubmitted={() => {
            load()
            setMockModalOpen(false)
          }}
        />
      </Modal>

      <Modal
        open={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        title="Branş Denemesi Ekle"
        maxWidth="max-w-2xl"
      >
        <AddExamForm
          bare
          onAdded={() => {
            load()
            setBranchModalOpen(false)
          }}
        />
      </Modal>
    </AppShell>
  )
}
