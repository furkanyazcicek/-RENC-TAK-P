import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Plus } from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { readAllRows } from '../lib/readAllRows'
import { useAuth } from '../context/AuthContext'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import { isProductCapture, isProductCaptureState } from '../lib/productCapture'
import { studyProgram } from '../lib/curriculum/studyCatalog'
import { mockExamRows } from '../lib/insights'
import MockExamForm from '../components/MockExamForm'
import AddExamForm from '../components/AddExamForm'
import BranchExamList from '../components/BranchExamList'
import { Alert, AppShell, Button, Modal, PageHeader, EmptyState, useToast } from '../components/ui'
import ExamRecordList from '../components/ExamRecordList'
import AnalysisIcon from '../components/study/AnalysisIcon'
import '../styles/exam-records.css'

export default function MockExams() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const academic = useAcademicActivity()
  const toast = useToast()
  const [exams, setExams] = useState([])
  const [branchExams, setBranchExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [mockModalOpen, setMockModalOpen] = useState(() => isProductCaptureState('mock-form'))
  const [branchModalOpen, setBranchModalOpen] = useState(() => isProductCaptureState('branch-form'))
  const [listTab, setListTab] = useState('general')

  const load = useCallback(async () => {
    if (!user) return
    if (isProductCapture()) {
      setExams([{ id: 'capture-exam-1', student_id: user.id, exam_type: 'TYT', exam_name: 'Gelişim Denemesi', exam_date: '2026-09-12', duration_minutes: 165, mock_exam_subjects: [
        { id: 'capture-subject-1', subject: 'Matematik', correct: 30, incorrect: 6, empty: 4, net: 28.5 },
        { id: 'capture-subject-2', subject: 'Türkçe', correct: 32, incorrect: 5, empty: 3, net: 30.75 },
      ] }])
      setBranchExams([{ id: 'capture-branch-1', subject: 'Fizik', topic: 'Hareket', exam_date: '2026-09-10', correct: 9, incorrect: 2, empty: 1, net: 8.5 }])
      setLoadError(false)
      setLoading(false)
      return
    }

    const [mockRes, branchRes] = await Promise.all([
      readAllRows(() => supabase
        .from('mock_exams')
        .select('*, mock_exam_subjects(*)')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }).order('id')),
      readAllRows(() => supabase
        .from('exams')
        .select('*')
        .eq('student_id', user.id)
        .order('exam_date', { ascending: false }).order('id')),
    ])
    setLoadError(Boolean(mockRes.error || branchRes.error))
    setExams(mockRes.data ?? [])
    setBranchExams(branchRes.data ?? [])
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const rows = useMemo(() => mockExamRows(exams), [exams])

  async function handleDeleteExam(id) {
    const response = await academic.perform('mock_exam_delete', { record_id: id })
    if (response.status === 'saved') load()
    else toast.error(academicStatusMessage(response.status))
  }

  function finishRecord(tab) {
    setListTab(tab)
    setMockModalOpen(false)
    setBranchModalOpen(false)
    load()
  }

  return (
    <AppShell
      title="Denemelerim"
      width="narrow"
      loading={loading}
      loadingLabel="Deneme kayıtların yükleniyor…"
      showPageIntro={false}
    >
      <div className="exam-page">
        <PageHeader className="exam-header" title="Denemelerim" onBack={() => navigate('/gunluk-takip')} action={
          <Button icon={Plus} aria-label={listTab === 'general' ? 'Genel deneme kaydet' : 'Branş denemesi kaydet'}
            onClick={() => listTab === 'general' ? setMockModalOpen(true) : setBranchModalOpen(true)}>
            Ekle
          </Button>
        } />
        <div className="exam-switch" role="group" aria-label="Deneme türü">
          {[
            ['general', 'Genel', 'exams', rows.length],
            ['branch', 'Branş', 'branch', branchExams.length],
          ].map(([id, label, icon, count]) => (
            <button key={id} type="button" aria-pressed={listTab === id} onClick={() => setListTab(id)}>
              <AnalysisIcon name={icon} size={32} />{label}
              {!loadError && <span>{count}</span>}
            </button>
          ))}
        </div>
        <section aria-label="Deneme kayıtlarım">
          {loadError ? (
            <Alert tone="danger">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Deneme kayıtların yüklenemedi.</span>
                <Button variant="secondary" size="sm" onClick={load}>Yeniden dene</Button>
              </div>
            </Alert>
          ) : listTab === 'general' ? (
            rows.length ? <ExamRecordList rows={rows} onDelete={handleDeleteExam} />
              : <EmptyState icon={FileText} title="Henüz deneme sonucu yok" compact />
          ) : (
            <BranchExamList exams={branchExams} onChanged={load} />
          )}
        </section>
      </div>

      <Modal
        open={mockModalOpen}
        onClose={() => setMockModalOpen(false)}
        title="Genel deneme sonucu"
        maxWidth="max-w-2xl"
      >
        <MockExamForm onSubmitted={() => finishRecord('general')} />
      </Modal>

      <Modal
        open={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        title="Branş denemesi sonucu"
        maxWidth="max-w-2xl"
      >
        <AddExamForm bare defaultProgram={studyProgram(profile, exams, branchExams)} onAdded={() => finishRecord('branch')} />
      </Modal>
    </AppShell>
  )
}
