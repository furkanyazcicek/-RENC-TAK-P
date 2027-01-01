import { useCallback, useState } from 'react'
import { Award, ChevronRight } from '../ui/ArtIcon.js'
import { earnedStudyBadges, nextStudyBadges, STUDY_BADGES, STUDY_BADGE_LEVELS, STUDY_BADGE_METRICS, STUDY_HORIZONS } from '../../lib/studyAchievements'
import AchievementMark from '../ui/AchievementMark'
import { Button, Modal, ProgressBar } from '../ui'

const BAR_TONES = { easy: 'aqua', medium: 'brand', hard: 'accent' }
const number = value => value.toLocaleString('tr-TR')

export function BadgeDetails({ id, title, earned, description, level, children }) {
  return <li className="min-w-0 border-t border-line">
    <details className="group/badge">
      <summary className="focus-ring flex min-h-16 cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
        <AchievementMark badgeId={id} earned={earned} />
        <span className="min-w-0 flex-1">
          <strong className="block text-sm font-semibold leading-snug text-ink">{title}</strong>
          <span className="text-xs text-ink/70">{earned ? 'Kazanıldı' : 'Devam ediyor'}{level && ' · ' + level}</span>
        </span>
        <ChevronRight size={17} className="shrink-0 group-open/badge:rotate-90" aria-hidden="true" />
      </summary>
      <div className="space-y-2 pb-4">
        <p className="text-sm text-ink">{description}</p>
        {children}
      </div>
    </details>
  </li>
}

function BadgeRow({ badge, stats, earned, showProgress, showLevel }) {
  const value = Math.min(badge.target, Math.max(0, stats[badge.metric] ?? 0))
  return <BadgeDetails id={badge.id} title={badge.title} description={badge.description} earned={earned}
    level={showLevel && STUDY_BADGE_LEVELS.find(level => level.id === badge.difficulty).label}>
    {showProgress && <div className="flex items-center gap-2">
      <ProgressBar value={value} max={badge.target} tone={BAR_TONES[badge.difficulty]} size="sm" ariaLabel={badge.title + ' ilerlemesi'} className="min-w-0 flex-1" />
      <span className="shrink-0 text-xs font-medium tabular-nums text-ink/70">{number(value)} / {number(badge.target)} {STUDY_BADGE_METRICS[badge.metric].unit}</span>
    </div>}
  </BadgeDetails>
}

export default function StudyBadgeCollection({ stats, own = true }) {
  const [open, setOpen] = useState(false)
  const [horizon, setHorizon] = useState('short')
  const [level, setLevel] = useState('all')
  const [status, setStatus] = useState('all')
  const close = useCallback(() => setOpen(false), [])
  const earned = earnedStudyBadges(stats)
  const earnedIds = new Set(earned.map(badge => badge.id))
  const next = own ? nextStudyBadges(stats).slice(0, 2) : []
  const catalogue = own ? STUDY_BADGES : earned
  const shown = catalogue.filter(badge =>
    badge.horizon === horizon &&
    (level === 'all' || badge.difficulty === level) &&
    (status === 'all' || (status === 'earned') === earnedIds.has(badge.id))
  )
  const preview = next.length ? next : earned.slice(0, 3)

  function openCollection() {
    setHorizon(own ? 'short' : earned[0]?.horizon ?? 'short')
    setLevel('all')
    setStatus('all')
    setOpen(true)
  }

  return <div className="@container min-w-0 space-y-4">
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
      <ul className="grid gap-x-5 @min-[36rem]:grid-cols-2">
        {preview.map(badge => <BadgeRow key={badge.id} badge={badge} stats={stats} earned={earnedIds.has(badge.id)} showProgress={own} showLevel />)}
      </ul>
    </div> : <p className="text-sm text-ink/70">Henüz kazanılmış çalışma rozeti yok.</p>}
    <Modal open={open} onClose={close} title="Çalışma rozetleri" maxWidth="max-w-3xl" description={own ? undefined : `${earned.length} kazanılmış rozet`}>
      <div className="@container space-y-4">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Hedef süresi">
          {STUDY_HORIZONS.map(({ id, label }) => {
            const count = catalogue.filter(badge => badge.horizon === id).length
            const completed = earned.filter(badge => badge.horizon === id).length
            return <button type="button" key={id} aria-pressed={horizon === id} onClick={() => setHorizon(id)} className={`focus-ring min-h-14 rounded-btn border px-2 py-2 text-center text-sm font-semibold ${horizon === id ? 'border-brand-500/50 bg-brand-500/10 text-ink' : 'border-line bg-surface text-ink/70 hover:bg-surface-muted'}`}>
              {label}<span className="block text-xs font-medium tabular-nums text-ink/70">{own ? `${completed} / ${count}` : count}</span>
            </button>
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Rozet zorluğu" value={level} onChange={event => setLevel(event.target.value)}
            className="focus-ring min-h-11 min-w-0 flex-1 rounded-btn border border-line bg-surface px-2 text-xs font-medium text-ink">
            <option value="all">Tüm seviyeler</option>
            {STUDY_BADGE_LEVELS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          {own && <select aria-label="Rozet durumu" value={status} onChange={event => setStatus(event.target.value)}
            className="focus-ring min-h-11 min-w-0 flex-1 rounded-btn border border-line bg-surface px-2 text-xs font-medium text-ink">
            <option value="all">Tümü</option>
            <option value="earned">Kazanılan</option>
            <option value="pending">Devam eden</option>
          </select>}
          <span className="sr-only" role="status">{shown.length} rozet</span>
        </div>
        {shown.length ? <ul className="grid gap-x-6 @min-[36rem]:grid-cols-2" aria-label="Rozetler">
          {shown.map(badge => <BadgeRow key={badge.id} badge={badge} stats={stats} earned={earnedIds.has(badge.id)} showProgress={own} showLevel />)}
        </ul> : <p className="rounded-btn bg-surface-muted px-4 py-6 text-center text-sm text-ink/70">Bu seçimde rozet yok.</p>}
        {own && <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink/70">Süre hedeflerine yalnızca girdiğin çalışma ve deneme süreleri dahil edilir. Soru kaydı hedefleri doğru, yanlış ve boş toplamını kullanır. Doğruluk hesabına boşlar girmez. Hafta pazartesi başlar. Kayıtların değiştikçe ilerlemen güncellenir.</p>}
      </div>
    </Modal>
  </div>
}
