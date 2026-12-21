import { useCallback, useState } from 'react'
import { Award, CalendarCheck2, Check, ChevronRight, Clock3, Flame, ListChecks, LockKeyhole, NotebookPen, Target, Timer, Trophy } from 'lucide-react'
import { earnedStudyBadges, nextStudyBadges, STUDY_BADGES, STUDY_BADGE_LEVELS, STUDY_BADGE_METRICS } from '../../lib/studyAchievements'
import { Button, Modal, ProgressBar } from '../ui'

const ICONS = {
  longestStreak: Flame,
  activeDays: CalendarCheck2,
  totalQuestions: Target,
  recordedMinutes: Clock3,
  totalCorrect: Check,
  mockExamCount: Trophy,
  branchExamCount: NotebookPen,
  focusedDays: Timer,
  practiceDays: ListChecks,
}

const MEDAL_TONES = {
  easy: 'bg-aqua-500/10 text-aqua-700 ring-aqua-500/25',
  medium: 'bg-brand-500/10 text-brand-700 ring-brand-500/25',
  hard: 'bg-accent-500/10 text-accent-700 ring-accent-500/25',
}
const BAR_TONES = { easy: 'aqua', medium: 'brand', hard: 'accent' }
const number = value => value.toLocaleString('tr-TR')

function BadgeMedal({ badge, earned }) {
  const Icon = ICONS[badge.metric]
  return <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full ring-1 ring-inset ${earned ? MEDAL_TONES[badge.difficulty] : 'bg-surface-muted text-ink/60 ring-line'}`}>
    <span className="grid h-9 w-9 place-items-center rounded-full border border-current/20"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
    <span className={`absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-surface ${earned ? 'bg-success-600 text-white' : 'bg-surface-muted text-ink/60'}`}>
      {earned ? <Check size={12} strokeWidth={2.6} aria-hidden="true" /> : <LockKeyhole size={10} aria-hidden="true" />}
    </span>
  </span>
}

function BadgeRow({ badge, stats, earned, showProgress = true, showLevel = false }) {
  const value = Math.min(badge.target, Math.max(0, stats[badge.metric] ?? 0))
  return <li className="flex min-w-0 items-start gap-3 border-t border-line py-3">
    <BadgeMedal badge={badge} earned={earned} />
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <strong className="text-sm font-semibold leading-snug text-ink">{badge.title}</strong>
        {earned && <span className="text-2xs font-semibold text-ink/70">Kazanıldı</span>}
        {showLevel && <span className="text-2xs font-medium text-ink/65">{STUDY_BADGE_LEVELS.find(level => level.id === badge.difficulty).label}</span>}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-ink/70">{badge.description}</p>
      {showProgress && !earned && <div className="mt-2 flex items-center gap-2">
        <ProgressBar value={value} max={badge.target} tone={BAR_TONES[badge.difficulty]} size="sm" ariaLabel={`${badge.title} ilerlemesi`} className="min-w-0 flex-1" />
        <span className="shrink-0 text-2xs font-medium tabular-nums text-ink/70">{number(value)} / {number(badge.target)} {STUDY_BADGE_METRICS[badge.metric].unit}</span>
      </div>}
    </div>
  </li>
}

export default function StudyBadgeCollection({ stats, own = true }) {
  const [open, setOpen] = useState(false)
  const [level, setLevel] = useState('easy')
  const [status, setStatus] = useState('all')
  const close = useCallback(() => setOpen(false), [])
  const earned = earnedStudyBadges(stats)
  const earnedIds = new Set(earned.map(badge => badge.id))
  const next = own ? nextStudyBadges(stats).slice(0, 2) : []
  const catalogue = own ? STUDY_BADGES : earned
  const shown = catalogue.filter(badge => badge.difficulty === level && (status === 'all' || (status === 'earned') === earnedIds.has(badge.id)))
  const preview = next.length ? next : earned.slice(0, 3)

  function openCollection() {
    setLevel(own ? 'easy' : earned[0]?.difficulty ?? 'easy')
    setStatus('all')
    setOpen(true)
  }

  return <div className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-500/10 text-brand-700"><Award size={28} strokeWidth={1.6} aria-hidden="true" /></span>
        <div>
          <p className="font-display text-xl font-bold tabular-nums text-ink">{earned.length}{own && <span className="text-sm font-medium text-ink/60"> / {STUDY_BADGES.length}</span>}</p>
          <p className="text-xs text-ink/70">Kazanılan rozet</p>
        </div>
      </div>
      {(own || earned.length > 0) && <Button variant="secondary" iconRight={ChevronRight} onClick={openCollection}>{own ? 'Tüm rozetler' : 'Rozetleri gör'}</Button>}
    </div>
    {own && <ProgressBar value={earned.length} max={STUDY_BADGES.length} ariaLabel="Rozet koleksiyonu" tone="brand" size="sm" />}
    {preview.length > 0 ? <div>
      <h4 className="mb-2 text-xs font-semibold text-ink/70">{next.length ? 'Sıradaki hedefler' : 'Kazanılan rozetler'}</h4>
      <ul className="grid gap-x-5 sm:grid-cols-2">
        {preview.map(badge => <BadgeRow key={badge.id} badge={badge} stats={stats} earned={earnedIds.has(badge.id)} showProgress={own} showLevel />)}
      </ul>
    </div> : <p className="text-sm text-ink/70">Henüz kazanılmış çalışma rozeti yok.</p>}
    <Modal open={open} onClose={close} title="Çalışma rozetleri" maxWidth="max-w-3xl" description={own ? 'Çalışma ve deneme kayıtlarınla otomatik ilerle.' : `${earned.length} kazanılmış rozet`}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Rozet zorluğu">
          {STUDY_BADGE_LEVELS.map(({ id, label }) => {
            const count = catalogue.filter(badge => badge.difficulty === id).length
            const completed = earned.filter(badge => badge.difficulty === id).length
            return <button type="button" key={id} aria-pressed={level === id} onClick={() => setLevel(id)} className={`focus-ring min-h-14 rounded-btn border px-2 py-2 text-center text-sm font-semibold ${level === id ? 'border-brand-500/50 bg-brand-500/10 text-ink' : 'border-line bg-surface text-ink/70 hover:bg-surface-muted'}`}>
              {label}<span className="block text-xs font-medium tabular-nums text-ink/70">{own ? `${completed} / ${count}` : count}</span>
            </button>
          })}
        </div>
        {own && <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-ink/70" role="status">{shown.length} rozet</span>
          <div role="group" aria-label="Rozet durumu" className="flex flex-wrap gap-1">
            {[['all', 'Tümü'], ['earned', 'Kazanılan'], ['pending', 'Devam eden']].map(([id, label]) => <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)} className={`focus-ring min-h-10 rounded-btn px-3 text-xs font-semibold ${status === id ? 'bg-brand-500/10 text-ink' : 'text-ink/70 hover:bg-surface-muted'}`}>{label}</button>)}
          </div>
        </div>}
        {shown.length ? <ul className="grid gap-x-6 sm:grid-cols-2" aria-label="Rozetler">
          {shown.map(badge => <BadgeRow key={badge.id} badge={badge} stats={stats} earned={earnedIds.has(badge.id)} showProgress={own} />)}
        </ul> : <p className="rounded-btn bg-surface-muted px-4 py-6 text-center text-sm text-ink/70">Bu seçimde rozet yok.</p>}
        {own && <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink/70">Süre hedeflerine yalnızca girdiğin çalışma ve deneme süreleri dahil edilir. Soru kaydı hedefleri doğru, yanlış ve boş toplamını kullanır. Kayıtlarını düzenlediğinde ilerlemen güncellenir.</p>}
      </div>
    </Modal>
  </div>
}
