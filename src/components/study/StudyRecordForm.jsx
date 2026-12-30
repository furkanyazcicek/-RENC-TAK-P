import { useId, useMemo, useRef, useState } from 'react'
import { Save } from '../ui/ArtIcon.js'
import { createClientActionId } from '../../hooks/useContentActivity'
import { calcNet, COMMON_SUBJECTS } from '../../lib/examHelpers'
import { toKey } from '../../lib/insights'
import { splitSubjectTopic, resolveTopicLabel } from '../../lib/topicHelpers'
import { formatStudyClock, studyDurationMinutes } from '../../lib/studyStopwatch'
import '../../styles/study-session.css'

export default function StudyRecordForm({ timerSession, topicOptions = [], onSave, onCancel }) {
  const [studyDate, setStudyDate] = useState(() => toKey(timerSession?.stoppedAt ?? new Date()))
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState('')
  const [counts, setCounts] = useState({ correct: '', incorrect: '', empty: '' })
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const actionId = useRef(timerSession?.id ?? createClientActionId())
  const pending = useRef(false)
  const listId = useId()
  const subjects = useMemo(() => [...new Set([...COMMON_SUBJECTS, ...topicOptions.map(value => splitSubjectTopic(value).subject)])].sort((a, b) => a.localeCompare(b, 'tr-TR')), [topicOptions])
  const topics = useMemo(() => [...new Set(topicOptions.map(splitSubjectTopic).filter(item => item.subject === subject).map(item => item.topic))], [topicOptions, subject])
  const result = Object.fromEntries(Object.entries(counts).map(([key,value]) => [key, Number(value) || 0]))
  const questionCount = result.correct + result.incorrect + result.empty
  const net = calcNet(result.correct, result.incorrect)
  const measuredMinutes = timerSession ? studyDurationMinutes(timerSession.elapsedMs) : null
  const minutes = measuredMinutes ?? Number(duration || 0)

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    if (!subject.trim() || !topic.trim()) { setError('Ders ve konu bilgilerini tamamla.'); return }
    if (!studyDate || studyDate > toKey(new Date()) || !Number.isInteger(minutes) || minutes < 0 || minutes > 1440 || Object.values(result).some(value => !Number.isInteger(value) || value < 0 || value > 10000)) { setError('Tarih, süre ve soru sayılarını kontrol et.'); return }
    if (!minutes && !questionCount) { setError('Bir çalışma süresi veya soru sonucu gir.'); return }
    pending.current = true
    setSaving(true)
    setError('')
    try {
      const response = await onSave({
        study_date: studyDate,
        topic: resolveTopicLabel(`${subject} - ${topic}`, topicOptions),
        duration_minutes: minutes,
        ...result,
        notes: notes.trim() || null,
        entry_origin: 'manual_external_self_report',
      }, { actionId: actionId.current })
      if (response?.status !== 'saved') setError(response?.message || 'Kayıt tamamlanamadı. Aynı bilgilerle yeniden dene.')
    } catch { setError('Kayıt durumu doğrulanamadı. Aynı bilgilerle yeniden dene.') }
    finally { pending.current = false; setSaving(false) }
  }

  return <form className="study-record-form" onSubmit={submit}>
    {timerSession && <div className="study-record-measured"><div><small>Ölçülen süre</small><strong>{formatStudyClock(timerSession.elapsedMs)}</strong></div><span>{measuredMinutes} dk<br /><small>{timerSession.elapsedMs < 60000 && timerSession.elapsedMs > 0 ? '1 dk altı en az 1 dk' : 'Kayıt süresi'}</small></span></div>}
    <div className="study-record-grid">
      <label>Tarih<input type="date" value={studyDate} max={toKey(new Date())} required onChange={event => setStudyDate(event.target.value)} /></label>
      {!timerSession && <label>Süre (dk)<input type="number" inputMode="numeric" min="0" max="1440" value={duration} onChange={event => setDuration(event.target.value)} placeholder="45" /></label>}
      <label>Ders<select aria-label="Ders" value={subject} onChange={event => { setSubject(event.target.value); setTopic('') }} required><option value="">Ders seç</option>{subjects.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="study-record-topic">Konu<input aria-label="Konu" value={topic} list={listId} disabled={!subject} onChange={event => setTopic(event.target.value)} required placeholder="Konu seç veya yaz" maxLength={140} /><datalist id={listId}>{topics.map(value => <option key={value} value={value} />)}</datalist></label>
    </div>
    <div className="study-record-counts">{[['correct','Doğru'],['incorrect','Yanlış'],['empty','Boş']].map(([key,label]) => <label key={key} data-count={key}>{label}<input type="number" min="0" max="10000" inputMode="numeric" placeholder="0" value={counts[key]} onChange={event => setCounts(previous => ({ ...previous, [key]: event.target.value }))} /></label>)}</div>
    <div className="study-record-result"><div><small>Toplam soru</small><strong>{questionCount}</strong></div><div><small>Net</small><strong>{questionCount ? net.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : '—'}</strong></div><span>4 yanlış<br />1 doğru</span></div>
    <label>Not (isteğe bağlı)<textarea value={notes} onChange={event => setNotes(event.target.value)} rows={2} maxLength={1000} placeholder="Bugünkü çalışmanla ilgili not…" /></label>
    {error && <p className="study-record-error" role="alert">{error}</p>}
    <div className="study-record-actions"><button type="button" className="study-clock-secondary" disabled={saving} onClick={onCancel}>{timerSession ? 'Sonra tamamla' : 'Vazgeç'}</button><button type="submit" className="study-clock-primary" disabled={saving}><Save size={18} />{saving ? 'Kaydediliyor…' : 'Çalışmayı kaydet'}</button></div>
  </form>
}
