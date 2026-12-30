import { COMMUNITY_CONNECTIONS } from '../../lib/communityFeatures'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bell, Bookmark, Camera, ChartNoAxesCombined, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Ellipsis, Flag, Heart, Home, ImagePlus, Layers3, MessageCircle, Moon, NotebookPen, Plus, Search, ShieldCheck, UsersRound, SlidersHorizontal, Sun, UserRound, X } from 'lucide-react'
import { Coins, Trophy, Zap } from '../../components/ui/ArtIcon.js'
import CommunitySubjectRail from './CommunitySubjectRail'
import Logo from '../../components/ui/Logo'
import '../../styles/community-design.css'
import '../../styles/community-discover.css'
import '../../styles/community-reader.css'
import MobileGlassDock from '../../components/ui/MobileGlassDock'
import { useColorMode } from '../../hooks/useColorMode'
import useStudyStopwatch from '../../hooks/useStudyStopwatch'
import { createClientActionId } from '../../hooks/useContentActivity'
import StudyRecordForm from '../../components/study/StudyRecordForm'
import { toKey } from '../../lib/insights'
import { AnalysisView, WorkView, createPreviewStudyData } from './CommunityStudyPanels'
import { MemberAvatar, SocialDirectory, SocialInbox, SocialProfileSettings, SocialThread, StudyProfileAchievements, VisitMemberProfile } from './CommunitySocialPanels'
import { CommunityBadgeShelf, CommunityProfileHero, ProfileQuestion, ProfileSolutionHistory } from './CommunityProfileShowcase'
import { buildStudyAchievements } from '../../lib/studyAchievements'
import FeaturedBadges from './FeaturedBadges'
import ProfileSettingsMenu from './ProfileSettingsMenu'
import { PREVIEW_MEMBERS, canMessage, canSeeAchievements, loadSocialPreview, markPreviewThreadRead, persistSocialPreview, relationshipFor, reportPreviewMessage, sendPreviewMessage, updateRelationship } from '../../lib/communitySocialPreview'
import { PREVIEW_OWN_PAST_POSTS, previewAwardTime, previewPointStats, rankPointMembers } from '../../lib/communityPointPreview'
import { POINT_LEVELS, POINT_RANK_PERIODS, QUESTION_REWARDS, pointLevel } from '../../lib/communityPoints'

import questionArtwork from '../../assets/community/question-note.jpg'
const SUBJECTS = {
  Matematik: ['Fonksiyonlar', 'Problemler', 'Denklemler', 'Geometri'],
  Fizik: ['Hareket', 'Kuvvet', 'Elektrik'],
  Kimya: ['Mol Kavramı', 'Kimyasal Tepkimeler'],
  Biyoloji: ['Hücre', 'Kalıtım'],
  Türkçe: ['Paragraf', 'Dil Bilgisi'],
}
const FILTERS = ['Bana uygun', 'Cevap bekleyen', 'Çözülmüş', 'En yeni', 'Popüler', ...(COMMUNITY_CONNECTIONS ? ['Arkadaşlarım'] : [])]
const CLASS_LEVELS = ['5. sınıf', '6. sınıf', '7. sınıf', '8. sınıf', '9. sınıf', '10. sınıf', '11. sınıf', '12. sınıf', 'Mezun']

const INITIAL_QUESTION_POINTS = 75
const DEFAULT_FEED_FILTERS = { subject: 'Tümü', topic: 'Tümü', grade: 'Tümü', filter: FILTERS[0] }
const NAV = [
  { id: 'akis', name: 'Ana Sayfa', Icon: Home },
  { id: 'analiz', name: 'Analiz', Icon: ChartNoAxesCombined },
  { id: 'paylas', name: 'Paylaş', Icon: Plus },
  { id: 'calismalar', name: 'Çalışmalarım', Icon: Layers3 },
  { id: 'profil', name: 'Profil', Icon: UserRound },
]
const INITIAL_POSTS = [
  {
    id: 'fonksiyon', author: 'Anonim öğrenci', authorKey: 'a', anonymous: true,
    grade: '11. sınıf', reward: 10, rewardedSolutionId: 's1', rewardedAt: previewAwardTime(.005), subject: 'Matematik', topic: 'Fonksiyonlar', time: '12 dk önce',
    question: 'f(x) = 2x + 3, g(x) = x² − 1 ise (g ∘ f)(2) kaçtır?', image: questionArtwork,
    caption: 'Bileşke fonksiyonda önce hangi fonksiyonu yazmam gerektiğini karıştırıyorum.',
    likes: 18, status: 'published', solutions: [
      { id: 's1', author: 'sayisaliz', authorKey: 'b', text: 'Önce içteki f fonksiyonunu hesaplayalım. f(2) = 7. Bulduğumuz değeri g fonksiyonuna koyarız. g(7) = 7² − 1 = 48.', votes: 6, status: 'published', verified: false },
      { id: 's4', author: 'Deniz', authorKey: 'me', own: true, text: 'Bileşkeyi g(f(x)) = (2x + 3)² − 1 biçiminde yazabilirsin. x yerine 2 koyunca 49 − 1 = 48 olur.', votes: 7, status: 'published' },
    ],
  },
  {
    id: 'hareket', author: 'fizikkalem', authorKey: 'c', grade: '11. sınıf', reward: 20, subject: 'Fizik', topic: 'Hareket', time: '36 dk önce',
    question: 'Durgun hâlde başlayan bir cismin ivmesi 3 m/s². 4 saniye sonraki hızı ve aldığı yol kaçtır?',
    caption: 'Hızını buldum ama yol için hangi bağıntıyı kullanmalıyım?', likes: 11, status: 'published', solutions: [],
  },
  {
    id: 'kimya', author: 'Anonim öğrenci', authorKey: 'd', anonymous: true, grade: '10. sınıf', reward: 5, rewardedSolutionId: 's2', rewardedAt: previewAwardTime(.03), subject: 'Kimya', topic: 'Mol Kavramı', time: '1 sa önce',
    question: '18 gram H₂O kaç mol molekül içerir? (H = 1, O = 16)', caption: 'Mol kütlesini hesapladım, birim dönüşümünü anlamadım.',
    likes: 9, status: 'published', solutions: [
      { id: 's2', author: 'moldefteri', authorKey: 'e', text: 'Suyun mol kütlesi 2 × 1 + 16 = 18 g/mol. n = m / M olduğundan 18 / 18 = 1 mol.', votes: 4, best: true, verified: true, status: 'published' },
    ],
  },
  {
    id: 'benim', author: 'Deniz', authorKey: 'me', own: true, grade: '11. sınıf', reward: 15, rewardedSolutionId: 's3', rewardedAt: previewAwardTime(1), subject: 'Matematik', topic: 'Denklemler', time: 'Dün',
    question: '2(3x − 4) = 16 denkleminde x kaçtır?', caption: 'Parantezi açınca işaretlerde hata yapıyorum.', likes: 3, status: 'published', solutions: [
      { id: 's3', author: 'sayisaliz', authorKey: 'b', text: '6x − 8 = 16. İki tarafa 8 ekleyince 6x = 24, buradan x = 4.', votes: 2, status: 'published' },
    ],
  },
  {
    id: 'paragraf', author: 'paragrafnotu', authorKey: 'f', grade: '11. sınıf', reward: 10, subject: 'Türkçe', topic: 'Paragraf', time: 'Dün',
    question: 'Bir paragrafta ana düşünce ile yardımcı düşünceyi pratikte nasıl ayırt edebilirim?', caption: 'İki seçenek arasında çok kalıyorum.', likes: 5, status: 'published', solutions: [],
  },
  {
    id: 'hucre', author: 'sayisaliz', authorKey: 'b', grade: '10. sınıf', reward: 15, rewardedSolutionId: 's5', rewardedAt: previewAwardTime(1), subject: 'Biyoloji', topic: 'Hücre', time: 'Dün',
    question: 'Hücre zarından aktif taşıma ile kolaylaştırılmış difüzyon arasındaki fark nedir?', likes: 7, status: 'published', solutions: [
      { id: 's5', author: 'hucreatlas', authorKey: 'g', text: 'Kolaylaştırılmış difüzyon yoğunluk farkı yönünde ve enerji harcamadan gerçekleşir. Aktif taşıma ise enerji kullanarak yoğunluk farkına karşı da gerçekleşebilir.', votes: 3, best: true, status: 'published' },
    ],
  },
  ...PREVIEW_OWN_PAST_POSTS,
]

function visibleSolutions(post, blocked) {
  return post.solutions.filter(solution => solution.status === 'published' && !blocked.includes(solution.authorKey))
}

function solutionXp(solution) {
  return 3 + solution.votes * 2 + (solution.best ? 15 : 0) + (solution.verified ? 20 : 0)
}

function questionPointBalance(posts) {
  return posts.reduce((balance, post) => {
    const reward = post.reward || 0
    const spent = post.own && (post.status !== 'hidden' || post.rewardedSolutionId) ? reward : 0
    const earned = !post.own && !post.rewardSettledInBalance && post.solutions.some(solution => solution.id === post.rewardedSolutionId && solution.own) ? reward : 0
    return balance - spent + earned
  }, INITIAL_QUESTION_POINTS)
}

function QuestionReward({ post }) {
  if (!post.reward) return null
  const awarded = Boolean(post.rewardedSolutionId)
  if (post.status === 'hidden' && !awarded) return <span className="cd-question-reward" data-awarded="true"><CheckCircle2 size={15} aria-hidden="true" />{post.reward} puan iade</span>
  const Icon = awarded ? CheckCircle2 : Coins
  const label = awarded ? `${post.reward} puan ödül verildi` : `${post.reward} puan çözüm ödülü`
  return <span className="cd-question-reward" data-awarded={awarded || undefined} aria-label={label} title={label}><Icon size={15} aria-hidden="true" />{awarded ? '' : '+'}{post.reward} <span>puan</span></span>
}

function ContributionOverview({ posts, social, pointBalance, pointStats, period, onPeriod, onSeeAll, onProfile, onOwnProfile, full = false }) {
  const solutions = posts.filter(post => post.status === 'published' && !social.blocked.includes(post.authorKey))
    .flatMap(post => visibleSolutions(post, social.blocked))
  const own = solutions.filter(solution => solution.own)
  const xp = own.reduce((total, solution) => total + solutionXp(solution), 0)
  const members = PREVIEW_MEMBERS.filter(person => person.visibility === 'community' && !social.blocked.includes(person.id))
  const leaders = rankPointMembers([...members, { id: 'me', username: social.username, subject: 'Matematik' }], pointStats, period)
  const ownRank = leaders.find(person => person.id === 'me')
  const total = pointStats.me?.total || 0
  const level = pointLevel(total)
  const periodInfo = POINT_RANK_PERIODS.find(item => item.id === period)
  const displayed = full ? leaders : leaders.slice(0, 3)
  const showOwnRow = !full && ownRank && !displayed.includes(ownRank)

  return <div className="cd-discover-contributions" data-full={full || undefined}>
    <section className="cd-point-wallet" aria-label="Soru puanın"><span className="cd-context-icon"><Coins size={20} /></span><div><h2>Soru puanın</h2></div><strong>{pointBalance}<span> puan</span></strong></section>
    <section className="cd-discover-xp cd-point-level-card" aria-label="Topluluk seviyen">
      <div className="cd-discover-xp-heading"><span className="cd-level-medallion" aria-hidden="true">{level.number}</span><div><h2>Seviye {level.number}</h2><small>{level.name}</small></div><div className="cd-level-total"><strong>{total.toLocaleString('tr-TR')}<span> puan</span></strong><small>Toplam kazanılan</small></div></div>
      {level.next ? <><div className="cd-discover-xp-progress" role="progressbar" aria-label={`${level.next.name} seviyesine ilerleme`} aria-valuenow={total} aria-valuemin={level.minimum} aria-valuemax={level.next.minimum}><span style={{ width: `${level.progress}%` }} /></div><div className="cd-discover-xp-meta"><span>{level.next.name}</span><span>{(level.next.minimum - total).toLocaleString('tr-TR')} puan kaldı</span></div></> : <p className="cd-point-level-max">En üst seviyedesin.</p>}
      <button type="button" className="cd-text-button cd-discover-badge-link" onClick={onOwnProfile}><Zap size={16} /> {xp} XP · Rozetlerim <ChevronRight size={15} /></button>
    </section>
    <section className="cd-discover-leaders" aria-label="Puan sıralaması">
      <div className="cd-discover-section-head"><h2><Trophy size={22} />Puan sıralaması</h2></div>
      <div className="cd-segment cd-ranking-period" role="group" aria-label="Sıralama dönemi">{POINT_RANK_PERIODS.map(item => <button key={item.id} type="button" aria-pressed={period === item.id} onClick={() => onPeriod(item.id)}>{item.label}</button>)}</div>
      <div className="cd-ranking-caption"><span>{periodInfo.description}</span><span>Kazanılan puan</span></div>
      {displayed.length ? <ol>{[...displayed, ...(showOwnRow ? [ownRank] : [])].map(person => <li key={person.id} data-own={person.id === 'me' || undefined}><button type="button" onClick={() => onProfile(person.id)}><span className="cd-discover-rank" aria-label={`${person.rank}. sıra`}>{person.rank}</span><MemberAvatar person={person} /><span className="cd-discover-leader-name"><strong>{person.id === 'me' ? 'Sen' : `@${person.username}`}</strong><small>Seviye {person.level.number} · {person.level.name}</small></span><b>{person.points.toLocaleString('tr-TR')}</b></button></li>)}</ol> : <p className="cd-discover-leader-empty">Bu dönemde henüz puan kazanılmadı.</p>}
      {!ownRank && <p className="cd-discover-leader-empty">Bu dönem henüz sıralamada değilsin.</p>}
      {!full && <button type="button" className="cd-text-button cd-ranking-more" onClick={onSeeAll}>Tüm sıralama <ChevronRight size={15} /></button>}
    </section>
    {full && <section className="cd-point-level-list" aria-label="Puan seviyeleri"><h2>Puan seviyeleri</h2><ol>{POINT_LEVELS.map(item => <li key={item.number} data-current={level.number === item.number || undefined}><span className="cd-level-medallion">{item.number}</span><span><strong>{item.name}</strong><small>Seviye {item.number}</small></span><b>{item.minimum.toLocaleString('tr-TR')}+ puan</b>{item.number === level.number && <CheckCircle2 size={15} aria-label="Mevcut seviyen" />}</li>)}</ol></section>}
  </div>
}

function stateLabel(post, blocked) {
  const solutions = visibleSolutions(post, blocked)
  if (post.status === 'pending') return ['İncelemede', 'waiting']
  if (post.status === 'hidden') return ['Gizlendi', 'waiting']
  if (solutions.some(solution => solution.best)) return ['Çözüldü', 'solved']
  return solutions.length ? ['Çözüm önerildi', 'proposed'] : ['Çözüm bekliyor', 'waiting']
}

function IconButton({ icon: Icon, label, active, onClick, className = '', disabled = false, badge = 0 }) {
  return <button className={`cd-icon ${className}`} type="button" aria-label={label} aria-pressed={active} onClick={onClick} disabled={disabled}>
    <Icon size={23} strokeWidth={1.7} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
    {badge > 0 && <b className="cd-icon-badge" aria-hidden="true">{badge}</b>}
  </button>
}

function StateTag({ post, blocked }) {
  const [label, tone] = stateLabel(post, blocked)
  const Icon = tone === 'solved' ? CheckCircle2 : tone === 'proposed' ? MessageCircle : Clock3
  return <span className="cd-state" data-tone={tone}><Icon size={13} aria-hidden="true" />{label}</span>
}

function QuestionContent({ post, onZoom, onOpen, detail = false }) {
  const question = post.question?.trim()
  const note = post.caption?.trim()
  const hasText = Boolean(question || note)
  const compactAttachment = Boolean(post.image && hasText && !detail)

  return <div className="cd-hybrid-content" data-compact-attachment={compactAttachment || undefined} data-detail={detail || undefined}>
    {hasText && <div className="cd-hybrid-copy">
      {detail ? <p className="cd-hybrid-question">{question || note}</p> :
        <button type="button" className="cd-hybrid-question" onClick={onOpen}>{question || note}</button>}
      {(detail || compactAttachment) && question && note && <p className="cd-hybrid-note">{note}</p>}
    </div>}
    {post.image && (compactAttachment ? <button type="button" className="cd-hybrid-attachment" aria-label="Soru görselini büyüt" onClick={onZoom}>
      <img src={post.image} alt="Eklenen soru görseli" loading="lazy" />
      <span className="cd-attachment-zoom"><Search size={15} aria-hidden="true" /></span>
    </button> : <button type="button" className="cd-media cd-hybrid-photo" aria-label="Soru görselini büyüt" onClick={onZoom}>
      <img src={post.image} alt="Eklenen soru görseli" loading="lazy" />
      <span className="cd-media-expand" aria-hidden="true"><Search size={15} /></span>
    </button>)}
  </div>
}

function AuthorIdentity({ actor, subject, subtitle, username, onProfile, level }) {
  const label = actor.anonymous ? 'Anonim öğrenci' : `@${actor.own ? username : actor.author.replace(/^@/, '')}`
  const content = <><MemberAvatar person={{ id: actor.authorKey, username: label, subject, anonymous: actor.anonymous }} /><span className="cd-post-author"><strong>{label}</strong><span>{subtitle}{!actor.anonymous && level && <span className="cd-author-level" title={level.name}> · Seviye {level.number}</span>}</span></span></>
  return actor.anonymous ? <div className="cd-author-identity">{content}</div> : <button type="button" className="cd-author-identity" aria-label={`${label} profilini aç`} onClick={() => onProfile(actor.authorKey)}>{content}</button>
}

function Post({ post, blocked, onLike, onSave, onOpen, onMenu, onZoom, username, onProfile }) {
  const solutions = visibleSolutions(post, blocked)
  return <article className="cd-post" aria-label={`${post.subject}, ${post.topic} sorusu`}>
    <div className="cd-post-head">
      <AuthorIdentity actor={post} subject={post.subject} subtitle={post.time} username={username} onProfile={onProfile} />
      <QuestionReward post={post} />
      <IconButton icon={Ellipsis} label="Soru seçenekleri" onClick={() => onMenu(post.id)} />
    </div>
    <div className="cd-topic-row"><button className="cd-topic-link" onClick={() => onOpen(post.id)}>{post.subject}<span> · </span>{post.topic}</button>{post.own && post.status !== 'published' && <StateTag post={post} blocked={blocked} />}</div>
    <QuestionContent post={post} onOpen={() => onOpen(post.id)} onZoom={() => onZoom(post)} />
    <div className="cd-post-body cd-hybrid-post-body">
      <div className="cd-actions">
        <button className={`cd-action ${post.liked ? 'is-liked' : ''}`} type="button" aria-label={post.liked ? 'Beğeniyi geri al' : 'Soruyu beğen'} aria-pressed={Boolean(post.liked)} disabled={post.own} onClick={() => onLike(post.id)}>
          <Heart size={22} strokeWidth={1.9} fill={post.liked ? 'currentColor' : 'none'} /><span>{post.likes}</span>
        </button>
        <button className="cd-action cd-hybrid-solve" type="button" onClick={() => onOpen(post.id)}><MessageCircle size={23} strokeWidth={1.7} /><span>{solutions.length ? `${solutions.length} çözüm` : 'Çözüm ekle'}</span></button>
        <button className={`cd-action cd-bookmark ${post.saved ? 'is-saved' : ''}`} aria-label={post.saved ? 'Kaydı kaldır' : 'Soruyu kaydet'} aria-pressed={Boolean(post.saved)} type="button" onClick={() => onSave(post.id)}><Bookmark size={22} strokeWidth={1.9} fill={post.saved ? 'currentColor' : 'none'} /></button>
      </div>
    </div>
  </article>
}

function filterFeedPosts(posts, blocked, { filter, subject, topic, grade, search, friendIds = [] }) {
  let result = posts.filter(post => post.status === 'published' && !blocked.includes(post.authorKey))
  if (filter === 'Cevap bekleyen') result = result.filter(post => !visibleSolutions(post, blocked).length)
  if (filter === 'Çözülmüş') result = result.filter(post => visibleSolutions(post, blocked).some(solution => solution.best))
  if (filter === 'Arkadaşlarım') result = result.filter(post => !post.anonymous && friendIds.includes(post.authorKey))
  if (subject !== 'Tümü') result = result.filter(post => post.subject === subject)
  if (topic !== 'Tümü') result = result.filter(post => post.topic === topic)
  if (grade !== 'Tümü') result = result.filter(post => post.grade === grade)
  if (search.trim()) {
    const query = search.toLocaleLowerCase('tr')
    result = result.filter(post => [post.subject, post.topic, post.question, post.caption].some(value => String(value || '').toLocaleLowerCase('tr').includes(query)))
  }
  if (filter === 'Popüler') result = [...result].sort((a, b) => b.likes - a.likes)
  if (filter === 'Bana uygun') result = [...result].sort((a, b) => Number(b.grade === '11. sınıf') - Number(a.grade === '11. sınıf'))
  return result
}

function GlassSelect({ label, value, options, allLabel, onChange, disabled = false }) {
  return <label>{label}<span className="cd-filter-select">
    <select disabled={disabled} value={value} onChange={event => onChange(event.target.value)}>
      {allLabel && <option value="Tümü">{allLabel}</option>}
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
    <ChevronDown size={16} aria-hidden="true" />
  </span></label>
}

function FeedFilterPanel({ anchor, initial, posts, blocked, search, friendIds, onApply, onClose }) {
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(initial)
  const subjects = [...new Set([...Object.keys(SUBJECTS), draft.subject])].filter(value => value !== 'Tümü')
  const topics = [...new Set([...(SUBJECTS[draft.subject] || []), draft.topic])].filter(value => value !== 'Tümü')
  const count = filterFeedPosts(posts, blocked, { ...draft, search, friendIds }).length

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    const position = () => {
      if (!anchor || window.innerWidth <= 760) return
      const box = anchor.getBoundingClientRect()
      const width = dialog.offsetWidth
      const height = dialog.offsetHeight
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, box.right - width))
      const below = box.bottom + 8
      const top = below + height <= window.innerHeight - 12 ? below : Math.max(12, box.top - height - 8)
      dialog.style.setProperty('--cd-filter-left', `${left}px`)
      dialog.style.setProperty('--cd-filter-top', `${top}px`)
    }
    position()
    window.addEventListener('resize', position)
    return () => { window.removeEventListener('resize', position); dialog.close() }
  }, [anchor])

  return <dialog ref={dialogRef} className="cd-question-filter" aria-label="Soruları filtrele" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <form className="cd-question-filter-form" onSubmit={event => { event.preventDefault(); onApply(draft) }}>
      <header className="cd-question-filter-header"><div><SlidersHorizontal size={19} strokeWidth={1.9} /><h2>Soruları filtrele</h2></div><button type="button" className="cd-icon cd-question-filter-close" aria-label="Kapat" onClick={onClose}><X size={21} /></button></header>
      <div className="cd-question-filter-fields">
        <GlassSelect label="Ders" value={draft.subject} options={subjects} allLabel="Tüm dersler" onChange={subject => setDraft(current => ({ ...current, subject, topic: 'Tümü' }))} />
        <GlassSelect label="Konu" value={draft.topic} options={topics} allLabel="Tüm konular" disabled={draft.subject === 'Tümü'} onChange={topic => setDraft(current => ({ ...current, topic }))} />
        <GlassSelect label="Sınıf seviyesi" value={draft.grade} options={CLASS_LEVELS} allLabel="Tüm sınıflar" onChange={grade => setDraft(current => ({ ...current, grade }))} />
      </div>
      <div className="cd-question-filter-order"><span>Sıralama</span><div className="cd-filter-order-options" role="group" aria-label="Sıralama">{FILTERS.map(value => <button type="button" key={value} aria-pressed={draft.filter === value} onClick={() => setDraft(current => ({ ...current, filter: value }))}>{value}</button>)}</div></div>
      <footer className="cd-question-filter-footer"><button type="button" className="cd-text-button" onClick={() => setDraft(DEFAULT_FEED_FILTERS)}>Sıfırla</button><button type="submit" className="cd-primary"><span aria-live="polite">{count} soruyu göster</span><ArrowRight size={17} /></button></footer>
    </form>
  </dialog>
}

function Sheet({ title, onClose, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className={`cd-sheet ${wide ? 'cd-sheet-wide' : ''}`} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }} aria-label={title}>
    <div className="cd-sheet-content">
      <div className="cd-sheet-grip" />
      <header><h2>{title}</h2><IconButton icon={X} label="Kapat" onClick={onClose} /></header>
      {children}
    </div>
  </dialog>
}

function PageTitle({ title, subtitle, back, action }) {
  return <header className="cd-page-title">{back && <IconButton icon={ArrowLeft} label="Geri dön" onClick={back} />}<div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</header>
}

function PhotoInput({ image, setImage, setError, solution, reading, setReading }) {
  const camera = useRef(null)
  const gallery = useRef(null)
  const galleryAction = useRef(null)
  const activeReader = useRef(null)
  useEffect(() => () => activeReader.current?.abort(), [])

  function choose(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError('10 MB altında JPG, PNG veya WebP görseli seç.')
      return
    }
    const reader = new FileReader()
    activeReader.current = reader
    setError('')
    setReading(true)
    reader.onload = () => { setImage(String(reader.result)); setReading(false) }
    reader.onerror = () => { setError('Görsel açılamadı. Yeniden dene.'); setReading(false) }
    reader.onabort = () => setReading(false)
    reader.readAsDataURL(file)
  }
  return <div className="cd-composer-upload" aria-busy={reading}>
    <input type="file" ref={camera} accept="image/*" capture="environment" hidden onChange={choose} />
    <input type="file" ref={gallery} accept="image/jpeg,image/png,image/webp" hidden onChange={choose} />
    {image && <div className="cd-upload-preview">
      <img src={image} alt={solution ? "Seçilen çözüm görseli" : "Seçilen soru görseli"} />
      <IconButton icon={X} label="Görseli kaldır" disabled={reading} onClick={() => { setImage(null); setError(''); galleryAction.current?.focus() }} />
    </div>}
    <div className="cd-upload-toolbar">
      <div className="cd-upload-summary" role="status">
        <span className="cd-upload-icon">{image ? <CheckCircle2 size={22} strokeWidth={1.7} /> : <ImagePlus size={24} strokeWidth={1.6} />}</span>
        <div><strong>{reading ? 'Görsel hazırlanıyor…' : image ? 'Görsel eklendi' : 'Görsel ekle'}</strong><small>{image ? 'Görselin okunaklı olduğundan emin ol.' : 'İsteğe bağlı · JPG, PNG, WebP · 10 MB'}</small></div>
      </div>
      <div className="cd-photo-actions">
        <button type="button" disabled={reading} onClick={() => camera.current.click()}><Camera size={19} />Kamera</button>
        <button ref={galleryAction} type="button" disabled={reading} onClick={() => gallery.current.click()}><ImagePlus size={19} />{image ? 'Değiştir' : 'Galeri'}</button>
      </div>
    </div>
  </div>
}

function Composer({ onPublish, onClose, solution = false, pointBalance = 0, reward = 0 }) {
  const [image, setImage] = useState(null)
  const [text, setText] = useState('')
  const [caption, setCaption] = useState('')
  const [grade, setGrade] = useState('11. sınıf')
  const [rewardPoints, setRewardPoints] = useState(pointBalance >= 10 ? 10 : 5)
  const [subject, setSubject] = useState('Matematik')
  const [topic, setTopic] = useState(SUBJECTS.Matematik[0])
  const [anonymous, setAnonymous] = useState(true)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const submit = event => {
    event.preventDefault()
    if (reading) return
    if (!text.trim() && !image) {
      setError(solution ? 'Çözümünü yaz veya görsel ekle.' : 'Sorunu yaz veya görsel ekle.'); return
    }
    if (!solution && rewardPoints > pointBalance) {
      setError('Bu ödül için yeterli soru puanın yok.'); return
    }
    onPublish({ image, question: text.trim(), caption: caption.trim(), grade, subject, topic, reward: rewardPoints, anonymous })
  }
  return <form className="cd-form cd-composer cd-hybrid-composer" onSubmit={submit}>
    <label className="cd-hybrid-main-field">{solution ? 'Çözümün' : 'Soru metni'}
      <textarea value={text} onChange={event => { setText(event.target.value); setError('') }} placeholder={solution ? 'Çözüm adımlarını anlat veya görsel ekle…' : 'Sorunu yaz veya fotoğraf ekle…'} rows={4} maxLength={1200} />
    </label>
    <PhotoInput image={image} setImage={setImage} setError={setError} solution={solution} reading={reading} setReading={setReading} />
    {!solution && <label className="cd-hybrid-note-field"><span>Nerede takıldın? <small>İsteğe bağlı</small></span><textarea value={caption} onChange={event => setCaption(event.target.value)} placeholder="Anlamakta zorlandığın adımı anlat…" rows={2} maxLength={500} /></label>}
    {error && <p className="cd-error" role="alert">{error}</p>}
    {!solution && <>
      <fieldset className="cd-composer-details">
        <legend>Soru bilgileri</legend>
        <div className="cd-composer-detail-grid">
          <GlassSelect label="Ders" value={subject} options={Object.keys(SUBJECTS)} onChange={value => { setSubject(value); setTopic(SUBJECTS[value][0]) }} />
          <GlassSelect label="Konu" value={topic} options={SUBJECTS[subject]} onChange={setTopic} />
          <GlassSelect label="Sınıf" value={grade} options={CLASS_LEVELS} onChange={setGrade} />
          <label>Çözüm ödülü<span className="cd-filter-select"><select value={rewardPoints} onChange={event => { setRewardPoints(Number(event.target.value)); setError('') }}>{QUESTION_REWARDS.map(points => <option key={points} value={points} disabled={points > pointBalance}>{points} puan</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></label>
        </div>
      </fieldset>
      <div className="cd-point-reservation"><span className="cd-context-icon"><Coins size={19} /></span><div><strong>{pointBalance} puanın var</strong><small>{pointBalance >= rewardPoints ? `Ödül ayrılınca ${pointBalance - rewardPoints} puanın kalacak.` : 'Ödül için en az 5 puan gerekir.'}</small></div><span className="cd-point-cost">−{rewardPoints} puan</span></div>
      <p className="cd-point-hint">Ödül ilk onaylanmış çözüme verilir. Ödül verilmeden sorunu geri çekersen puanların iade edilir.</p>
    </>}
    {solution && reward > 0 && <div className="cd-point-reservation"><span className="cd-context-icon"><Coins size={19} /></span><div><strong>+{reward} puan çözüm ödülü</strong><small>İlk onaylanan çözüm ödülü kazanır.</small></div></div>}
    <label className="cd-toggle-row"><span><strong>Anonim paylaş</strong><small>Kullanıcı adın gizlenir.</small></span><input type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} /><span className="cd-switch" aria-hidden="true" /></label>
    <footer className="cd-composer-footer">
      <p className="cd-form-hint"><ShieldCheck size={17} /> Görsel ve metinde kişisel bilgi bulunmasın.</p>
      <button className="cd-primary cd-submit" type="submit" disabled={reading || (!solution && rewardPoints > pointBalance)}>İncelemeye gönder <ArrowRight size={18} /></button>
    </footer>
    {onClose && <button type="button" className="cd-secondary" onClick={onClose}>Vazgeç</button>}
  </form>
}

function SolutionCard({ solution, post, onVote, onBest, onNotebook, onMenu, username, onProfile, authorLevels }) {
  return <article className="cd-solution">
    <div className="cd-solution-head"><AuthorIdentity actor={solution} subject={post.subject} subtitle="Topluluk çözümü" username={username} onProfile={onProfile} level={authorLevels[solution.authorKey]} />{solution.best && <span className="cd-award"><Trophy size={15} />En iyi çözüm</span>}{!solution.own && <IconButton icon={Ellipsis} label="Çözüm seçenekleri" onClick={onMenu} />}</div>
    {solution.verified && <span className="cd-verification"><ShieldCheck size={15} /> Akademik olarak incelendi</span>}
    {post.rewardedSolutionId === solution.id && <span className="cd-solution-reward"><Coins size={16} /> +{post.reward} puan kazanıldı</span>}
    {solution.text && <p>{solution.text}</p>}
    {solution.image && <img className="cd-solution-img" src={solution.image} alt="Çözüm görseli" />}
    <div className="cd-solution-actions">
      <button className={`cd-secondary ${solution.voted ? 'is-selected' : ''}`} disabled={solution.own} onClick={onVote}><Heart size={18} fill={solution.voted ? 'currentColor' : 'none'} />{solution.votes} Faydalı</button>
      <button className="cd-secondary" onClick={onNotebook}><Bookmark size={18} />Defterime kaydet</button>
    </div>
    {post.own && !solution.own && <button className="cd-secondary cd-best-action" onClick={onBest}><CheckCircle2 size={18} />{solution.best ? 'En iyi seçimini geri al' : 'En iyi çözüm seç'}</button>}
  </article>
}

function Empty({ title, onAction, action }) {
  return <div className="cd-empty"><CircleHelp size={38} strokeWidth={1.25} /><h2>{title}</h2>{onAction && <button className="cd-secondary" onClick={onAction}>{action}</button>}</div>
}

function ProfileView({ tab, setTab, posts, saved, blocked, reports, notebookItems, pointBalance, earnedPoints, onOpen, onApprove, social, studyAchievements, onSaveProfile, onDirectory, onMessages }) {
  const ownEntries = posts.flatMap(post => post.solutions.filter(solution => solution.own).map(solution => ({ post, solution })))
  const published = ownEntries.filter(({ post, solution }) => post.status === 'published' && !blocked.includes(post.authorKey) && solution.status === 'published')
  const ownSolutions = published.map(({ solution }) => solution)
  const own = posts.filter(post => post.own && ['published', 'pending'].includes(post.status))
  const stats = {
    questions: own.filter(post => post.status === 'published').length,
    solutions: new Set(published.map(({ post }) => post.id)).size,
    helpful: ownSolutions.reduce((total, solution) => total + solution.votes, 0),
    best: ownSolutions.filter(solution => solution.best).length,
    xp: ownSolutions.reduce((total, solution) => total + solutionXp(solution), 0),
  }
  const friends = PREVIEW_MEMBERS.filter(person => relationshipFor(social, person.id) === 'friend').length
  const incoming = PREVIEW_MEMBERS.filter(person => relationshipFor(social, person.id) === 'incoming').length
  const pending = posts.flatMap(post => post.status === 'pending' ? [{ post, solution: null }] : post.status === 'published' ? post.solutions.filter(solution => solution.status === 'pending').map(solution => ({ post, solution })) : [])
  return <>
    <ProfileSettingsMenu
      account={close => <SocialProfileSettings account social={social} onSave={onSaveProfile} onClose={close} />}
      privacy={close => <>
        <SocialProfileSettings social={social} onSave={onSaveProfile} onClose={close} />
        <div className="cd-list-line"><span>Gönderilen bildirimler</span><strong>{reports.length + social.reports.length}</strong></div>
      </>}
      participation={close => (
        <div className="cd-form">
          <p>Bu işlem yalnızca yerel önizlemeyi etkiler.</p>
          <button type="button" className="cd-secondary" onClick={() => { onSaveProfile({ paused: !social.paused }); close() }}>
            {social.paused ? 'Katılımı sürdür' : 'Katılımı duraklat'}
          </button>
        </div>
      )}
    />
    {social.paused && <p role="status">Önizlemede topluluk katılımın duraklatıldı.</p>}
    <CommunityProfileHero avatar={<MemberAvatar person={{ id: 'me', username: social.username }} large />} name="Deniz" username={`@${social.username}`} subtitle="11. sınıf" stats={stats} earnedPoints={earnedPoints} pointBalance={pointBalance}
      featuredBadges={<FeaturedBadges preview stats={stats} study={studyAchievements} earnedPoints={earnedPoints} />}
      socialActions={COMMUNITY_CONNECTIONS && <><button type="button" className="cd-secondary" onClick={() => onDirectory('friends')}><UsersRound size={19} /><span className="cd-community-action-copy"><strong>{friends} arkadaş</strong>{incoming > 0 && <small>{incoming} istek</small>}</span></button><button type="button" className="cd-secondary" onClick={onMessages}><MessageCircle size={19} />Mesajlar</button></>} />
    <div className="cd-profile-tabs" role="group" aria-label="Profil bölümleri">{['Çözümlerim','Sorularım','Kaydedilenler'].map(value => <button key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>{value}</button>)}</div>
    {tab === 'Çözümlerim' && <section className="cd-section cd-profile-content"><ProfileSolutionHistory entries={ownEntries} onOpen={onOpen} own /></section>}
    {tab === 'Sorularım' && <section className="cd-section cd-profile-content cd-my-questions">
      {own.length ? own.map(post => <ProfileQuestion key={post.id} post={post} onOpen={onOpen} solutions={visibleSolutions(post, blocked)} />)
        : <p className="cd-profile-history-empty">Henüz bir soru paylaşmadın.</p>}
    </section>}
    {tab === 'Kaydedilenler' && <div className="cd-section cd-profile-content">{saved.length ? saved.map(post => <button className="cd-list-line" key={post.id} onClick={() => onOpen(post.id)}><span><strong>{post.topic}</strong><small>{post.subject}</small></span><Bookmark size={18} /></button>) : <p>Kaydettiğin sorular burada görünür.</p>}<p>{notebookItems.length} çözüm defterine eklendi.</p></div>}
    <details className="cd-profile-collection">
      <summary>Rozet koleksiyonum</summary>
      <CommunityBadgeShelf stats={stats} earnedPoints={earnedPoints} own />
      <StudyProfileAchievements stats={studyAchievements} own />
    </details>
    <section className="cd-section cd-moderation"><span className="cd-demo-tag">Tasarım denemesi</span><h2>Moderasyon kuyruğu</h2>{pending.length ? pending.map(({ post, solution }) => <div key={solution?.id || post.id} className="cd-list-line"><span><strong>{post.subject} · {solution ? 'Çözüm' : 'Soru'}</strong><small>{solution?.text || post.question || 'Görsel içerik'}</small></span><button className="cd-secondary" onClick={() => onApprove(post.id, solution?.id)}><Check size={17} />Onayla</button></div>) : <p>İncelemede bekleyen içerik yok.</p>}</section>
  </>
}

export default function CommunityDesignPreview() {
  const [params, setParams] = useSearchParams()
  const requestedScreen = params.get('ekran') || 'akis'
  const screen = !COMMUNITY_CONNECTIONS && ['arkadaslar', 'mesajlar'].includes(requestedScreen) ? 'profil' : requestedScreen
  const [dark, toggleTheme] = useColorMode()
  const [posts, setPosts] = useState(INITIAL_POSTS)
  const [profileTab, setProfileTab] = useState('Çözümlerim')
  const [rankingPeriod, setRankingPeriod] = useState('weekly')
  const [studyData, setStudyData] = useState(() => {
    const initial = createPreviewStudyData()
    try {
      const records = JSON.parse(sessionStorage.getItem('drkoc-community-preview-study-v1') || '[]')
      if (Array.isArray(records)) initial.dailyLogs = [...records.filter(row => row?.previewRecord && typeof row.id === 'string' && typeof row.topic === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.study_date) && ['duration_minutes','correct','incorrect','empty'].every(key => Number.isInteger(row[key]) && row[key] >= 0)), ...initial.dailyLogs]
    } catch { /* Yerel önizleme depolaması kullanılamadığında örnek veriler yeterlidir. */ }
    return initial
  })
  const stopwatch = useStudyStopwatch({ scope: 'community-preview', preview: true })
  const studyToday = toKey(new Date())
  const studyAchievements = useMemo(() => buildStudyAchievements(studyData, studyToday), [studyData, studyToday])
  const topicOptions = [...new Set([...Object.entries(SUBJECTS).flatMap(([name, topics]) => topics.map(topic => `${name} - ${topic}`)), ...studyData.dailyLogs.map(log => log.topic)])]
  function saveStudy(payload, { actionId }) {
    const previous = studyData.dailyLogs.find(row => row.id === actionId)
    const row = { ...payload, id: actionId, previewRecord: true }
    if (!previous) {
      const next = [row, ...studyData.dailyLogs]
      try { sessionStorage.setItem('drkoc-community-preview-study-v1', JSON.stringify(next.filter(item => item.previewRecord))) } catch { /* Önizleme bellekte devam eder. */ }
      setStudyData(current => ({ ...current, dailyLogs: next }))
    }
    if (stopwatch.session?.id === actionId) stopwatch.reset(actionId)
    setSheet(null)
    setToast('Çalışma kaydın eklendi. Grafikler güncellendi.')
    return { status: 'saved' }
  }

  const [filter, setFilter] = useState(FILTERS[0])
  const [subject, setSubject] = useState('Tümü')
  const [topic, setTopic] = useState('Tümü')
  const [gradeFilter, setGradeFilter] = useState('Tümü')
  const [search, setSearch] = useState('')
  const [social, setSocial] = useState(loadSocialPreview)
  const blocked = social.blocked
  const friendIds = useMemo(() => PREVIEW_MEMBERS.filter(person => relationshipFor(social, person.id) === 'friend').map(person => person.id), [social])
  const [messageReportId, setMessageReportId] = useState(null)
  const unread = social.messages.filter(message => message.sender !== 'me' && !message.read && canMessage(social, message.peer)).length
  const incomingRequests = COMMUNITY_CONNECTIONS ? PREVIEW_MEMBERS.filter(person => relationshipFor(social, person.id) === 'incoming').length : 0
  const visited = PREVIEW_MEMBERS.find(person => person.username === params.get('uye'))
  const conversation = PREVIEW_MEMBERS.find(person => person.username === params.get('sohbet'))
  useEffect(() => persistSocialPreview(social), [social])
  const markRead = useCallback(id => setSocial(current => markPreviewThreadRead(current, id)), [])
  const [reports, setReports] = useState([])
  const [notebookItems, setNotebookItems] = useState([])
  const [sheet, setSheet] = useState(null)
  const filterAnchor = useRef(null)
  const [toast, setToast] = useState('')
  const [reportReason, setReportReason] = useState('')
  const [menuPost, setMenuPost] = useState(null)
  const [menuSolution, setMenuSolution] = useState(null)
  const [zoomPost, setZoomPost] = useState(null)
  const selected = posts.find(post => post.id === params.get('soru'))
  const pointBalance = questionPointBalance(posts)
  const pointStats = useMemo(() => previewPointStats(posts), [posts])
  const authorLevels = Object.fromEntries([
    ...PREVIEW_MEMBERS.filter(person => canSeeAchievements(social, person)).map(person => [person.id, pointLevel(pointStats[person.id]?.total || 0)]),
    ['me', pointLevel(pointStats.me?.total || 0)],
  ])
  const saved = posts.filter(post => post.saved && post.status === 'published' && !blocked.includes(post.authorKey))
  const visible = useMemo(() => filterFeedPosts(posts, blocked, { filter, subject, topic, grade: gradeFilter, search, friendIds }), [posts, filter, subject, topic, gradeFilter, search, blocked, friendIds])
  const activeFilterCount = [subject, topic, gradeFilter].filter(value => value !== 'Tümü').length
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer) }, [toast])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen, selected?.id, visited?.id, conversation?.id])
  const go = id => {
    setToast('')
    setSheet(null)
    setParams(id === 'akis' ? {} : { ekran: id })
  }
  const open = id => {
    setToast('')
    const next = { ekran: 'cozumler', soru: id }
    if (screen === 'uye' && visited) { next.donus = 'uye'; next.uye = visited.username }
    else if (screen === 'profil' || screen === 'calismalar') next.donus = screen
    setParams(next)
  }
  const backFromQuestion = () => {
    const origin = params.get('donus')
    if (origin === 'uye' && visited) { setParams({ ekran: 'uye', uye: visited.username }); return }
    go(origin === 'profil' || origin === 'calismalar' ? origin : 'akis')
  }
  const openDirectory = (tab = 'discover') => { setSheet(null); setParams({ ekran: 'arkadaslar', bolum: tab }) }
  const openProfile = id => {
    if (id === 'me') { go('profil'); return }
    const person = PREVIEW_MEMBERS.find(item => item.id === id)
    if (person && !blocked.includes(id)) { setSheet(null); setParams({ ekran: 'uye', uye: person.username }) }
  }
  const openMessage = id => {
    const person = PREVIEW_MEMBERS.find(item => item.id === id)
    if (person && canMessage(social, id)) { setSheet(null); setParams({ ekran: 'mesajlar', sohbet: person.username }) }
  }
  const socialAction = (id, action) => {
    setSocial(current => updateRelationship(current, id, action))
    const messages = { request: 'Arkadaşlık isteği gönderildi.', accept: 'Arkadaşlık isteği kabul edildi.', decline: 'İstek reddedildi.', cancel: 'İstek iptal edildi.', remove: 'Arkadaşlık kaldırıldı.' }
    setToast(messages[action])
  }
  const sendMessage = (id, text) => {
    if (!canMessage(social, id) || !text.trim() || text.trim().length > 1000) return false
    const messageId = createClientActionId()
    setSocial(current => sendPreviewMessage(current, id, text, messageId))
    return true
  }
  const saveSocialProfile = changes => { setSocial(current => ({ ...current, ...changes })); setToast('Profilin güncellendi.') }
  const reportMessage = id => { setMessageReportId(id); setReportReason(''); setSheet('message-report') }
  const changePost = (id, update) => setPosts(current => current.map(post => post.id === id ? update(post) : post))
  const changeSolution = (postId, solutionId, update) => changePost(postId, post => ({ ...post, solutions: post.solutions.map(solution => solution.id === solutionId ? update(solution) : solution) }))
  const like = id => changePost(id, post => post.own ? post : ({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }))
  const save = id => { const post = posts.find(item => item.id === id); changePost(id, item => ({ ...item, saved: !item.saved })); setToast(post.saved ? 'Kayıt kaldırıldı.' : 'Soruyu kaydettin.') }
  const chooseMenu = (id, solutionId = null) => { setMenuPost(id); setMenuSolution(solutionId); setSheet('menu') }
  const zoom = post => { setZoomPost(post); setSheet('image') }
  const addQuestion = values => {
    if (!QUESTION_REWARDS.includes(values.reward) || values.reward > pointBalance) {
      setToast('Bu soru için yeterli puanın yok.'); return
    }
    setPosts(current => [{ ...values, id: createClientActionId(), author: values.anonymous ? 'Anonim öğrenci' : social.username, authorKey: 'me', own: true, likes: 0, solutions: [], time: 'Şimdi', status: 'pending' }, ...current])
    go('profil'); setToast(`Sorun incelemeye gönderildi. ${values.reward} puan ödül ayrıldı.`)
  }
  const addSolution = values => {
    changePost(selected.id, post => ({ ...post, solutions: [...post.solutions, { id: createClientActionId(), author: values.anonymous ? 'Anonim öğrenci' : social.username, authorKey: 'me', own: true, anonymous: values.anonymous, text: values.question, image: values.image, votes: 0, createdAt: Date.now(), status: 'pending' }] }))
    setSheet(null); setToast('Çözümün incelemeye gönderildi.')
  }
  const withdrawQuestion = post => {
    if (!post.own || post.status === 'hidden') return
    changePost(post.id, item => ({ ...item, status: 'hidden' }))
    setSheet(null)
    setToast(!post.rewardedSolutionId && post.reward ? `Soru geri çekildi. ${post.reward} puan iade edildi.` : 'Soru akıştan kaldırıldı.')
  }
  const vote = (postId, id) => changeSolution(postId, id, solution => solution.own ? solution : ({ ...solution, voted: !solution.voted, votes: solution.votes + (solution.voted ? -1 : 1) }))
  const chooseBest = (postId, id) => changePost(postId, post => ({ ...post, solutions: post.solutions.map(solution => ({ ...solution, best: solution.id === id && !solution.best })) }))
  const addNotebook = (post, solution) => { if (notebookItems.some(item => item.solutionId === solution.id)) { setToast('Bu çözüm zaten defterinde.'); return }; setNotebookItems(current => [...current, { postId: post.id, solutionId: solution.id, title: `${post.subject} · ${post.topic}` }]); setToast('Çözüm defterine eklendi.') }
  const approve = (postId, solutionId) => {
    if (!solutionId) {
      changePost(postId, post => ({ ...post, status: 'published' }))
      setToast('Örnek soru yayınlandı.')
      return
    }
    const post = posts.find(item => item.id === postId)
    const solution = post?.solutions.find(item => item.id === solutionId)
    if (!post || !solution || solution.status !== 'pending' || post.status !== 'published') return
    const earnsReward = Boolean(post.reward && !post.rewardedSolutionId && post.authorKey !== solution.authorKey)
    const awardedAt = earnsReward ? Date.now() : undefined
    changePost(postId, current => ({
      ...current,
      rewardedSolutionId: current.rewardedSolutionId || (earnsReward ? solutionId : undefined),
      rewardedAt: current.rewardedAt || awardedAt,
      solutions: current.solutions.map(item => item.id === solutionId ? { ...item, status: 'published' } : item),
    }))
    setToast(earnsReward && solution.own ? `Çözümün yayınlandı. +${post.reward} puan kazandın!` : 'Örnek çözüm yayınlandı.')
  }
  const openFilterPanel = event => { filterAnchor.current = event.currentTarget; setSheet('filters') }
  const applyFilterPanel = next => {
    setSubject(next.subject)
    setTopic(next.topic)
    setGradeFilter(next.grade)
    setFilter(next.filter)
    go('akis')
  }
  const clearFilters = () => { setSearch(''); applyFilterPanel(DEFAULT_FEED_FILTERS) }
  const closeSheet = () => setSheet(null)
  const menuTarget = posts.find(post => post.id === menuPost)
  const menuSolutionTarget = menuTarget?.solutions.find(solution => solution.id === menuSolution)
  const menuActor = menuSolutionTarget || menuTarget
  const activeNav = ['uye','arkadaslar','mesajlar'].includes(screen) ? 'profil' : screen === 'cozumler' ? 'akis' : screen
  const renderNav = () => <>{NAV.map(({ id, name, Icon }) => <button key={id} type="button" className={`cd-nav-item ${id === 'paylas' ? 'cd-nav-plus' : ''}`} aria-label={name} aria-current={activeNav === id ? 'page' : undefined} onClick={() => go(id)}><span><Icon size={24} strokeWidth={activeNav === id ? 2.4 : 1.8} /></span><small>{name}</small></button>)}</>
  return <div className="community-design community-discover" data-theme={dark ? 'dark' : 'light'}>
    <div className="cd-shell">
      <aside className="cd-sidebar" aria-label="Ana gezinme">
        <button className="cd-brand" aria-label="DRKOÇ ana sayfa" onClick={() => go('akis')}><Logo variant="community" /></button>
        <nav className="cd-desktop-nav">{renderNav()}</nav>
        <div className="cd-side-footer"><span className="cd-demo-tag">Yerel önizleme</span></div>
      </aside>
      <div className="cd-main">
        <header className="cd-topbar">
          <div className="cd-topbar-inner">
            <button className="cd-brand cd-brand-mobile" aria-label="DRKOÇ ana sayfa" onClick={() => go('akis')}><Logo variant="community" /></button>
            <span className="cd-top-title">Öğrenme topluluğu</span>
            <div className="cd-top-buttons">
              <IconButton icon={dark ? Sun : Moon} label="Temayı değiştir" onClick={toggleTheme} />
              <IconButton icon={Search} label={COMMUNITY_CONNECTIONS ? 'Soru veya öğrenci ara' : 'Soru ara'} onClick={() => setSheet('search')} />
              {COMMUNITY_CONNECTIONS && <IconButton icon={MessageCircle} label={unread ? `Mesajlar (${unread} okunmamış)` : 'Mesajlar'} badge={unread} onClick={() => go('mesajlar')} />}
              <IconButton icon={Bell} label="Bildirimler" badge={incomingRequests} onClick={() => setSheet('notifications')} />
            </div>
          </div>
        </header>
        <main className="cd-content" key={screen}>
          {screen === 'akis' && <>
            <div className="cd-feed-intro cd-discover-intro">
              <h1>Sorular</h1>
              <button className="cd-level cd-discover-rank-trigger" type="button" aria-label={`${pointBalance} soru puanı ve sıralama`} onClick={() => setSheet('contributions')}>
                <Coins size={18} />{pointBalance} puan
              </button>
            </div>
            <div className="cd-discover-search-row">
              <label className="cd-discover-search"><Search size={20} aria-hidden="true" /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Soru ara" aria-label="Topluluk sorularında ara" maxLength={80} /></label>
              <button type="button" className="cd-primary cd-discover-ask" onClick={() => go('paylas')}><Plus size={20} />Soru sor</button>
            </div>
            <CommunitySubjectRail
              subjects={Object.keys(SUBJECTS)}
              value={subject === 'Tümü' ? '' : subject}
              onChange={next => { setSubject(next || 'Tümü'); setTopic('Tümü') }}
            />
            <div className="cd-feed-controls cd-discover-controls"><div className="cd-segment cd-discover-segment" role="group" aria-label="Akış sıralaması">{FILTERS.map(value => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}</div><IconButton icon={SlidersHorizontal} label="Soru filtreleri" className="cd-filter-button" badge={activeFilterCount} onClick={openFilterPanel} /></div>
            {topic !== 'Tümü' && <div className="cd-active-filter" aria-label="Etkin filtreler">
              {topic !== 'Tümü' && <button onClick={() => setTopic('Tümü')} aria-label="Konu filtresini kaldır">{topic}<X size={14} /></button>}
            </div>}
            <div className="cd-feed">{visible.length ? visible.map(post => <Post key={post.id} post={post} blocked={blocked} onLike={like} onSave={save} onOpen={open} onMenu={chooseMenu} onZoom={zoom} username={social.username} onProfile={openProfile} />) : <Empty title="Uygun soru yok" action="Filtreyi temizle" onAction={clearFilters} />}</div>
          </>}
          {screen === 'paylas' && <section className="cd-composer-page"><PageTitle title="Soru paylaş" back={() => go('akis')} /><Composer pointBalance={pointBalance} onPublish={addQuestion} /></section>}
          {screen === 'cozumler' && selected && (selected.own || selected.status === 'published' && !blocked.includes(selected.authorKey)) && <>
            <PageTitle title="Çözümler" subtitle={`${selected.subject} · ${selected.topic}`} back={backFromQuestion} action={<IconButton icon={Bookmark} label={selected.saved ? 'Kaydı kaldır' : 'Kaydet'} active={Boolean(selected.saved)} onClick={() => save(selected.id)} />} />
            <div className="cd-detail-summary"><div className="cd-topic-row"><span>{selected.grade}</span><div className="cd-detail-reward-status"><QuestionReward post={selected} /><StateTag post={selected} blocked={blocked} /></div></div><QuestionContent post={selected} detail onZoom={() => zoom(selected)} /></div>
            {selected.own && selected.status !== 'hidden' && <button className="cd-secondary cd-withdraw-question" type="button" onClick={() => withdrawQuestion(selected)}><X size={17} />Paylaşımı geri çek</button>}
            <div className="cd-detail-heading"><h2>{visibleSolutions(selected, blocked).length} çözüm</h2></div>
            {visibleSolutions(selected, blocked).length ? [...visibleSolutions(selected, blocked)].sort((a, b) => Number(Boolean(b.best)) - Number(Boolean(a.best)) || b.votes - a.votes).map(solution => <SolutionCard key={solution.id} solution={solution} post={selected} onVote={() => vote(selected.id, solution.id)} onBest={() => chooseBest(selected.id, solution.id)} onNotebook={() => addNotebook(selected, solution)} onMenu={() => chooseMenu(selected.id, solution.id)} username={social.username} onProfile={openProfile} authorLevels={authorLevels} />) : <Empty title="İlk çözümü sen ekle" />}
            {selected.status === 'published' && <button className="cd-primary cd-bottom-action" onClick={() => setSheet('solution')}><Plus size={21} />Çözüm ekle</button>}
          </>}
          {screen === 'cozumler' && (!selected || (!selected.own && (selected.status !== 'published' || blocked.includes(selected.authorKey)))) && <Empty title="Soru gösterilemiyor" action="Geri dön" onAction={backFromQuestion} />}
          {screen === 'analiz' && <AnalysisView data={studyData} topicOptions={topicOptions} initialTab={{ kiyasla: 'comparison', konular: 'topics' }[params.get('analiz')] || 'study'} />}
          {screen === 'calismalar' && <WorkView notebookItems={notebookItems} onOpen={open} logs={studyData.dailyLogs} timer={stopwatch} openManual={() => setSheet('study-manual')} openTimed={() => setSheet('study-timed')} onDiscard={() => setSheet('study-discard')} />}
          {screen === 'profil' && <ProfileView tab={profileTab} setTab={setProfileTab} posts={posts} saved={saved} blocked={blocked} reports={reports} notebookItems={notebookItems} pointBalance={pointBalance} earnedPoints={pointStats.me?.total || 0} onOpen={open} onApprove={approve} social={social} studyAchievements={studyAchievements} onSaveProfile={saveSocialProfile} onDirectory={openDirectory} onMessages={() => go('mesajlar')} />}
          {screen === 'arkadaslar' && <SocialDirectory key={params.get('bolum') || 'discover'} social={social} initialTab={params.get('bolum') || 'discover'} onProfile={openProfile} onAction={socialAction} onMessage={openMessage} onBack={() => go('profil')} />}
          {screen === 'uye' && <VisitMemberProfile person={visited} social={social} posts={posts} earnedPoints={pointStats[visited?.id]?.total || 0} onBack={() => COMMUNITY_CONNECTIONS ? openDirectory() : go('akis')} onAction={socialAction} onMessage={openMessage} onOpen={open} />}
          {screen === 'mesajlar' && (params.get('sohbet') ? <SocialThread key={conversation?.id} person={conversation} social={social} onBack={() => go('mesajlar')} onProfile={openProfile} onRead={markRead} onSend={sendMessage} onReport={reportMessage} /> : <SocialInbox social={social} onMessage={openMessage} onDirectory={() => openDirectory()} />)}
        </main>
      </div>
      <aside className="cd-context" aria-label="Puanlar ve çalışma kısayolları">
        <div className="cd-context-profile">
          <MemberAvatar person={{ id: 'me', username: social.username }} />
          <span><strong>Deniz</strong><small>@{social.username}</small></span>
          <button className="cd-text-button" onClick={() => go('profil')}>Profil</button>
        </div>
        {screen === 'akis' && <ContributionOverview posts={posts} social={social} pointBalance={pointBalance}
          pointStats={pointStats} period={rankingPeriod} onPeriod={setRankingPeriod}
          onSeeAll={() => setSheet('contributions')} onProfile={openProfile} onOwnProfile={() => go('profil')} />}
        <div className="cd-context-divider" />
        {COMMUNITY_CONNECTIONS && <button className="cd-context-row" onClick={() => openDirectory()}><span className="cd-context-icon"><UsersRound size={20} /></span><strong>Arkadaşlar</strong><ChevronRight size={15} /></button>}
        <button className="cd-context-row" onClick={() => go('calismalar')}><span className="cd-context-icon"><NotebookPen size={20} /></span><strong>Defterim</strong><ChevronRight size={15} /></button>
      </aside>
    </div>
    <MobileGlassDock className="cd-mobile-nav" aria-label="Mobil ana gezinme">{renderNav()}</MobileGlassDock>
    {toast && <div className="cd-toast" role="status"><CheckCircle2 size={19} />{toast}</div>}
    {sheet === 'study-manual' && <Sheet title="Günlük çalışma kaydet" onClose={closeSheet}><StudyRecordForm topicOptions={topicOptions} onSave={saveStudy} onCancel={closeSheet} /></Sheet>}
    {sheet === 'study-timed' && stopwatch.session?.status === 'finished' && <Sheet title="Çalışma kaydını tamamla" onClose={closeSheet}><StudyRecordForm key={stopwatch.session.id} timerSession={stopwatch.session} topicOptions={topicOptions} onSave={saveStudy} onCancel={closeSheet} /></Sheet>}
    {sheet === 'study-discard' && <Sheet title="Kronometre sıfırlansın mı?" onClose={closeSheet}><p className="cd-study-confirm">Henüz kaydedilmeyen süre silinecek.</p><div className="study-record-actions"><button type="button" className="cd-secondary" onClick={closeSheet}>Vazgeç</button><button type="button" className="cd-primary" onClick={() => { stopwatch.reset(stopwatch.session?.id); closeSheet() }}>Sıfırla</button></div></Sheet>}
    {sheet === 'filters' && <FeedFilterPanel anchor={filterAnchor.current} initial={{ subject, topic, grade: gradeFilter, filter }} posts={posts} blocked={blocked} search={search} friendIds={friendIds} onApply={applyFilterPanel} onClose={closeSheet} />}
    {sheet === 'contributions' && <Sheet title="Topluluk katkıları" onClose={closeSheet}><ContributionOverview posts={posts} social={social} pointBalance={pointBalance} pointStats={pointStats} period={rankingPeriod} onPeriod={setRankingPeriod} onProfile={openProfile} onOwnProfile={() => go('profil')} full /></Sheet>}
    {sheet === 'search' && <Sheet title="Ara" onClose={closeSheet}><form className="cd-form" onSubmit={event => { event.preventDefault(); go('akis') }}><label>Ders, konu veya soru<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Örneğin fonksiyonlar" autoFocus /></label><button className="cd-primary" type="submit"><Search size={19} />Soru ara</button></form>{COMMUNITY_CONNECTIONS && <button className="cd-social-directory-link cd-secondary" onClick={() => openDirectory()}><UsersRound size={19} />Kullanıcı adı ile öğrenci bul <ChevronRight size={18} /></button>}</Sheet>}
    {sheet === 'notifications' && <Sheet title="Bildirimler" onClose={closeSheet}>{incomingRequests > 0 && <div className="cd-notification"><span className="cd-context-icon"><UsersRound size={20} /></span><div><strong>{incomingRequests} arkadaşlık isteği</strong><p>İsteklerini incele.</p></div><button className="cd-text-button" onClick={() => openDirectory('requests')}>Gör</button></div>}<div className="cd-notification"><span className="cd-context-icon"><MessageCircle size={20} /></span><div><strong>Soruna bir çözüm önerildi</strong><p>Matematik · Denklemler</p></div><button className="cd-text-button" onClick={() => { closeSheet(); open('benim') }}>Gör</button></div></Sheet>}
    {sheet === 'menu' && menuTarget && <Sheet title={menuSolutionTarget ? 'Çözüm seçenekleri' : 'Soru seçenekleri'} onClose={closeSheet}>{!menuSolutionTarget && <button className="cd-menu-row" onClick={() => { save(menuTarget.id); closeSheet() }}><Bookmark size={21} />{menuTarget.saved ? 'Kaydı kaldır' : 'Soruyu kaydet'}</button>}{!menuActor.own && <button className="cd-menu-row" onClick={() => { setReportReason(''); setSheet('report') }}><Flag size={21} />İçeriği bildir</button>}{menuActor.own && !menuSolutionTarget && <button className="cd-menu-row" onClick={() => withdrawQuestion(menuTarget)}><X size={21} />Paylaşımı geri çek</button>}</Sheet>}
    {sheet === 'report' && menuTarget && <Sheet title="İçeriği bildir" onClose={closeSheet}><form className="cd-form" onSubmit={event => { event.preventDefault(); if (!reportReason) return; setReports(current => [...current, { id: menuTarget.id, solutionId: menuSolutionTarget?.id, reason: reportReason }]); closeSheet(); setToast('Bildirimin inceleme kuyruğuna alındı.') }}><label>Bildirim nedeni<select value={reportReason} required onChange={event => setReportReason(event.target.value)}><option value="">Neden seç</option>{['Kişisel bilgi','Uygunsuz içerik','Zorbalık','Spam','Telif','Yanlış akademik içerik'].map(value => <option key={value}>{value}</option>)}</select></label><button type="submit" className="cd-primary">Bildirimi gönder</button></form></Sheet>}
    {sheet === 'message-report' && messageReportId && <Sheet title="Mesajı bildir" onClose={closeSheet}><form className="cd-form" onSubmit={event => { event.preventDefault(); if (!reportReason) return; setSocial(current => reportPreviewMessage(current, messageReportId, reportReason)); closeSheet(); setToast('Mesaj bildirimin kaydedildi.') }}><label>Bildirim nedeni<select value={reportReason} required onChange={event => setReportReason(event.target.value)}><option value="">Neden seç</option>{[['abuse','Zorbalık veya uygunsuz içerik'],['privacy','Kişisel bilgi'],['spam','Spam'],['safety','Güvenlik']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="submit" className="cd-primary">Bildirimi gönder</button></form></Sheet>}
    {sheet === 'solution' && selected && <Sheet title="Çözüm ekle" wide onClose={closeSheet}><Composer solution reward={!selected.own && !selected.rewardedSolutionId ? selected.reward : 0} onPublish={addSolution} onClose={closeSheet} /></Sheet>}
    {sheet === 'image' && zoomPost && <Sheet title="Soru görseli" wide onClose={closeSheet}><img className="cd-zoom-image" src={zoomPost.image} alt={zoomPost.question || 'Soru görseli'} /></Sheet>}
  </div>
}
