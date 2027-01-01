import { useState } from 'react'
import { FlaskConical } from './ui/ArtIcon.js'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import { formatBranchExamResult, resolveBranchExamNet } from '../lib/examHelpers'
import ExamRecordList from './ExamRecordList'
import { Alert, EmptyState } from './ui'

export default function BranchExamList({ exams, onChanged, readOnly = false, emptyAction }) {
  const academic = useAcademicActivity()
  const [error, setError] = useState('')
  async function handleDelete(id) {
    setError('')
    const response = await academic.perform('branch_exam_delete', { record_id: id })
    if (response.status === 'saved') onChanged?.()
    else setError(academicStatusMessage(response.status))
  }

  if (!exams || exams.length === 0) {
    return (
      <EmptyState
        icon={FlaskConical}
        title="Henüz branş denemesi yok"
        action={emptyAction}
        compact
      />
    )
  }

  const rows = exams.map(e => {
    const subject = e.subject || String(e.topic ?? '').split('-')[0].trim() || 'Genel'
    const title = e.topic && e.topic !== subject && !e.topic.startsWith(subject + ' - ')
      ? subject + ' · ' + e.topic : e.topic || subject
    const net = resolveBranchExamNet(e)
    return {
      id: e.id, date: e.exam_date, examType: e.exam_type, examName: title,
      totalNet: net, fallback: net == null ? formatBranchExamResult(e) : null,
      subjects: [{ subject, correct: e.correct, incorrect: e.incorrect, empty: e.empty, net }],
    }
  })

  return <>
    {error && <Alert tone="danger">{error}</Alert>}
    <ExamRecordList rows={rows} onDelete={readOnly ? undefined : handleDelete} />
  </>
}
