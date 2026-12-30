import { useCallback, useEffect, useMemo, useState } from 'react'
import { readPublishedQuestionSets } from '../lib/questionLibraryRemote.js'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  Clock3,
  FolderOpen,
  Search,
} from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import { colorForKey } from '../lib/chartTheme'
import {
  loadQuestionProgressForSets,
} from '../lib/questionLibrary'
import {
  resolveQuestionLibraryRemoteData,
} from '../lib/questionLibraryCatalog'
import {
  indexLatestQuestionProgress,
  progressForQuestionSet,
  summarizeQuestionProgress,
} from '../lib/questionProgress'

import { emekliKonuMu } from '../content/emekliKonular'
import { useAuth } from '../context/AuthContext'
import { libraryPath, slugifyLibraryValue } from '../lib/libraryRoutes'
import {
  createGradeLibraryData,
  gradeCollectionFor,
  topicSourceIds,
} from '../data/highSchoolCurriculum'
import {
  AppShell,
  Alert,
  Badge,
  Button,
  EmptyState,
  Input,
  ProgressBar,
  Skeleton,
} from '../components/ui'
import { Panel } from '../components/dashboard'
import LibraryCategorySelector, { LibraryHeading, SubjectChoice } from '../components/library/LibraryCategorySelector'

const DIFFICULTY_LABELS = {
  very_easy: 'Çok Kolay',
  easy: 'Kolay',
  medium: 'Orta',
  hard: 'Zor',
}

function TopicProgressOverview({ state, summary }) {
  if (state === 'loading') {
    return (
      <div className="mb-6 border-b border-line pb-5" aria-label="Test ilerlemesi yükleniyor">
        <div className="mb-3 flex items-center justify-between gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-2.5 rounded-full" />
      </div>
    )
  }

  if (state === 'unavailable') {
    return (
      <div className="mb-6 border-b border-line pb-5" role="status">
        <p className="text-sm font-semibold text-ink">Test ilerlemen şu anda görüntülenemiyor.</p>
        <p className="mt-1 text-xs leading-relaxed text-ink/60">İstersen testlere devam edebilirsin; kayıtlı sonuçların silinmedi.</p>
      </div>
    )
  }

  if (state !== 'ready' || summary.total === 0) return null

  return (
    <div className="mb-6 border-b border-line pb-5" role="status" aria-live="polite">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-sm font-bold text-ink">Bu konudaki ilerlemen</p>
          <p className="mt-0.5 text-xs text-ink/60">
            {summary.completed} test tamamlandı
            {summary.inProgress > 0 ? ` · ${summary.inProgress} test devam ediyor` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {summary.inProgress > 0 && <Badge tone="aqua" size="sm" icon={Clock3}>{summary.inProgress} devam ediyor</Badge>}
          <Badge tone="neutral" size="sm">{summary.notStarted} başlanmadı</Badge>
        </div>
      </div>
      <ProgressBar
        value={summary.completed}
        max={summary.total}
        tone="aqua"
        size="sm"
        label={`${summary.completed} / ${summary.total} test tamamlandı`}
        showValue
      />
    </div>
  )
}

function QuestionSetCard({ questionSet, progress, progressState, onOpen }) {
  const catalogTotal = questionSet.question_count ?? questionSet.questions?.length ?? 0
  const totalCount = progress?.totalCount || catalogTotal
  const completed = progress?.status === 'completed'
  const inProgress = progress?.status === 'in_progress'
  const buttonLabel = completed ? 'Sonucu Gör' : inProgress ? 'Devam Et' : 'Teste Başla'
  const difficulty = questionSet.difficulty === 'hard' || questionSet.type === 'mastery'
    ? 'Zor'
    : DIFFICULTY_LABELS[questionSet.difficulty] ?? 'Düzey belirtilmedi'

  return (
    <article className="library-test">
      <div className="min-w-0">
        <h3>{questionSet.title}</h3>
        <p>
          <span>{catalogTotal} soru</span>
          <span>{difficulty}</span>
        </p>
      </div>

      {progressState === 'loading' ? (
        <Skeleton className="h-4 w-full max-w-36 rounded-full" />
      ) : inProgress ? (
        <div>
          <Badge tone="aqua" size="sm" icon={Clock3}>Devam ediyor</Badge>
          <ProgressBar
            value={progress.answeredCount}
            max={totalCount}
            tone="aqua"
            size="sm"
            label={`${progress.answeredCount} / ${totalCount} soru yanıtlandı`}
            showValue
          />
        </div>
      ) : completed ? (
        <div>
          <Badge tone="success" size="sm" icon={CheckCircle2}>Tamamlandı</Badge>
          <p>
            <strong className="sr-only">Son deneme</strong>
            <span>{progress.correctCount} doğru</span>
            <span>{progress.wrongCount} yanlış</span>
            <span>{progress.emptyCount} boş</span>
          </p>
        </div>
      ) : progressState === 'ready' ? (
        <span className="text-xs text-ink/60">Başlanmadı</span>
      ) : null}

      <Button
        className="min-h-11"
        size="sm"
        variant={inProgress ? 'primary' : 'subtle'}
        onClick={onOpen}
      >
        {buttonLabel}
      </Button>
    </article>
  )
}

export default function QuestionLibrary() {
  const navigate = useNavigate()
  const { examType: routeExamType, subjectSlug, topicSlug } = useParams()
  const [searchParams] = useSearchParams()
  const { user, role, loading: authLoading } = useAuth()
  const visualProgressPreview = import.meta.env.DEV
    && searchParams.get('ilerleme-onizleme') === '1'
  const [subjects, setSubjects] = useState([])
  const [topics, setTopics] = useState([])
  const [setsByTopic, setSetsByTopic] = useState({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [remoteWarning, setRemoteWarning] = useState(false)
  const [search, setSearch] = useState('')
  const [progressView, setProgressView] = useState({
    scope: null,
    state: 'idle',
    progressByKey: {},
  })

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    setRemoteWarning(false)

    try {
      const results = await Promise.allSettled([
        supabase.from('library_subjects').select('*').order('exam_type').order('order_index'),
        supabase.from('library_topics').select('*').order('order_index'),
        readPublishedQuestionSets(supabase),
      ])
      const remote = resolveQuestionLibraryRemoteData(results)
      if (remote.errors.length > 0) {
        console.warn('Soru kütüphanesinin çevrimiçi kaynağı kullanılamıyor:', remote.errors)
      }
      setRemoteWarning(remote.hasUnexpectedError)

      const grouped = {}
      remote.questionSets.forEach((set) => { (grouped[set.topic_id] ??= []).push(set) })
      const gradeData = createGradeLibraryData(remote.subjects, remote.topics)
      setSubjects([...remote.subjects, ...gradeData.subjects])
      setTopics([...remote.topics, ...gradeData.topics])
      setSetsByTopic(grouped)
    } catch (error) {
      console.error('Soru kütüphanesi yüklenemedi:', error)
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const examType = routeExamType?.toUpperCase() ?? null
  const currentCollection = gradeCollectionFor(examType)
  const selectedSubject = useMemo(() => subjects.find((subject) => subject.exam_type === examType && slugifyLibraryValue(subject.name) === subjectSlug), [subjects, examType, subjectSlug])
  const selectedTopic = useMemo(() => topics.find((topic) => topic.subject_id === selectedSubject?.id && slugifyLibraryValue(topic.name) === topicSlug), [topics, selectedSubject, topicSlug])
  const subjectsForExam = useMemo(() => subjects.filter((subject) => subject.exam_type === examType), [subjects, examType])
  const topicSetCount = useCallback((topic) => {
    const sourceIds = topicSourceIds(topic)
    return sourceIds.reduce((sum, id) => sum + (setsByTopic[id]?.length ?? 0), 0)
  }, [setsByTopic])

  // Müfredattan düşmüş eski başlıklar listede yer kaplamasın; içinde soru
  // seti varsa yine görünür (bkz. src/content/emekliKonular.js).
  const topicsFor = useCallback((subject) => {
    if (!subject) return []
    return topics.filter((topic) => {
      if (topic.subject_id !== subject.id) return false
      const retired = emekliKonuMu({
        examType: subject.exam_type,
        subject: subject.name,
        topic: topic.name,
      })
      return !retired || topicSetCount(topic) > 0
    })
  }, [topics, topicSetCount])
  const topicsForSubject = useMemo(() => topicsFor(selectedSubject), [topicsFor, selectedSubject])
  const questionSets = useMemo(() => {
    if (!selectedTopic) return []
    const sourceIds = topicSourceIds(selectedTopic)
    const remote = sourceIds
      .flatMap((id) => setsByTopic[id] ?? [])
      .map((set) => ({ ...set, source_code: 'db_question_test', content_id: String(set.id) }))
    return [...new Map(remote.map((set) => [set.id, set])).values()]
  }, [selectedTopic, setsByTopic])

  const showStudentProgress = role === 'student' || visualProgressPreview
  const progressScope = selectedTopic?.id && (user?.id || visualProgressPreview)
    ? `${visualProgressPreview ? 'preview' : user.id}:${selectedTopic.id}`
    : null

  useEffect(() => {
    if (visualProgressPreview && selectedTopic) {
      const previewRows = questionSets.slice(0, 2).map((questionSet, index) => ({
        id: index === 0
          ? '00000000-0000-4000-8000-000000000401'
          : '00000000-0000-4000-8000-000000000402',
        source_code: questionSet.source_code,
        content_id: questionSet.content_id ?? questionSet.id,
        content_revision: 'gorsel-onizleme',
        status: index === 0 ? 'completed' : 'in_progress',
        marked_count: index === 0 ? 9 : 4,
        total_count: questionSet.question_count ?? questionSet.questions?.length ?? 10,
        correct_count: index === 0 ? 6 : 0,
        wrong_count: index === 0 ? 3 : 0,
        empty_count: index === 0 ? 1 : 0,
        started_at: `2026-09-13T10:0${index}:00.000Z`,
        updated_at: `2026-09-13T10:1${index}:00.000Z`,
      }))
      setProgressView({
        scope: progressScope,
        state: 'ready',
        progressByKey: indexLatestQuestionProgress(previewRows),
      })
      return undefined
    }
    if (authLoading) return undefined
    if (role !== 'student' || !user?.id || !selectedTopic) {
      setProgressView({ scope: null, state: 'idle', progressByKey: {} })
      return undefined
    }

    let active = true
    setProgressView({ scope: progressScope, state: 'loading', progressByKey: {} })

    loadQuestionProgressForSets(user.id, questionSets).then((result) => {
      if (!active) return
      setProgressView({
        scope: progressScope,
        state: result.status === 'available' ? 'ready' : 'unavailable',
        progressByKey: result.progressByKey,
      })
    })

    return () => { active = false }
  }, [authLoading, progressScope, questionSets, role, selectedTopic, user?.id, visualProgressPreview])

  const progressState = progressView.scope === progressScope
    ? progressView.state
    : showStudentProgress && selectedTopic
      ? 'loading'
      : 'idle'
  const progressByKey = progressView.scope === progressScope ? progressView.progressByKey : {}
  const progressSummary = useMemo(
    () => summarizeQuestionProgress(questionSets, progressByKey),
    [progressByKey, questionSets]
  )

  const q = search.trim().toLocaleLowerCase('tr-TR')
  const visibleSubjects = q ? subjectsForExam.filter((subject) => subject.name.toLocaleLowerCase('tr-TR').includes(q)) : subjectsForExam
  const visibleTopics = q ? topicsForSubject.filter((topic) => topic.name.toLocaleLowerCase('tr-TR').includes(q)) : topicsForSubject
  const go = (payload) => navigate(libraryPath('questions', payload))
  const statsForKey = useCallback((key) => {
    const subjectList = subjects.filter((subject) => subject.exam_type === key)
    const subjectIds = new Set(subjectList.map((subject) => subject.id))
    const topicList = topics.filter((topic) => subjectIds.has(topic.subject_id))
    return {
      subjects: subjectList.length,
      topics: topicList.length,
      items: topicList.reduce((sum, topic) => sum + topicSetCount(topic), 0),
    }
  }, [subjects, topicSetCount, topics])

  const crumbs = [{ label: 'Ders Kütüphanesi', onClick: () => navigate('/kutuphane') }, { label: 'Soru Kütüphanesi', onClick: () => go() }]
  if (examType) crumbs.push({ label: currentCollection?.label ?? examType, onClick: () => go({ examType }) })
  if (selectedSubject) crumbs.push({ label: selectedSubject.name, onClick: () => go({ examType, subject: selectedSubject }) })
  if (selectedTopic) crumbs.push({ label: selectedTopic.name })

  if (loadError) {
    return (
      <AppShell title="Soru Kütüphanesi">
        <EmptyState
          icon={AlertCircle}
          title="Soru kütüphanesi yüklenemedi"
          description="Bağlantını kontrol edip yeniden deneyebilirsin. Kayıtlı test sonuçların bu durumdan etkilenmedi."
          action={<Button onClick={load}>Yeniden dene</Button>}
        />
      </AppShell>
    )
  }

  return <AppShell title="Soru Kütüphanesi" loading={loading} loadingLabel="Soru kütüphanesi yükleniyor…" showPageIntro={false}>
    <LibraryHeading items={crumbs} />

    {remoteWarning && (
      <Alert tone="warning" title="Çevrimiçi soru setlerine ulaşılamadı">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>Bağlantını kontrol edip yeniden dene.</span>
          <Button variant="ghost" size="sm" onClick={load}>Yeniden dene</Button>
        </div>
      </Alert>
    )}

    {!examType && <LibraryCategorySelector statsForKey={statsForKey} onSelect={(key) => go({ examType: key })} />}

    {examType && !selectedSubject && (
      <Panel
        title="Dersler"
        icon={ClipboardList}
        action={
          <Input icon={Search} value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Ders ara…" aria-label="Derslerde ara" className="h-10 w-full py-0 text-sm sm:w-44" />
        }
      >
        {visibleSubjects.length ? (
          <div className="library-subjects">
            {visibleSubjects.map(subject => (
              <SubjectChoice key={subject.id} subject={subject} onSelect={item => go({ examType, subject: item })}>
                {topicsFor(subject).length} konu
              </SubjectChoice>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title={q ? 'Aramanla eşleşen ders yok' : 'Bu kategori için ders yok'}
            compact
          />
        )}
      </Panel>
    )}

    {selectedSubject && !selectedTopic && <Panel title={`${topicsForSubject.length} konu`} icon={FolderOpen} iconTone={colorForKey(selectedSubject.name)} padding={false} action={<Input icon={Search} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Konu ara…" aria-label="Konularda ara" className="h-9 w-full py-0 text-xs sm:w-44" />}>
      {visibleTopics.length ? <ul className="divide-y divide-line border-t border-line">{visibleTopics.map((topic) => { const count = topicSetCount(topic); return <li key={topic.id}><button type="button" onClick={() => go({ examType, subject: selectedSubject, topic })} className="focus-ring flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-surface-muted sm:px-5"><span className={count ? 'grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent' : 'grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink/45'}><CheckSquare className="h-4 w-4" /></span><span className="min-w-0 flex-1 break-words font-medium leading-5 text-ink">{topic.name}</span>{count ? <Badge tone="accent" size="sm">{count} test</Badge> : <span className="shrink-0 text-2xs text-ink/45">soru yok</span>}<ChevronRight className="h-4 w-4 shrink-0 text-ink/45" /></button></li> })}</ul> : <div className="p-5"><EmptyState icon={FolderOpen} title="Bu ders için konu yok" compact /></div>}
    </Panel>}

    {selectedTopic && <Panel title="Testler ve soru setleri" icon={CheckSquare} iconTone={colorForKey(selectedSubject.name)} action={<Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => go({ examType, subject: selectedSubject })}>Konular</Button>}>
      {questionSets.length ? (
        <>
          {visualProgressPreview && (
            <p className="mb-5 rounded-xl border border-brand-500/20 bg-brand-500/[0.07] px-4 py-3 text-sm text-ink/70" role="status">
              İlerleme görsel doğrulama örneği; canlı öğrenci verisi kullanılmaz.
            </p>
          )}
          {showStudentProgress && (
            <TopicProgressOverview state={progressState} summary={progressSummary} />
          )}
          <div className="library-test-list">
            {questionSets.map((set) => {
              const progress = progressForQuestionSet(progressByKey, set)
              const basePath = `/kutuphane/sorular/test/${slugifyLibraryValue(selectedTopic.name)}/${set.id}`
              const destination = progress?.status === 'completed'
                ? `${basePath}/result?attempt=${progress.attemptId}`
                : progress?.status === 'in_progress'
                  ? `${basePath}?attempt=${progress.attemptId}`
                  : basePath
              const openPath = visualProgressPreview
                ? `${destination}${destination.includes('?') ? '&' : '?'}capture=reels&faz3-onizleme=${progress?.status === 'completed' ? 'sonuc' : 'coz'}`
                : destination

              return (
                <QuestionSetCard
                  key={set.id}
                  questionSet={set}
                  progress={progress}
                  progressState={showStudentProgress ? progressState : 'idle'}
                  onOpen={() => navigate(openPath, {
                    state: {
                      returnTo: libraryPath('questions', {
                        examType,
                        subject: selectedSubject,
                        topic: selectedTopic,
                      }),
                    },
                  })}
                />
              )
            })}
          </div>
        </>
      ) : <EmptyState icon={CheckSquare} title="Bu konu için henüz soru seti hazırlanmadı." compact />}
    </Panel>}
  </AppShell>
}
