import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import useAcademicActivity from '../../hooks/useAcademicActivity'
import useStudyStopwatch from '../../hooks/useStudyStopwatch'
import { academicStatusMessage } from '../../lib/learning/academicActivity/client'
import '../../styles/study-session.css'
import { Modal } from '../ui'
import StudyStopwatchCard from './StudyStopwatchCard'
import StudyRecordForm from './StudyRecordForm'

function AccountStopwatch({ accountId, topicOptions, onSubmitted }) {
  const timer = useStudyStopwatch({ scope: accountId })
  const academic = useAcademicActivity()
  const [formOpen, setFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [discardOpen, setDiscardOpen] = useState(false)
  const session = timer.session
  const finished = session?.status === 'finished'
  const openForm = () => { setNotice(''); setFormOpen(true) }

  async function save(payload, options) {
    if (!academic || !finished) return { status: 'unavailable', message: 'Oturumunu kontrol edip tekrar dene.' }
    const response = await academic.performSensitive('daily_log_create', payload, options)
    if (response.status === 'saved') {
      timer.reset(session.id)
      setFormOpen(false)
      setNotice('Çalışman günlük kayıtlarına eklendi.')
      onSubmitted?.()
    }
    return { ...response, message: academicStatusMessage(response.status) }
  }

  return <div>
    <StudyStopwatchCard timer={timer} onFinish={openForm} onSave={openForm} onDiscard={() => setDiscardOpen(true)} />
    {notice && <p role="status" className="study-record-success">{notice}</p>}
    <Modal open={discardOpen && finished} onClose={() => setDiscardOpen(false)} title="Kronometre sıfırlansın mı?">
      <div className="study-record-form"><p className="text-sm text-ink/70">Kaydedilmeyen kronometre süresi silinecek.</p>
      <div className="study-record-actions"><button className="study-clock-secondary" type="button" onClick={() => setDiscardOpen(false)}>Vazgeç</button><button className="study-clock-primary" type="button" onClick={() => { timer.reset(session.id); setDiscardOpen(false) }}>Sıfırla</button></div></div>
    </Modal>
    <Modal open={formOpen && finished} title="Kronometre kaydını tamamla" onClose={() => setFormOpen(false)} closeOnBackdrop={false}>
      {finished && <StudyRecordForm key={session.id} timerSession={session} topicOptions={topicOptions} onSave={save} onCancel={() => setFormOpen(false)} />}
    </Modal>
  </div>
}

export default function DailyStudyStopwatch({ topicOptions, onSubmitted }) {
  const { user } = useAuth()
  if (!user?.id) return null
  return <AccountStopwatch key={user.id} accountId={user.id} topicOptions={topicOptions} onSubmitted={onSubmitted} />
}
