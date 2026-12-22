import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  Send,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import {
  Alert,
  AppShell,
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Field,
  Input,
  PageSection,
  PageLoader,
  Textarea,
  useToast,
} from '../../components/ui'
import LessonStatusBadge from '../../components/liveLesson/LessonStatusBadge'
import SchemaMissingNotice from '../../components/liveLesson/SchemaMissingNotice'
import { useLessonAuth } from '../../lib/liveLesson/preview'
import {
  createLessonHomework,
  fetchLesson,
  fetchLessonHomeworks,
  fetchMaterials,
  fetchParticipants,
  fetchPrivateNote,
  fetchSummary,
  hasLessonBoardPages,
  isSchemaMissing,
  savePrivateNote,
  saveSummary,
  submitStudentFeedback,
} from '../../lib/liveLesson/api'
import { FEEDBACK_OPTIONS, feedbackLabel, isArchivedLesson, isClosedStatus, materialKindLabel } from '../../lib/liveLesson/status'
import { formatDuration, formatLessonDateTime } from '../../lib/liveLesson/time'
import useProtectedQuestionMedia from '../../hooks/useProtectedQuestionMedia'

const LessonBoard = lazy(() => import('../../components/liveLesson/LessonBoard'))

function MaterialLink({ reference }) {
  const { url, loading } = useProtectedQuestionMedia(reference)
  if (loading) return <span className="text-xs text-ink/55">Açılıyor…</span>
  if (!url) return <span className="text-xs text-ink/55">Dosyaya erişilemedi</span>
  return (
    <Button as="a" href={url} target="_blank" rel="noreferrer" size="xs" variant="ghost">
      Aç
    </Button>
  )
}

/**
 * Ders sonu ekranı.
 *
 * "Dersi Bitir" dedikten sonra öğretmen boş bir ekrana düşmez; burada
 * dersin gerçek süresi, katılım, kullanılan materyaller ve tahta çıktısı
 * hazır bekler. Öğretmen özeti yazar, ödev verir, sonraki dersi planlar.
 *
 * ÖĞRETMENİN ÖZEL NOTU BU SAYFADA DA AYRI TUTULUR: `lesson_private_notes`
 * tablosuna yazılır, öğrenci görünümünde o tabloyu okuyan hiçbir sorgu
 * yoktur.
 */
export default function LessonSummaryPage({ archiveOnly = false }) {
  const { sessionId } = useParams()
  const { user, role } = useLessonAuth()
  const toast = useToast()
  const isTeacher = role === 'teacher'

  const [session, setSession] = useState(null)
  const [summary, setSummary] = useState(null)
  const [participants, setParticipants] = useState([])
  const [materials, setMaterials] = useState([])
  const [homeworks, setHomeworks] = useState([])
  const [privateNote, setPrivateNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [schemaMissing, setSchemaMissing] = useState(false)
  const [feedbackSaving, setFeedbackSaving] = useState(false)
  const [boardAvailable, setBoardAvailable] = useState(false)
  const [boardOpen, setBoardOpen] = useState(false)
  const { url: boardImageUrl, loading: boardImageLoading } = useProtectedQuestionMedia(summary?.board_image_url)

  const [form, setForm] = useState({ covered: '', publicNote: '', nextGoal: '' })
  const [homework, setHomework] = useState({ title: '', description: '', dueDate: '' })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    setSession(null)
    setBoardAvailable(false)
    setBoardOpen(false)
    try {
      const lesson = await fetchLesson(sessionId)
      if (!lesson || (archiveOnly && (role !== 'student' || lesson.student_id !== user?.id || !isArchivedLesson(lesson)))) {
        setError('not_found')
        return
      }
      setSession(lesson)

      const [sum, parts, mats, hws, boardPages] = await Promise.all([
        fetchSummary(sessionId).catch(() => null),
        fetchParticipants(sessionId).catch(() => []),
        fetchMaterials(sessionId).catch(() => []),
        fetchLessonHomeworks(sessionId).catch(() => []),
        hasLessonBoardPages(sessionId).catch(() => null),
      ])
      setSummary(sum)
      setParticipants(parts)
      setMaterials(mats)
      setHomeworks(hws)
      setBoardAvailable(boardPages)
      if (sum) {
        setForm({
          covered: sum.covered_topics ?? '',
          publicNote: sum.public_note ?? '',
          nextGoal: sum.next_goal ?? '',
        })
      } else if (lesson.topic) {
        setForm((f) => ({ ...f, covered: lesson.topic }))
      }

      if (role === 'teacher') {
        const note = await fetchPrivateNote(sessionId).catch(() => null)
        setPrivateNote(note?.outcome_note ?? '')
      }
    } catch (err) {
      if (isSchemaMissing(err.cause ?? err)) setSchemaMissing(true)
      else setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [sessionId, role, archiveOnly, user?.id])

  useEffect(() => {
    load()
  }, [load])

  const attendance = useMemo(() => {
    const teacher = participants.find((p) => p.role === 'teacher')
    const student = participants.find((p) => p.role === 'student')
    return { teacher, student }
  }, [participants])

  const realDuration = useMemo(() => {
    if (session?.started_at && session?.ended_at) {
      return Math.round((new Date(session.ended_at) - new Date(session.started_at)) / 1000)
    }
    const longest = participants.reduce((max, p) => Math.max(max, p.total_seconds || 0), 0)
    return longest
  }, [session, participants])

  async function handleSave(share) {
    if (!session) return
    setSaving(true)
    try {
      const saved = await saveSummary(sessionId, {
        teacherId: session.teacher_id,
        studentId: session.student_id,
        covered_topics: form.covered.trim() || null,
        public_note: form.publicNote.trim() || null,
        next_goal: form.nextGoal.trim() || null,
        shared_with_student: share ?? summary?.shared_with_student ?? false,
        completed_at: summary?.completed_at ?? new Date().toISOString(),
      })
      await savePrivateNote(sessionId, session.teacher_id, { outcome_note: privateNote.trim() || null })
      setSummary(saved)
      toast.success(share ? 'Özet öğrenciyle paylaşıldı' : 'Ders özeti kaydedildi')
    } catch (err) {
      toast.error('Ders özeti kaydedilemedi', { description: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function handleHomework() {
    if (!homework.title.trim() || !session) return
    setSaving(true)
    try {
      await createLessonHomework({
        sessionId,
        studentId: session.student_id,
        teacherId: session.teacher_id,
        title: homework.title.trim(),
        description: homework.description.trim(),
        dueDate: homework.dueDate,
      })
      setHomework({ title: '', description: '', dueDate: '' })
      setHomeworks(await fetchLessonHomeworks(sessionId))
      toast.success('Ödev oluşturuldu')
    } catch (err) {
      toast.error('Ödev oluşturulamadı', { description: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (schemaMissing) {
    return (
      <AppShell title="Ders Özeti" subtitle="Canlı ders">
        <SchemaMissingNotice />
      </AppShell>
    )
  }

  if (!loading && (error === 'not_found' || !session)) {
    return (
      <AppShell title="Ders Özeti" subtitle="Canlı ders" width="narrow">
        <EmptyState
          icon={ShieldAlert}
          title="Ders bulunamadı"
          description="Bu ders silinmiş olabilir ya da bu derse erişim yetkin yok."
          action={
            <Button as={Link} to={archiveOnly ? '/ders-gecmisi' : isTeacher ? '/ogretmen/canli-dersler' : '/canli-dersler'}>
              Derslerime dön
            </Button>
          }
        />
      </AppShell>
    )
  }

  const counterpart = isTeacher ? session?.student : session?.teacher

  return (
    <AppShell
      title="Ders Özeti"
      subtitle={session?.title}
      width="narrow"
      loading={loading}
      loadingLabel="Ders özeti hazırlanıyor…"
    >
      {error && error !== 'not_found' && (
        <Alert tone="danger" title="Özet yüklenemedi">
          {error}
        </Alert>
      )}

      {session && (
        <>
          {/* Ders künyesi */}
          <Card variant="highlight" className="overflow-hidden">
            <CardBody className="flex flex-col gap-4 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-2xs font-bold uppercase tracking-[0.08em] text-brand-700">
                <CheckCircle2 className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                Ders kaydı
              </div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-ink">{session.title}</h1>
                  <p className="mt-1.5 text-pretty text-sm text-ink/65">
                    {counterpart?.full_name}
                    {session.subject ? ` · ${session.subject}` : ''}
                    {session.topic ? ` · ${session.topic}` : ''}
                  </p>
                </div>
                {archiveOnly && !isClosedStatus(session.status)
                  ? <Badge tone="neutral">Geçmiş kayıt</Badge>
                  : <LessonStatusBadge status={session.status} />}
              </div>

              <p className="flex items-center gap-1.5 text-sm tabular-nums text-ink/65">
                <Clock className="h-4 w-4 text-ink/40" aria-hidden="true" />
                {formatLessonDateTime(session.scheduled_start)}
              </p>

              <div className="grid overflow-hidden rounded-card border border-line bg-surface-muted/65 sm:grid-cols-3 sm:divide-x sm:divide-line">
                <div className="px-4 py-3.5">
                  <p className="flex items-center gap-1.5 text-2xs text-ink/55">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Gerçek süre
                  </p>
                  <p className="mt-1.5 font-display text-xl font-bold tabular-nums leading-none text-ink">
                    {realDuration ? formatDuration(realDuration) : '—'}
                  </p>
                </div>
                {[
                  { key: 'teacher', label: 'Öğretmen', data: attendance.teacher },
                  { key: 'student', label: 'Öğrenci', data: attendance.student },
                ].map((row) => (
                  <div key={row.key} className="border-t border-line px-4 py-3.5 sm:border-t-0">
                    <p className="flex items-center gap-1.5 text-2xs text-ink/55">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {row.label}
                    </p>
                    <p className="mt-1.5 font-display text-lg font-bold tabular-nums leading-tight text-ink">
                      {row.data ? (row.data.attended ? formatDuration(row.data.total_seconds) : 'Katılmadı') : 'Kayıt yok'}
                    </p>
                    {row.data?.reconnect_count > 1 && (
                      <p className="text-2xs text-ink/50">{row.data.reconnect_count} kez bağlandı</p>
                    )}
                  </div>
                ))}
              </div>

              {session.cancel_reason && (
                <Alert tone="warning" title="İptal gerekçesi">
                  {session.cancel_reason}
                </Alert>
              )}
            </CardBody>
          </Card>

          {/* Tahta çıktısı */}
          {summary?.board_image_url && (
            <PageSection title="Tahta çıktısı" description="Dersin son tahta görüntüsü">
              <Card>
                <CardBody>
                  {boardImageUrl ? (
                    <img src={boardImageUrl} alt="Ders tahtasının son hâli" className="w-full rounded-card border border-line" />
                  ) : (
                    <p className="text-sm text-ink/65" role="status">{boardImageLoading ? 'Tahta görüntüsü yükleniyor…' : 'Tahta görüntüsüne erişilemedi.'}</p>
                  )}
                </CardBody>
              </Card>
            </PageSection>
          )}

          {boardAvailable && (
            <PageSection title="Ders tahtası" description="Derste kaydedilen sayfaları incele">
              <Button variant="secondary" onClick={() => setBoardOpen((open) => !open)} aria-expanded={boardOpen}>
                {boardOpen ? 'Tahtayı kapat' : 'Tahta sayfalarını aç'}
              </Button>
              {boardOpen && (
                <Suspense fallback={<PageLoader label="Tahta yükleniyor…" />}>
                  <LessonBoard key={sessionId} sessionId={sessionId} userId={user?.id} canEdit={false}
                    isTeacher={false} className="mt-3 h-[min(65vh,660px)] min-h-[320px] flex-none" />
                </Suspense>
              )}
            </PageSection>
          )}
          {boardAvailable === null && <Alert tone="warning" title="Tahta sayfaları kontrol edilemedi" />}

          {/* Kullanılan materyaller */}
          {materials.length > 0 && (
            <PageSection title="Kullanılan materyaller" description={`${materials.length} kaynak ders akışında kullanıldı`}>
              <Card>
                <CardBody padding="none" className="divide-y divide-line px-5">
                  {(isTeacher ? materials : materials.filter((m) => m.visible_to_student)).map((m) => (
                    <div key={m.id} className="flex items-center gap-3 py-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-btn bg-brand-500/10 text-brand-700 ring-1 ring-inset ring-brand-500/15">
                        <ClipboardList className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{m.title}</p>
                        <p className="text-xs text-ink/55">{materialKindLabel(m.kind)}</p>
                      </div>
                      {m.url && <MaterialLink reference={m.url} />}
                    </div>
                  ))}
                </CardBody>
              </Card>
            </PageSection>
          )}

          {isTeacher ? (
            /* ---------------- ÖĞRETMEN GÖRÜNÜMÜ ---------------- */
            <>
              <PageSection title="Ders özeti" description="Dersin sonucunu öğrenci için net ve uygulanabilir hâle getir">
                <Card variant="highlight">
                  <CardBody className="flex flex-col gap-4">
                    <Field label="İşlenen konular">
                      {({ id }) => (
                        <Input
                          id={id}
                          value={form.covered}
                          onChange={(e) => setForm((f) => ({ ...f, covered: e.target.value }))}
                          placeholder="Örn. Zincir kuralı, bileşke fonksiyon türevi"
                        />
                      )}
                    </Field>

                    <Field label="Öğrenciye açık değerlendirme">
                      {({ id }) => (
                        <Textarea
                          id={id}
                          value={form.publicNote}
                          onChange={(e) => setForm((f) => ({ ...f, publicNote: e.target.value }))}
                          rows={3}
                          placeholder="Örn. Tanımı iyi kavradın, işlem hatalarına dikkat etmelisin."
                        />
                      )}
                    </Field>

                    <Field label="Sonraki ders hedefi">
                      {({ id }) => (
                        <Input
                          id={id}
                          value={form.nextGoal}
                          onChange={(e) => setForm((f) => ({ ...f, nextGoal: e.target.value }))}
                          placeholder="Örn. Ters türev ve temel integral"
                        />
                      )}
                    </Field>

                    <Field
                      label={
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          Sana özel not
                        </span>
                      }
                      hint="Öğrenciye hiçbir ekranda gösterilmez."
                    >
                      {({ id, describedBy }) => (
                        <Textarea
                          id={id}
                          aria-describedby={describedBy}
                          value={privateNote}
                          onChange={(e) => setPrivateNote(e.target.value)}
                          rows={3}
                        />
                      )}
                    </Field>

                    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                      <Button loading={saving} onClick={() => handleSave(undefined)} variant="secondary">
                        Kaydet
                      </Button>
                      <Button loading={saving} icon={Send} onClick={() => handleSave(true)}>
                        Özeti Öğrenciyle Paylaş
                      </Button>
                      {summary?.shared_with_student && (
                        <Badge tone="success" icon={CheckCircle2} size="sm">
                          Paylaşıldı
                        </Badge>
                      )}
                    </div>

                    {summary?.student_feedback && (
                      <Alert tone="info" title="Öğrencinin geri bildirimi">
                        {feedbackLabel(summary.student_feedback)}
                      </Alert>
                    )}
                  </CardBody>
                </Card>
              </PageSection>

              <PageSection title="Ödev" description="Dersin devamını tek bir somut görevle bağla">
                <Card variant="outline">
                  <CardBody className="flex flex-col gap-4">
                    {homeworks.length > 0 && (
                      <ul className="flex flex-col divide-y divide-line">
                        {homeworks.map((h) => (
                          <li key={h.id} className="flex items-center gap-3 py-2.5">
                            <ClipboardList className="h-4 w-4 shrink-0 text-ink/40" aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate text-sm text-ink">{h.title}</span>
                            <Badge tone={h.status === 'Tamamlandı' ? 'success' : 'warning'} size="sm">
                              {h.status}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}

                    <Field label="Ödev başlığı">
                      {({ id }) => (
                        <Input
                          id={id}
                          value={homework.title}
                          onChange={(e) => setHomework((h) => ({ ...h, title: e.target.value }))}
                          placeholder="Örn. Zincir kuralı — 20 soru"
                        />
                      )}
                    </Field>
                    <Field label="Açıklama">
                      {({ id }) => (
                        <Textarea
                          id={id}
                          value={homework.description}
                          onChange={(e) => setHomework((h) => ({ ...h, description: e.target.value }))}
                          rows={2}
                        />
                      )}
                    </Field>
                    <Field label="Son teslim">
                      {({ id }) => (
                        <Input
                          id={id}
                          type="date"
                          value={homework.dueDate}
                          onChange={(e) => setHomework((h) => ({ ...h, dueDate: e.target.value }))}
                        />
                      )}
                    </Field>
                    <div>
                      <Button
                        variant="secondary"
                        icon={ClipboardList}
                        loading={saving}
                        disabled={!homework.title.trim()}
                        onClick={handleHomework}
                      >
                        Ödevi Ver
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </PageSection>

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <Button as={Link} to="/ogretmen/canli-dersler/yeni" variant="secondary" icon={CalendarPlus}>
                  Sonraki Dersi Planla
                </Button>
                <Button as={Link} to="/ogretmen/canli-dersler" variant="ghost">
                  Derslerime dön
                </Button>
              </div>
            </>
          ) : (
            /* ---------------- ÖĞRENCİ GÖRÜNÜMÜ ---------------- */
            <>
              {summary?.shared_with_student ? (
                <>
                  <PageSection title="Öğretmeninden">
                    <Card>
                      <CardBody className="flex flex-col gap-3">
                        {summary.covered_topics && (
                          <div>
                            <p className="text-2xs font-bold uppercase tracking-wide text-ink/45">
                              İşlenen konular
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-ink">{summary.covered_topics}</p>
                          </div>
                        )}
                        {summary.public_note && (
                          <div>
                            <p className="text-2xs font-bold uppercase tracking-wide text-ink/45">
                              Değerlendirme
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-ink">{summary.public_note}</p>
                          </div>
                        )}
                        {summary.next_goal && (
                          <div>
                            <p className="text-2xs font-bold uppercase tracking-wide text-ink/45">
                              Sonraki ders hedefi
                            </p>
                            <p className="mt-1 text-sm font-medium leading-relaxed text-brand-700">
                              {summary.next_goal}
                            </p>
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </PageSection>

                  {homeworks.length > 0 && (
                    <PageSection title="Bu dersten verilen ödev">
                      <Card>
                        <CardBody padding="none" className="divide-y divide-line px-5">
                          {homeworks.map((h) => (
                            <div key={h.id} className="flex items-center gap-3 py-3">
                              <ClipboardList className="h-4 w-4 shrink-0 text-ink/40" aria-hidden="true" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-ink">{h.title}</p>
                                {h.description && <p className="truncate text-xs text-ink/55">{h.description}</p>}
                              </div>
                              <Badge tone={h.status === 'Tamamlandı' ? 'success' : 'warning'} size="sm">
                                {h.status}
                              </Badge>
                            </div>
                          ))}
                        </CardBody>
                      </Card>
                    </PageSection>
                  )}

                  {!archiveOnly && <PageSection
                    title="Dersi nasıl anladın?"
                    description="Yanıtın öğretmenine gider, sonraki dersi buna göre planlar."
                  >
                    <div className="flex flex-wrap gap-2">
                      {FEEDBACK_OPTIONS.map((option) => {
                        const active = summary.student_feedback === option.value
                        return (
                          <Button
                            key={option.value}
                            variant={active ? 'primary' : 'secondary'}
                            loading={feedbackSaving}
                            aria-pressed={active}
                            icon={active ? CheckCircle2 : undefined}
                            onClick={async () => {
                              setFeedbackSaving(true)
                              try {
                                await submitStudentFeedback(sessionId, option.value)
                                setSummary((s) => ({ ...s, student_feedback: option.value }))
                                toast.success('Geri bildirimin kaydedildi')
                              } catch (err) {
                                toast.error('Geri bildirim kaydedilemedi', { description: err.message })
                              } finally {
                                setFeedbackSaving(false)
                              }
                            }}
                          >
                            {option.label}
                          </Button>
                        )
                      })}
                    </div>
                  </PageSection>}
                </>
              ) : (
                <EmptyState
                  icon={Clock}
                  title="Ders özeti henüz paylaşılmadı"
                  description="Öğretmenin özeti hazırlayıp paylaştığında burada göreceksin. Dersin tahta çıktısı ve materyalleri hazır olduğunda da bu sayfada olur."
                />
              )}

              <Button as={Link} to={archiveOnly ? '/ders-gecmisi' : '/canli-dersler'} variant="ghost">
                Derslerime dön
              </Button>
            </>
          )}
        </>
      )}
    </AppShell>
  )
}
