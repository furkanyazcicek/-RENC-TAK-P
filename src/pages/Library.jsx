import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronRight,
  FileStack,
  FolderOpen,
  Library as LibraryIcon,
  Plus,
  Search,
} from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { cn } from '../lib/cn'
import { colorForKey } from '../lib/chartTheme'
import { libraryPath, slugifyLibraryValue } from '../lib/libraryRoutes'
import {
  createGradeLibraryData,
  gradeCollectionFor,
  isGradeCollectionKey,
  topicSourceIds,
} from '../data/highSchoolCurriculum'
import { emekliKonuMu } from '../content/emekliKonular'
import LibraryNoteForm from '../components/LibraryNoteForm'
import LibraryNoteCard from '../components/LibraryNoteCard'
import LessonEditor from '../components/lessons/LessonEditor'
import StructuredLessonCard from '../components/lessons/StructuredLessonCard'
import LibraryCategorySelector, { LibraryHeading, SubjectChoice } from '../components/library/LibraryCategorySelector'
import { Alert, AppShell, Badge, Button, EmptyState, Input, Modal } from '../components/ui'
import { Panel } from '../components/dashboard'

export default function Library() {
  const navigate = useNavigate()
  const { examType: routeExamType, subjectSlug, topicSlug } = useParams()
  const { role } = useAuth()
  const isTeacher = role === 'teacher'

  const [subjects, setSubjects] = useState([])
  const [topics, setTopics] = useState([])
  const [noteCounts, setNoteCounts] = useState({}) // topic_id -> adet
  const [notesByTopic, setNotesByTopic] = useState({})
  const [lessonsByTopic, setLessonsByTopic] = useState({})
  const [loading, setLoading] = useState(true)
  const [loadWarning, setLoadWarning] = useState(false)

  const [examType, setExamType] = useState(null)
  const [subjectId, setSubjectId] = useState(null)
  const [topicId, setTopicId] = useState(null)
  const [search, setSearch] = useState('')
  const [noteFormOpen, setNoteFormOpen] = useState(false)
  const [lessonEditorOpen, setLessonEditorOpen] = useState(false)
  const [editingLesson, setEditingLesson] = useState(null)

  const load = useCallback(async () => {
    const [subjectsRes, topicsRes, notesRes, lessonsRes] = await Promise.all([
      supabase.from('library_subjects').select('*').order('exam_type').order('order_index'),
      supabase.from('library_topics').select('*').order('order_index'),
      supabase.from('library_notes').select('topic_id'),
      supabase.from('structured_lessons').select('id, topic_id, title'),
    ])

    setLoadWarning(Boolean(subjectsRes.error || topicsRes.error || notesRes.error || lessonsRes.error))
    const subjectRows = subjectsRes.data ?? []
    const topicRows = [...(topicsRes.data ?? [])]
    topicRows.sort((a, b) => (a.order_index ?? 999) - (b.order_index ?? 999))

    const counts = {}
    ;(notesRes.data ?? []).forEach((n) => {
      counts[n.topic_id] = (counts[n.topic_id] || 0) + 1
    })
    ;(lessonsRes.data ?? []).forEach((lesson) => {
      counts[lesson.topic_id] = (counts[lesson.topic_id] || 0) + 1
    })
    // Müfredattan düşmüş eski başlıklar listede yer kaplamasın. İçine bir
    // not ya da ders girmişse yine gösterilir; kimse içerik kaybetmez.
    const gorunurKonular = topicRows.filter((row) => {
      const subject = subjectRows.find((item) => item.id === row.subject_id)
      if (!subject) return true
      if (!emekliKonuMu({ examType: subject.exam_type, subject: subject.name, topic: row.name })) return true
      return (counts[row.id] ?? 0) > 0
    })

    const gradeData = createGradeLibraryData(subjectRows, gorunurKonular)
    gradeData.topics.forEach((topic) => {
      counts[topic.id] = topic.source_topic_ids.reduce(
        (sum, sourceTopicId) => sum + (counts[sourceTopicId] ?? 0),
        0
      )
    })

    setSubjects([...subjectRows, ...gradeData.subjects])
    setTopics([...gorunurKonular, ...gradeData.topics])
    setNoteCounts(counts)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // URL kütüphanedeki gerçek konumu temsil eder. Böylece not bağlantısı
  // paylaşılabilir ve geri/ileri tuşları önceki seçimlere döner.
  useEffect(() => {
    const nextExam = routeExamType?.toUpperCase() ?? null
    const nextSubject = subjects.find(
      (subject) => subject.exam_type === nextExam && slugifyLibraryValue(subject.name) === subjectSlug
    )
    const nextTopic = topics.find(
      (topic) => topic.subject_id === nextSubject?.id && slugifyLibraryValue(topic.name) === topicSlug
    )
    setExamType(nextExam)
    setSubjectId(nextSubject?.id ?? null)
    setTopicId(nextTopic?.id ?? null)
  }, [routeExamType, subjectSlug, topicSlug, subjects, topics])

  const loadNotesForTopic = useCallback(async (id) => {
    const targetTopic = topics.find((topic) => topic.id === id)
    const sourceIds = topicSourceIds(targetTopic)
    if (sourceIds.length === 0) {
      setNotesByTopic((prev) => ({ ...prev, [id]: [] }))
      setLessonsByTopic((prev) => ({ ...prev, [id]: [] }))
      setNoteCounts((prev) => ({ ...prev, [id]: 0 }))
      return
    }

    const [{ data: notes }, { data: lessons }] = await Promise.all([
      supabase
      .from('library_notes')
      .select('*')
      .in('topic_id', sourceIds)
      .order('created_at', { ascending: false }),
      // Konu içi sıra `order_index`ten gelir. Eskiden `updated_at desc`
      // ile diziliyordu: öğretmen eski bir dersi düzeltince o ders listenin
      // başına fırlıyor, öğrenci alt konuları ters sırada görüyordu.
      supabase
        .from('structured_lessons')
        .select('*')
        .in('topic_id', sourceIds)
        .order('order_index', { ascending: true })
        .order('created_at', { ascending: true }),
    ])
    setNotesByTopic((prev) => ({ ...prev, [id]: notes ?? [] }))
    setLessonsByTopic((prev) => ({ ...prev, [id]: lessons ?? [] }))
    setNoteCounts((prev) => ({ ...prev, [id]: (notes ?? []).length + (lessons ?? []).length }))
  }, [topics])

  useEffect(() => {
    if (topicId) loadNotesForTopic(topicId)
  }, [topicId, loadNotesForTopic])

  // Seviye değişince arama kutusu sıfırlanır — bir önceki seviyenin
  // aramasının yeni listeyi boş göstermesi kafa karıştırıcı olurdu.
  useEffect(() => {
    setSearch('')
  }, [examType, subjectId, topicId])

  /* --- Türetilen veriler --- */

  const topicsBySubject = useMemo(() => {
    const map = {}
    topics.forEach((t) => {
      if (!map[t.subject_id]) map[t.subject_id] = []
      map[t.subject_id].push(t)
    })
    return map
  }, [topics])

  const statsFor = useCallback(
    (subjectList) => {
      const subjectIds = new Set(subjectList.map((s) => s.id))
      const relevantTopics = topics.filter((t) => subjectIds.has(t.subject_id))
      const notes = relevantTopics.reduce((sum, t) => sum + (noteCounts[t.id] || 0), 0)
      return { topics: relevantTopics.length, notes }
    },
    [topics, noteCounts]
  )

  const subjectsForExam = useMemo(
    () => subjects.filter((s) => s.exam_type === examType),
    [subjects, examType]
  )

  const topicsForSubject = useMemo(
    () => topicsBySubject[subjectId] ?? [],
    [topicsBySubject, subjectId]
  )

  const selectedSubject = subjects.find((s) => s.id === subjectId)
  const selectedTopic = topics.find((t) => t.id === topicId)
  const currentCollection = gradeCollectionFor(examType)
  const isGradeContext = isGradeCollectionKey(examType)
  const currentNotes = notesByTopic[topicId] ?? []
  const currentLessons = useMemo(() => (
    [...(lessonsByTopic[topicId] ?? [])].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
  ), [lessonsByTopic, topicId])
  const totalCurrentItems = currentNotes.length + currentLessons.length

  const examSubjects = useMemo(
    () => subjects.filter((subject) => !subject.is_grade_collection),
    [subjects]
  )
  const examTopics = useMemo(
    () => topics.filter((topic) => !topic.is_grade_collection),
    [topics]
  )
  const q = search.trim().toLocaleLowerCase('tr-TR')
  const visibleSubjects = q
    ? subjectsForExam.filter((s) => s.name?.toLocaleLowerCase('tr-TR').includes(q))
    : subjectsForExam
  const visibleTopics = q
    ? topicsForSubject.filter((t) => t.name?.toLocaleLowerCase('tr-TR').includes(q))
    : topicsForSubject

  const statsForKey = useCallback(
    (key) => {
      const list = subjects.filter((subject) => subject.exam_type === key)
      const stats = statsFor(list)
      return { subjects: list.length, topics: stats.topics, items: stats.notes }
    },
    [statsFor, subjects]
  )

  function go(payload) {
    navigate(libraryPath('notes', payload))
  }

  function resetToRoot() { navigate('/kutuphane/notlar') }

  const crumbs = [
    { label: 'Ders Kütüphanesi', onClick: () => navigate('/kutuphane') },
    { label: 'Konu Kütüphanesi', onClick: resetToRoot },
  ]
  if (examType) {
    crumbs.push({
      label: currentCollection?.label ?? examType,
      onClick: () => go({ examType }),
    })
  }
  if (selectedSubject) {
    crumbs.push({ label: selectedSubject.name, onClick: () => go({ examType, subject: selectedSubject }) })
  }
  if (selectedTopic) crumbs.push({ label: selectedTopic.name })

  // Sınıf koleksiyonları mevcut sınav konularını referanslayabilir;
  // toplamda aynı notu ikinci kez saymamak için yalnız kaynak konular toplanır.
  const totalNotes = examTopics.reduce((sum, topic) => sum + (noteCounts[topic.id] || 0), 0)

  return (
    <AppShell
      title="Konu Kütüphanesi"
      loading={loading}
      loadingLabel="Kütüphane yükleniyor…"
      showPageIntro={false}
    >
      <LibraryHeading items={crumbs}>
        {!examType && !loadWarning && (
          <p>{examSubjects.length} ders · {examTopics.length} konu · {totalNotes} not</p>
        )}
      </LibraryHeading>

      {loadWarning && (
        <Alert tone="warning" title="Kütüphanenin bir kısmı yüklenemedi.">
          <Button variant="secondary" size="sm" className="mt-2" onClick={() => {
            setLoading(true)
            load()
          }}>
            Yeniden dene
          </Button>
        </Alert>
      )}

      {/* LEVEL 1 — Kullanım amacı: sınav veya sınıf */}
      {!examType && (
        <LibraryCategorySelector
          statsForKey={loadWarning ? undefined : statsForKey}
          onSelect={(key) => go({ examType: key })}
        />
      )}

      {/* LEVEL 2 — Dersler */}
      {examType && !subjectId && (
        <Panel
          title="Dersler"
          icon={LibraryIcon}
          action={
            subjectsForExam.length > 6 ? (
              <Input
                icon={Search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ders ara…"
                aria-label="Derslerde ara"
                className="h-9 w-full py-0 text-xs sm:w-44"
              />
            ) : (
              <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={resetToRoot}>
                Kategori seçimi
              </Button>
            )
          }
        >
          {visibleSubjects.length === 0 ? (
            <EmptyState
              icon={LibraryIcon}
              title={q ? 'Aramanla eşleşen ders yok' : 'Bu sınav türü için ders eklenmemiş'}
              compact
            />
          ) : (
            <div className="library-subjects">
              {visibleSubjects.map((s) => {
                const subjectTopics = topicsBySubject[s.id] ?? []
                const notes = subjectTopics.reduce((sum, t) => sum + (noteCounts[t.id] || 0), 0)
                return (
                  <SubjectChoice key={s.id} subject={s} onSelect={subject => go({ examType, subject })}>
                    {subjectTopics.length} konu{notes > 0 && ` · ${notes} not`}
                  </SubjectChoice>
                )
              })}
            </div>
          )}
        </Panel>
      )}

      {/* LEVEL 3 — Konular */}
      {subjectId && !topicId && (
        <Panel
          title={`${topicsForSubject.length} konu`}
          icon={FolderOpen}
          iconTone={colorForKey(selectedSubject?.name)}
          padding={false}
          action={
            topicsForSubject.length > 8 ? (
              <Input
                icon={Search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Konu ara…"
                aria-label="Konularda ara"
                className="h-9 w-full py-0 text-xs sm:w-44"
              />
            ) : (
              <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => go({ examType })}>
                {currentCollection?.label ?? examType} dersleri
              </Button>
            )
          }
        >
          {visibleTopics.length === 0 ? (
            <div className="px-5 pb-5">
              <EmptyState
                icon={FolderOpen}
                title={q ? 'Aramanla eşleşen konu yok' : 'Bu ders için konu eklenmemiş'}
                compact
              />
            </div>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {visibleTopics.map((t) => {
                const count = noteCounts[t.id] || 0
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => go({ examType, subject: selectedSubject, topic: t })}
                      className="focus-ring flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-muted sm:px-5"
                    >
                      <span
                        className={cn(
                          'grid h-9 w-9 shrink-0 place-items-center rounded-lg',
                          count > 0 ? 'bg-brand-50 text-brand-600' : 'bg-surface-sunken text-ink/45'
                        )}
                      >
                        <FolderOpen className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 break-words font-medium leading-5 text-ink">{t.name}</span>
                      {count > 0 ? (
                        <Badge tone="brand" size="sm" icon={FileStack}>
                          {count} not
                        </Badge>
                      ) : (
                        <span className="shrink-0 text-2xs text-ink/45">not yok</span>
                      )}
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink/45" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>
      )}

      {/* LEVEL 4 — İçerik / Notlar */}
      {topicId && (
        <Panel
          title={`${totalCurrentItems} ders notu`}
          icon={FileStack}
          iconTone={colorForKey(selectedSubject?.name)}
          action={
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => go({ examType, subject: selectedSubject })}>
                <span className="hidden sm:inline">Konular</span>
              </Button>
              {isTeacher && !isGradeContext && (
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" icon={Plus} onClick={() => setNoteFormOpen(true)}>
                    <span className="hidden sm:inline">Dosya notu</span>
                  </Button>
                  <Button size="sm" icon={Plus} onClick={() => { setEditingLesson(null); setLessonEditorOpen(true) }}>
                    Ders oluştur
                  </Button>
                </div>
              )}
            </div>
          }
        >
          {totalCurrentItems === 0 ? (
            <EmptyState
              icon={FileStack}
              title="Bu konu için ders notu yok"
              action={
                isTeacher && !isGradeContext ? (
                  <Button icon={Plus} onClick={() => { setEditingLesson(null); setLessonEditorOpen(true) }}>
                    Bu Konuya Ders Oluştur
                  </Button>
                ) : null
              }
              compact
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {currentLessons.map((lesson) => (
                <StructuredLessonCard
                  key={lesson.id}
                  lesson={lesson}
                  canManage={isTeacher && !lesson.is_bundled}
                  onEdit={(selected) => { setEditingLesson(selected); setLessonEditorOpen(true) }}
                />
              ))}
              {currentNotes.map((note) => (
                <LibraryNoteCard
                  key={note.id}
                  note={note}
                  canManage={isTeacher}
                  onDeleted={() => loadNotesForTopic(topicId)}
                />
              ))}
              </div>
            </>
          )}
        </Panel>
      )}

      {isTeacher && !isGradeContext && (
        <Modal
          open={noteFormOpen}
          onClose={() => setNoteFormOpen(false)}
          title="Yeni Ders Notu"
          description={
            selectedTopic ? `${selectedSubject?.name} · ${selectedTopic.name}` : undefined
          }
          maxWidth="max-w-xl"
        >
          <LibraryNoteForm
            topicId={topicId}
            subjectId={selectedTopic?.subject_id}
            topicName={selectedTopic?.name}
            topicOrderIndex={selectedTopic?.order_index}
            onAdded={(persistedTopicId) => {
              setNoteFormOpen(false)
              if (persistedTopicId !== topicId) load()
              else loadNotesForTopic(topicId)
            }}
          />
        </Modal>
      )}

      {isTeacher && !isGradeContext && (
        <Modal
          open={lessonEditorOpen}
          onClose={() => setLessonEditorOpen(false)}
          title={editingLesson ? 'Ders Notunu Düzenle' : 'Yeni Structured Ders'}
          description={selectedTopic ? `${selectedSubject?.name} · ${selectedTopic.name}` : undefined}
          maxWidth="max-w-3xl"
        >
          <LessonEditor
            topicId={topicId}
            lesson={editingLesson}
            onCancel={() => setLessonEditorOpen(false)}
            onSaved={() => {
              setLessonEditorOpen(false)
              setEditingLesson(null)
              loadNotesForTopic(topicId)
            }}
          />
        </Modal>
      )}
    </AppShell>
  )
}
