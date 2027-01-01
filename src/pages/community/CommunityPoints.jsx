import { useLayoutEffect, useRef, useState } from 'react'
import { Award, CheckCircle2, ChevronRight, Experience, MessageSquareText, QuestionPoint, Trophy, X } from '../../components/ui/ArtIcon.js'
import { LEVEL_TITLES, POINT_LEVELS, POINT_RANK_PERIODS, pointLevel } from '../../lib/communityPoints'
import useSheetDismiss from '../../components/ui/useSheetDismiss'
import '../../styles/community-points.css'

const num = value => Number(value ?? 0).toLocaleString('tr-TR')

const compactPoints = new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 })
const pointText = value => value == null ? '—' : value >= 10000 ? compactPoints.format(value) : num(value)

export function AccountPoints({ summary, onRank }) {
  const { xp, pointBalance } = summary.data || {}
  const label = summary.data ? `${num(xp)} tecrübe, ${num(pointBalance)} kullanılabilir soru puanı`
    : summary.error ? 'Puanlar yüklenemedi' : 'Puanlar yükleniyor'
  return <button className="cd-account-points" type="button" aria-haspopup="dialog" onClick={onRank}
    title={label} aria-label={label + '. Puanlar ve sıralama'}>
    <span><Experience size={21} aria-hidden="true"/>{pointText(xp)}</span>
    <span><QuestionPoint size={21} aria-hidden="true"/>{pointText(pointBalance)}</span>
  </button>
}

export function PointsDialog({ onClose, children }) {
  const ref = useRef(null)
  useSheetDismiss(ref, onClose)
  useLayoutEffect(() => {
    const dialog = ref.current
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  return (
    <dialog ref={ref} className="cd-sheet cd-points-dialog" aria-label="Soru puanın ve sıralama"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <span data-sheet-grip className="cd-sheet-grip" aria-hidden="true" />
      <button type="button" className="cd-icon cd-points-close" aria-label="Kapat" onClick={onClose}>
        <X size={21} aria-hidden="true" />
      </button>
      <div className="cd-points-body">{children}</div>
    </dialog>
  )
}

function LevelProgress({ total, level }) {
  return (
    <>
      <div className="cd-discover-xp-heading">
        <span className="cd-level-medallion" aria-hidden="true">{level.number}</span>
        <div><h2>Seviye {level.number}</h2><small>{level.name}</small></div>
        <div className="cd-level-total">
          <strong>{num(total)}<span> TP</span></strong>
          <small>Tecrübe puanı</small>
        </div>
      </div>
      {level.next ? <>
        <div className="cd-discover-xp-progress" role="progressbar" aria-label={level.next.number + '. seviyeye ilerleme'}
          aria-valuenow={total} aria-valuemin={level.minimum} aria-valuemax={level.next.minimum}
          aria-valuetext={num(level.next.minimum - total) + ' TP kaldı'}>
          <span style={{ width: level.progress + '%' }} />
        </div>
        <div className="cd-discover-xp-meta">
          <span>Seviye {level.next.number}{level.next.name !== level.name && ` · ${level.next.name}`}</span><span>{num(level.next.minimum - total)} TP kaldı</span>
        </div>
      </> : <p className="cd-point-level-max">En üst seviyedesin.</p>}
    </>
  )
}

function PointLevels({ level }) {
  return (
    <section className="cd-point-level-list" aria-label="Tecrübe seviyeleri">
      <p>Seviyeni tecrübe puanın (TP) belirler. Her 10 seviyede bir yeni unvan kazanırsın.</p>
      {LEVEL_TITLES.map((title, index) => {
        const levels = POINT_LEVELS.slice(index * 10, index * 10 + 10)
        const first = levels[0]
        const current = level.name === title
        return <details key={title} name="community-levels" data-current={current || undefined}>
          <summary>
            <span><strong>{title}</strong><small>Seviye {first.number}–{levels.at(-1).number}{current && ' · Şu an buradasın'}</small></span>
            <b>{num(first.minimum)} TP</b><ChevronRight size={16} aria-hidden="true" />
          </summary>
          <ol start={first.number}>
            {levels.map(item => (
              <li key={item.number} aria-current={item.number === level.number ? 'step' : undefined}>
                <span>Seviye {item.number}</span>
                <b>{num(item.minimum)} TP</b>
                {item.number <= level.number && <CheckCircle2 size={17} aria-label="Ulaştın" />}
              </li>
            ))}
          </ol>
        </details>
      })}
    </section>
  )
}

function RankingRows({ rows, ownXp, onProfile, onOwnProfile, Avatar }) {
  return (
    <ol>
      {rows.map(person => {
        const xp = person.own ? ownXp : person.xp
        const memberLevel = xp == null ? null : pointLevel(xp)
        return (
          <li key={person.id ?? person.username} data-own={person.own || undefined}>
            <button type="button" onClick={() => person.own ? onOwnProfile() : onProfile(person.id ?? person.username)}>
              <span className="cd-discover-rank" data-rank={person.rank}>{num(person.rank)}<span className="sr-only">. sıra</span></span>
              {Avatar ? <Avatar person={person} /> : <span className="cd-avatar" aria-hidden="true">{person.username.slice(0, 2).toUpperCase()}</span>}
              <span className="cd-discover-leader-name">
                <strong>{person.own ? 'Sen' : '@' + person.username}</strong>
                {memberLevel && <small>Seviye {memberLevel.number} · {memberLevel.name}</small>}
              </span>
              <b>{num(person.points)}<span className="sr-only"> soru puanı</span></b>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function Ranking({ board, period, onPeriod, onSeeAll, full, ...profiles }) {
  const periodInfo = POINT_RANK_PERIODS.find(item => item.id === period)
  const leaders = board.data?.leaders ?? []
  const own = board.data?.own
  const rows = full ? leaders : leaders.slice(0, 3)
  const showOwn = own && !rows.some(person => person.own)
  const loading = board.loading && !board.data
  return (
    <section className="cd-discover-leaders" aria-label="Soru puanı sıralaması">
      {!full && <div className="cd-discover-section-head"><h2><Trophy size={22} />Soru puanı sıralaması</h2></div>}
      <div className="cd-segment cd-ranking-period" role="group" aria-label="Sıralama dönemi">
        {POINT_RANK_PERIODS.map(item => (
          <button key={item.id} type="button" aria-pressed={period === item.id} onClick={() => onPeriod(item.id)}>{item.label}</button>
        ))}
      </div>
      <div className="cd-ranking-caption" aria-live="polite">
        <span>{periodInfo.description}{full && leaders.length === 100 && ' · İlk 100'}
          {full && own && <strong> · {num(own.rank)}. sıradasın</strong>}
        </span>
        {rows.length > 0 && <span>Soru puanı</span>}
      </div>
      {loading ? <p role="status" className="cd-discover-leader-empty">Sıralama yükleniyor…</p>
        : board.error ? <div className="cd-points-error">
          <p role="alert" className="community-live-error">Sıralama yüklenemedi. {board.error}</p>
          <button type="button" className="cd-text-button" onClick={board.refresh}>Yeniden dene</button>
        </div> : rows.length ? <>
          <RankingRows key={period} rows={showOwn ? [...rows, own] : rows} {...profiles} />
          {!own && <p className="cd-discover-leader-empty">Bu dönem henüz sıralamada değilsin.</p>}
        </> : full ? <div className="cd-empty" role="status">
          <MessageSquareText size={32} aria-hidden="true" />
          <h2>Henüz sıralama oluşmadı</h2>
          <p>Başka bir öğrencinin sorusunda ilk yayımlanan çözüm seninki olursa ödülü kazanır ve sıralamaya girersin.</p>
        </div> : <p className="cd-discover-leader-empty">Bu dönemde henüz soru puanı kazanılmadı.</p>}
      {!full && <button type="button" aria-haspopup="dialog" className="cd-text-button cd-ranking-more" onClick={onSeeAll}>Tüm sıralama <ChevronRight size={15} /></button>}
    </section>
  )
}

export default function CommunityPoints({ summary, full = false, ...ranking }) {
  const [showLevels, setShowLevels] = useState(false)
  const total = Number(summary.xp ?? 0)
  const level = pointLevel(total)
  const badges = (
    <button type="button" className="cd-text-button cd-discover-badge-link" onClick={ranking.onBadges || ranking.onOwnProfile}>
      <Experience size={full ? 24 : 20} />
      <span className="cd-experience">Rozetlerim</span>
      <ChevronRight size={15} aria-hidden="true" />
    </button>
  )

  if (!full) return (
    <div className="cd-discover-contributions">
      <button type="button" className="cd-point-wallet" aria-haspopup="dialog" onClick={ranking.onSeeAll}>
        <span className="cd-context-icon"><QuestionPoint size={28} /></span>
        <span className="cd-wallet-label">Soru puanın</span>
        <strong>{num(summary.pointBalance)}</strong>
      </button>
      <section className="cd-discover-xp cd-point-level-card" aria-label="Topluluk seviyen">
        <LevelProgress total={total} level={level} />
        {badges}
      </section>
      <Ranking ownXp={total} {...ranking} />
    </div>
  )

  return (
    <div className="cd-points-layout">
      <section className="cd-points-summary" aria-label="Soru puanı özeti">
        <div data-sheet-header className="cd-points-heading"><h2>Soru puanım</h2>{badges}</div>
        <div className="cd-points-balance">
          <img src="/images/interface/puan-ucagi.webp" width="672" height="448" alt="" />
          <div>
            <strong className="font-display" data-long={summary.pointBalance >= 10000 || undefined}>
              <span className="sr-only">Kullanılabilir bakiye </span>{num(summary.pointBalance)} <span>soru puanı</span>
            </strong>
            <p>{summary.pointBalance > 0 ? 'Sorularına ödül olarak ekleyebilirsin.' : 'Ödüllü soruları çözerek kazanabilirsin.'}</p>
          </div>
        </div>
        <div className="cd-points-progress"><LevelProgress total={total} level={level} /></div>
      </section>
      <div className="cd-points-detail">
        <div className="cd-points-switch" role="group" aria-label="Soru puanı ayrıntıları">
          <button type="button" aria-pressed={!showLevels} onClick={() => setShowLevels(false)}><Trophy size={22} />Sıralama</button>
          <button type="button" aria-pressed={showLevels} onClick={() => setShowLevels(true)}><Award size={22} />Seviyeler</button>
        </div>
        {showLevels ? <PointLevels level={level} /> : <Ranking ownXp={total} {...ranking} full />}
      </div>
    </div>
  )
}
