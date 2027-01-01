import { useState } from 'react'
import { FlaskConical, Save } from './ui/ArtIcon.js'
import { useAuth } from '../context/AuthContext'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import { examProgram, studyCatalog, studyProgram } from '../lib/curriculum/studyCatalog'
import { branchSubjects, calcNet } from '../lib/examHelpers'
import { toKey } from '../lib/insights'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from './ui'

// toISOString() UTC verir; gece yarısından sonra "dün"e düşer.
function todayStr() {
  return toKey(new Date())
}

/**
 * AddExamForm — tek ders üzerine yapılan branş denemesi girişi.
 *
 * studentId verilirse öğretmen modunda çalışır (o öğrenci adına ekler),
 * verilmezse öğrenci kendi hesabına ekler (Denemeler sayfası).
 *
 * `bare` verilirse kendi kart çerçevesini çizmez — Modal içinde açıldığında
 * kart içinde kart görüntüsü oluşmasın diye bu kullanılır.
 */
export default function AddExamForm({ studentId, onAdded, bare = false, defaultProgram, initialSubject = '' }) {
  const { user, profile } = useAuth()
  const academic = useAcademicActivity()
  const targetStudentId = studentId ?? user?.id

  const [subject, setSubject] = useState(initialSubject)
  const [examType, setExamType] = useState('')
  const [topic, setTopic] = useState('')
  const program = defaultProgram || studyProgram(studentId ? null : profile)
  const catalog = studyCatalog(examProgram(examType) || program)
  const subjects = branchSubjects(catalog, examType)
  if (!examType && initialSubject && !subjects.includes(initialSubject)) subjects.push(initialSubject)
  const topics = catalog.entries.filter(entry => entry.subject === subject)
  const [examDate, setExamDate] = useState(todayStr)
  const [correct, setCorrect] = useState('')
  const [incorrect, setIncorrect] = useState('')
  const [empty, setEmpty] = useState('')
  // Boş bırakılabilir — o zaman süre soru sayısından tahmin edilir
  // (bkz. src/lib/examDuration.js). Deneme artık günlük çalışma
  // istatistiklerine de girdiği için süre anlam taşıyor.
  const [durationMinutes, setDurationMinutes] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const previewNet =
    correct !== '' || incorrect !== '' ? calcNet(correct || 0, incorrect || 0, examType) : null

  async function handleSubmit(e) {
    e.preventDefault()
    if (!subject || !examDate) return

    setSaving(true)
    setFeedback(null)

    const correctNum = correct === '' ? 0 : Number(correct)
    const incorrectNum = incorrect === '' ? 0 : Number(incorrect)
    const emptyNum = empty === '' ? 0 : Number(empty)
    if (correctNum + incorrectNum + emptyNum === 0) {
      setSaving(false)
      setFeedback({ tone: 'danger', text: 'Sonucu kaydetmek için doğru, yanlış veya boş soru sayısını gir.' })
      return
    }
    const net = calcNet(correctNum, incorrectNum, examType)

    // DİKKAT: `net` payload'a KONMAZ. Veritabanında generated column'dur
    // (correct - incorrect*0.25, stored) ve Postgres üretilen kolona değer
    // yazılmasına izin vermez — net gönderildiği sürece her kayıt hata
    // dönüyordu. LGS'nin /3 katsayısı okuma tarafında calcNet ile uygulanır
    // (bkz. BranchExamList#resolveNet).
    const response = await academic.performSensitive('branch_exam_create', {
      student_id: targetStudentId,
      subject,
      topic: topic || subject,
      exam_type: examType || null,
      exam_date: examDate,
      correct: correctNum,
      incorrect: incorrectNum,
      empty: emptyNum,
      duration_minutes: durationMinutes === '' ? null : Number(durationMinutes),
    })
    setSaving(false)

    if (response.status !== 'saved') {
      setFeedback({ tone: response.status === 'offline_pending' ? 'warning' : 'danger', text: academicStatusMessage(response.status) })
    } else {
      setTopic('')
      setSubject('')
      setExamType('')
      setCorrect('')
      setIncorrect('')
      setEmpty('')
      setDurationMinutes('')
      setFeedback({ tone: 'success', text: `Branş denemesi kaydedildi (${net} net).` })
      onAdded?.(subject)
    }
  }

  const fields = (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Ders" required>
          {({ id }) => (
            <Select id={id} required value={subject} onChange={(e) => { setSubject(e.target.value); setTopic('') }}>
              <option value="">Ders seç</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Sınav Türü">
          {({ id }) => (
            <Select id={id} value={examType} onChange={e => {
              const type = e.target.value
              const next = studyCatalog(examProgram(type) || program)
              if (!branchSubjects(next, type).includes(subject)) setSubject('')
              setExamType(type)
              setTopic('')
            }}>
              <option value="">Seçilmedi</option>
              <option value="LGS">LGS</option>
              <option value="TYT">TYT</option>
              <option value="AYT">AYT</option>
              <option value="KPSS">KPSS</option>
            </Select>
          )}
        </Field>

        <Field label="Tarih" required>
          {({ id }) => (
            <Input
              id={id}
              type="date"
              required
              value={examDate}
              max={todayStr()}
              onChange={(e) => setExamDate(e.target.value)}
            />
          )}
        </Field>
      </div>

      {topics.length > 0 && (
        <Field label="Konu (isteğe bağlı)">
          {({ id }) => (
            <Select id={id} value={topic} onChange={event => setTopic(event.target.value)}>
              <option value="">Genel branş denemesi</option>
              {topics.map(entry => <option key={entry.key} value={entry.topic}>{entry.topic}</option>)}
            </Select>
          )}
        </Field>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Field label="Doğru">
          {({ id }) => (
            <Input
              id={id}
              type="number"
              min="0"
              inputMode="numeric"
              value={correct}
              onChange={(e) => setCorrect(e.target.value)}
            />
          )}
        </Field>
        <Field label="Yanlış">
          {({ id }) => (
            <Input
              id={id}
              type="number"
              min="0"
              inputMode="numeric"
              value={incorrect}
              onChange={(e) => setIncorrect(e.target.value)}
            />
          )}
        </Field>
        <Field label="Boş">
          {({ id }) => (
            <Input
              id={id}
              type="number"
              min="0"
              inputMode="numeric"
              value={empty}
              onChange={(e) => setEmpty(e.target.value)}
            />
          )}
        </Field>
      </div>

      <Field label="Süre (dakika)">
        {({ id }) => (
          <Input
            id={id}
            type="number"
            min="0"
            max="1440"
            inputMode="numeric"
            placeholder="örn. 30"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
        )}
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-2xs font-bold uppercase tracking-wider text-ink/55">Hesaplanan Net</p>
          <p className="font-display text-2xl font-bold tabular text-ink leading-none">
            {previewNet != null ? previewNet.toLocaleString('tr-TR') : '—'}
          </p>
        </div>
        <Button type="submit" loading={saving} icon={Save}>
          {saving ? 'Ekleniyor…' : 'Sonucu Kaydet'}
        </Button>
      </div>

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}
    </>
  )

  if (bare) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {fields}
      </form>
    )
  }

  return (
    <Card as="form" onSubmit={handleSubmit}>
      <CardHeader
        title="Branş Denemesi Ekle"
        icon={FlaskConical}
      />
      <CardBody className="flex flex-col gap-4">{fields}</CardBody>
    </Card>
  )
}
