import { useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronRight, ChevronUp, Clock3, Heart, MessageCircleQuestion, QuestionPoint, Trophy } from '../../components/ui/ArtIcon.js'
import { communityBadges } from '../../lib/communityBadges'
import AchievementMark from '../../components/ui/AchievementMark'
import { pointLevel } from '../../lib/communityPoints'
import '../../styles/community-profile.css'

const number = value => Number(value || 0).toLocaleString('tr-TR')

export function CommunityProfileHero({ avatar, name, username, subtitle, featuredBadges, socialActions, socialHint, stats, earnedPoints = 0 }) {
  const xp = Number(stats?.xp ?? 0)
  const level = pointLevel(xp)
  const metrics = stats && [
    { label: 'Kazanılan soru puanı', value: earnedPoints, Icon: QuestionPoint, tone: 'points' },
    { label: 'Çözülen soru', value: stats.solutions, Icon: CheckCircle2 },
    { label: 'En iyi çözüm', value: stats.best, Icon: Trophy },
    { label: 'Faydalı oy', value: stats.helpful, Icon: Heart },
  ]

  return <section className="cd-community-profile-hero" aria-label="Öğrenci profili">
    <div className="cd-community-profile-identity">
      <div className="cd-community-avatar-frame">{avatar}{stats && <span className="cd-community-avatar-level" aria-hidden="true">{level.number}</span>}</div>
      <div className="cd-community-identity-copy">
        <h2>{name}</h2>
        <p>{[username, subtitle].filter(Boolean).join(' · ')}</p>
        {stats && <span className="cd-community-level-name">Seviye {level.number} · {level.name}</span>}
      </div>
      {featuredBadges}
    </div>
    {stats && <>
      <div className="cd-community-profile-metrics" aria-label="Topluluk katkıları">
        {metrics.map(({ label, value, Icon, tone }) => <div key={label} data-tone={tone}><Icon size={18} strokeWidth={1.8} aria-hidden="true" /><strong>{number(value)}</strong><span>{label}</span></div>)}
      </div>
      {level.next ? <div className="cd-community-level-progress">
        <div><span>Sonraki seviye <strong>{level.next.number} · {level.next.name}</strong></span><span>{number(level.next.minimum - xp)} TP kaldı</span></div>
        <div className="cd-community-level-track" role="progressbar" aria-label={`${level.next.number}. seviyeye ilerleme`} aria-valuemin={level.minimum} aria-valuemax={level.next.minimum} aria-valuenow={xp}><span style={{ width: `${level.progress}%` }} /></div>
      </div> : <p className="cd-community-profile-hint">En üst topluluk seviyesine ulaştın.</p>}
      <div className="cd-community-profile-detail">
        <span>{number(xp)} tecrübe puanı · {number(stats.questions)} soru paylaşıldı</span>
      </div>
    </>}
    {socialActions && <div className="cd-community-profile-actions">{socialActions}</div>}
    {socialHint && <p className="cd-community-profile-hint">{socialHint}</p>}
  </section>
}

export function CommunityBadgeShelf({ stats, earnedPoints = 0, own = false }) {
  const badges = communityBadges(stats, earnedPoints)
  return <section className="cd-community-badge-shelf" aria-label={own ? 'Katkı rozetlerin' : 'Katkı rozetleri'}>
    <div className="cd-community-shelf-heading"><h2>{own ? 'Katkı rozetlerin' : 'Katkı rozetleri'}</h2><span>{badges.filter(badge => badge.earned).length}/{badges.length} kazanıldı</span></div>
    <div className="cd-community-badge-grid">{badges.map(({ id, name, earned, tone, progress, requirement }) => <article key={id} data-earned={earned} data-tone={tone} aria-label={`${name}: ${earned ? 'kazanıldı' : progress}`} title={requirement}>
      <AchievementMark badgeId={id} earned={earned} />
      <strong>{name}</strong><small>{earned ? 'Kazanıldı' : progress}</small>
    </article>)}</div>
  </section>
}

export function ProfileSolutionHistory({ entries, onOpen, own = false, onWithdraw }) {
  const [expanded, setExpanded] = useState(false)
  if (!entries.length) return <div className="cd-profile-history-empty"><CheckCircle2 size={25} strokeWidth={1.5} /><p>{own ? 'Henüz bir çözüm paylaşmadın.' : 'Gösterilecek yayınlanmış çözüm bulunmuyor.'}</p></div>
  const timestamp = entry => new Date(entry.solution.createdAt || entry.post?.rewardedAt || 0).getTime()
  const newest = [...entries].sort((a, b) => timestamp(b) - timestamp(a))
  const visible = expanded ? newest : newest.slice(0, 3)
  return <div className="cd-profile-solution-history">{visible.map(({ post, solution }) => {
    const published = solution.status === 'published'
    const Icon = published ? CheckCircle2 : Clock3
    const reward = solution.rewardEarned ?? (post?.rewardedSolutionId === solution.id ? post.reward : 0)
    return <div key={solution.id}><button type="button" disabled={!post} className="cd-profile-solution-row" onClick={() => onOpen(post.id)}>
      <span className="cd-profile-solution-icon" data-published={published || undefined}><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
      <span className="cd-profile-solution-copy">
        <small>{post ? post.subject + ' · ' + post.topic : 'Soru görünür değil'}</small>
        <strong>{post?.question || 'Soru kaydı'}</strong>
        {!post && <span className="cd-profile-solution-excerpt">{solution.text || 'Görsel çözüm'}</span>}
        {(!published || solution.votes > 0 || solution.best || reward > 0) && <span className="cd-profile-solution-meta">
          {!published && <span><Clock3 size={13} />{({pending:'İncelemede',withdrawn:'Geri çekildi',rejected:'Reddedildi',hidden:'Gizlendi'})[solution.status] || solution.status}</span>}
          {published && solution.votes > 0 && <span aria-label={number(solution.votes) + ' faydalı oy'}><Heart size={14} />{number(solution.votes)}</span>}
          {solution.best && <span className="cd-profile-solution-earned" aria-label="En iyi çözüm"><Trophy size={14} /></span>}
          {reward > 0 && <span className="cd-profile-solution-earned" aria-label={reward + ' soru puanı'}><QuestionPoint size={14} />{number(reward)}</span>}
        </span>}
      </span>
      <ChevronRight size={17} aria-hidden="true" />
    </button>{onWithdraw && solution.status !== "withdrawn" && <button type="button" className="cd-text-button" onClick={() => onWithdraw(solution.id)}>Çözümü geri çek</button>}</div>
  })}{newest.length > 3 && <button className="cd-text-button cd-profile-history-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Daha az göster' : `Tüm ${newest.length} çözümü gör`}{expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button>}</div>
}


export function ProfileQuestion({ post, onOpen, Photo }) {
  const published = post.status === 'published'
  const stateMessage = { pending: post.expectsMedia && !post.hasMedia ? 'Fotoğraf yüklemesi bekleniyor.' : 'Sorun incelemede.', hidden: 'Sorun inceleme için gizlendi.', rejected: 'Sorun reddedildi.' }[post.status]
  const date = post.publishedAt || post.createdAt
  const when = date ? new Date(date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : post.time
  return <article className="cd-my-question">
    <button type="button" className="cd-profile-solution-row" onClick={event => onOpen(post.id, event.currentTarget)}>
      <span className="cd-profile-solution-icon" data-published={published || undefined}><MessageCircleQuestion size={23} aria-hidden="true" /></span>
      <span className="cd-profile-solution-copy">
        <small>{post.subject} · {post.topic}{when && <time> {when}</time>}</small>
        <strong>{post.question || 'Fotoğraflı soru'}</strong>
      </span>
      <ChevronRight size={17} aria-hidden="true" />
    </button>
    {post.hasMedia && Photo && <Photo questionId={post.id} />}
    {post.image && <img src={post.image} alt="Soru görseli" loading="lazy" />}
    {stateMessage && <p className="cd-my-question-note">{stateMessage}</p>}
  </article>
}
