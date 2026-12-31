import { useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronRight, ChevronUp, Clock3, Experience, Heart, MessageCircleQuestion, QuestionPoint, SolutionBest, SolutionDiscussion, SolutionVerified, Trophy } from '../../components/ui/ArtIcon.js'
import { communityBadges } from '../../lib/communityBadges'
import AchievementMark from '../../components/ui/AchievementMark'
import { pointLevel } from '../../lib/communityPoints'
import '../../styles/community-profile.css'

const number = value => Number(value || 0).toLocaleString('tr-TR')

export function CommunityProfileHero({ avatar, name, username, subtitle, featuredBadges, socialActions, socialHint, stats, earnedPoints = 0, pointBalance }) {
  const level = pointLevel(earnedPoints)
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
        <div><span>Sonraki seviye <strong>{level.next.name}</strong></span><span>{number(level.next.minimum - earnedPoints)} soru puanı kaldı</span></div>
        <div className="cd-community-level-track" role="progressbar" aria-label={`${level.next.name} seviyesine ilerleme`} aria-valuemin={level.minimum} aria-valuemax={level.next.minimum} aria-valuenow={earnedPoints}><span style={{ width: `${level.progress}%` }} /></div>
      </div> : <p className="cd-community-profile-hint">En üst topluluk seviyesine ulaştın.</p>}
      <div className="cd-community-profile-detail">
        <span><Experience size={18} /><strong>{number(stats.xp)} tecrübe</strong></span>
        <span>{number(stats.questions)} soru paylaşıldı</span>
        {pointBalance !== undefined && <span className="cd-community-private-balance"><QuestionPoint size={16} aria-hidden="true" /><strong>{number(pointBalance)} soru puanı</strong> kullanılabilir</span>}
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
      <span className="cd-profile-solution-copy"><small>{post ? post.subject + ' · ' + post.topic : 'Soru görünür değil'}</small><strong>{post?.question || post?.caption || 'Soru kaydı'}</strong><span className="cd-profile-solution-excerpt">{solution.text || 'Görsel çözüm'}</span><span className="cd-profile-solution-meta">{!published && <span><Clock3 size={13} />{({pending:"İncelemede",withdrawn:"Geri çekildi",rejected:"Reddedildi",hidden:"Gizlendi"})[solution.status] || solution.status}</span>}{published && <span><Heart size={14} />{number(solution.votes)} faydalı</span>}{solution.best && <span className="cd-profile-solution-earned"><Trophy size={14} />En iyi çözüm</span>}{reward > 0 && <span className="cd-profile-solution-earned"><QuestionPoint size={14} />+{reward} soru puanı</span>}</span></span><ChevronRight size={17} aria-hidden="true" />
    </button>{onWithdraw && solution.status !== "withdrawn" && <button type="button" className="cd-text-button" onClick={() => onWithdraw(solution.id)}>Çözümü geri çek</button>}</div>
  })}{newest.length > 3 && <button className="cd-text-button cd-profile-history-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Daha az göster' : `Tüm ${newest.length} çözümü gör`}{expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button>}</div>
}


export function ProfileQuestion({ post, onOpen, solutions = [], Photo, children }) {
  const replies = solutions.filter(s => s.status === 'published' && !s.own)
    .sort((a, b) => Number(Boolean(b.best)) - Number(Boolean(a.best)))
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
        {post.caption && <span className="cd-my-question-caption">{post.caption}</span>}
      </span>
      <ChevronRight size={17} aria-hidden="true" />
    </button>
    {post.hasMedia && Photo && <Photo questionId={post.id} />}
    {post.image && <img src={post.image} alt="Soru görseli" loading="lazy" />}
    {stateMessage ? <p className="cd-my-question-note">{stateMessage}</p> : children || (
      replies.length ? <section className="cd-my-replies" aria-label="Gelen çözümler">
        <h3><SolutionDiscussion size={24} />{number(replies.length)} çözüm</h3>
        {replies.map(reply => <div key={reply.id} className="cd-my-reply">
          <div className="cd-my-reply-header">
            <strong>{reply.anonymous ? 'Anonim öğrenci' : reply.author}</strong>
            {reply.best && <span><SolutionBest size={20} />En iyi çözüm</span>}
            {reply.verified && <span className="cd-my-verified"><SolutionVerified size={19} />Doğrulandı</span>}
          </div>
          {reply.text && <p>{reply.text}</p>}
          {reply.hasMedia && Photo && <Photo questionId={post.id} solutionId={reply.id} label="Çözüm görseli" />}
          {reply.image && <img src={reply.image} alt="Çözüm görseli" loading="lazy" />}
        </div>)}
      </section> : <p className="cd-my-question-note">Henüz çözüm gelmedi.</p>
    )}
  </article>
}
