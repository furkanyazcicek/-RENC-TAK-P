import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, Flag, Flame, LockKeyhole, MessageCircle, Search, Send, ShieldCheck, Target, Trophy, UserPlus, UsersRound, X, Zap } from 'lucide-react'
import { PREVIEW_MEMBERS, canMessage, canSeeAchievements, canSeeStudyAchievements, relationshipFor, usernameError } from '../../lib/communitySocialPreview'
import StudyBadgeCollection from '../../components/study/StudyBadgeCollection'
import FriendStudyComparison from './CommunityFriendComparison'

function MemberAvatar({ person, large = false }) {
  return <span className={`cd-avatar cd-member-avatar ${large ? 'large' : ''}`} data-subject={person.subject} aria-hidden="true">{person.username.slice(0, 2).toLocaleUpperCase('tr')}</span>
}

function SocialTitle({ title, subtitle, onBack, action }) {
  return <header className="cd-page-title cd-social-title">
    {onBack && <button className="cd-icon" type="button" aria-label="Geri dön" onClick={onBack}><ArrowLeft size={23} /></button>}
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}
  </header>
}

function RelationshipActions({ person, social, onAction, compact = false }) {
  const relation = relationshipFor(social, person.id)
  if (relation === 'incoming') return <div className="cd-friend-request-actions"><button type="button" className="cd-primary" onClick={() => onAction(person.id, 'accept')}><Check size={17} />Kabul et</button><button type="button" className="cd-secondary" onClick={() => onAction(person.id, 'decline')} aria-label={`${person.username} isteğini reddet`}><X size={17} />{!compact && 'Reddet'}</button></div>
  if (relation === 'friend') return <span className="cd-friend-state"><Check size={16} />Arkadaş</span>
  if (relation === 'outgoing') return <button type="button" className="cd-secondary cd-friend-action" onClick={() => onAction(person.id, 'cancel')}>İstek gönderildi <X size={15} /></button>
  return <button type="button" className="cd-primary cd-friend-action" onClick={() => onAction(person.id, 'request')}><UserPlus size={17} />{compact ? 'Ekle' : 'Arkadaş ekle'}</button>
}

export function SocialProfileSettings({ social, onSave, onClose }) {
  const [username, setUsername] = useState(social.username)
  const [visibility, setVisibility] = useState(social.visibility)
  const [studyVisibility, setStudyVisibility] = useState(social.studyVisibility || 'private')
  const [compareWithFriends, setCompareWithFriends] = useState(social.compareWithFriends === true)
  const [submitted, setSubmitted] = useState(false)
  const error = usernameError(username)
  return <form className="cd-form" onSubmit={event => { event.preventDefault(); setSubmitted(true); if (!error) onSave(username.trim().toLowerCase(), visibility, studyVisibility, compareWithFriends) }}>
    <label>Kullanıcı adı<div className="cd-username-input"><span>@</span><input aria-label="Kullanıcı adı" autoComplete="off" autoCapitalize="none" value={username} maxLength={24} onChange={event => setUsername(event.target.value.toLowerCase())} /></div></label>
    <p className="cd-profile-help">Toplulukta arkadaşların seni bu adla bulabilir.</p>
    {submitted && error && <p className="cd-form-error" role="alert">{error}</p>}
    <label>Topluluk başarımlarımı kimler görebilir?<select value={visibility} onChange={event => setVisibility(event.target.value)}><option value="community">Topluluktaki öğrenciler</option><option value="friends">Arkadaşlarım</option><option value="private">Yalnızca ben</option></select></label>
    <label>Çalışma başarımlarımı kimler görebilir?<select value={studyVisibility} onChange={event => setStudyVisibility(event.target.value)}><option value="community">Topluluktaki öğrenciler</option><option value="friends">Arkadaşlarım</option><option value="private">Yalnızca ben</option></select></label>
    <label className="cd-friend-privacy-control"><input type="checkbox" checked={compareWithFriends} onChange={event => setCompareWithFriends(event.target.checked)} /><span><strong>Arkadaşlarla çalışma karşılaştırması</strong><small>Son 7 ve 30 günün çalışma süresi ve soru toplamlarını arkadaşlarımla paylaş.</small></span></label>
    <div className="cd-social-privacy"><ShieldCheck size={19} /><span>Çalışma serin, toplam soru sayın ve çalışma rozetlerin seçtiğin kitleyle paylaşılır.</span></div>
    <button className="cd-primary" type="submit">Değişiklikleri kaydet</button><button className="cd-secondary" type="button" onClick={onClose}>Vazgeç</button>
  </form>
}

export function SocialDirectory({ social, initialTab = 'discover', onProfile, onAction, onMessage, onBack }) {
  const [tab, setTab] = useState(initialTab)
  const [query, setQuery] = useState('')
  const people = PREVIEW_MEMBERS.filter(person => !social.blocked.includes(person.id))
  const friends = people.filter(person => relationshipFor(social, person.id) === 'friend')
  const requests = people.filter(person => ['incoming','outgoing'].includes(relationshipFor(social, person.id)))
  const source = tab === 'friends' ? friends : tab === 'requests' ? requests : people
  const term = query.trim().replace(/^@/, '').toLowerCase()
  const shown = source.filter(person => person.username.includes(term))
  return <>
    <SocialTitle title="Arkadaşlar" subtitle="Birlikte öğrenebileceğin öğrencileri bul" onBack={onBack} />
    <label className="cd-social-search"><Search size={20} /><input aria-label="Kullanıcı adı ara" placeholder="@kullanıcıadı ara" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <div className="cd-segment cd-social-tabs" role="group" aria-label="Arkadaşlık bölümleri">{[['discover','Öğrenci bul'],['friends',`Arkadaşlar (${friends.length})`],['requests',`İstekler (${requests.length})`]].map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
    <section className="cd-section cd-social-list"><h2>{tab === 'friends' ? 'Arkadaşlarım' : tab === 'requests' ? 'Arkadaşlık istekleri' : 'Öğrenme topluluğu'}</h2>
      {shown.length ? shown.map(person => <div className="cd-member-row" key={person.id}>
        <button type="button" className="cd-member-link" aria-label={`@${person.username} profilini aç`} onClick={() => onProfile(person.id)}><MemberAvatar person={person} /><span><strong>@{person.username}</strong><small>{relationshipFor(social, person.id) === 'incoming' ? 'Sana istek gönderdi' : person.subject}</small></span></button>
        {tab === 'friends' ? <button type="button" className="cd-member-message cd-icon" aria-label={`@${person.username} mesaj gönder`} onClick={() => onMessage(person.id)}><MessageCircle size={22} /></button> : <RelationshipActions person={person} social={social} onAction={onAction} compact />}
      </div>) : <p>{term ? 'Bu kullanıcı adıyla öğrenci bulunamadı.' : tab === 'requests' ? 'Bekleyen arkadaşlık isteğin yok.' : tab === 'friends' ? 'Arkadaş eklediğinde burada görünecek.' : 'Gösterilecek öğrenci yok.'}</p>}
    </section>
  </>
}

function AchievementBadges({ stats }) {
  const badges = [
    { title: 'İlk çözüm', copy: 'İlk katkısını yaptı', earned: stats.solutions > 0, Icon: Check },
    { title: 'Yardımsever', copy: '10 çözüm', earned: stats.solutions >= 10, Icon: UsersRound },
    { title: 'Topluluk yıldızı', copy: '100 XP', earned: stats.xp >= 100, Icon: Zap },
    { title: 'En iyi çözüm', copy: 'Seçilen çözüm', earned: stats.best > 0, Icon: Trophy },
  ]
  return <div className="cd-social-badges">{badges.map(({ title, copy, earned, Icon }) => <div key={title} data-earned={earned}><span><Icon size={25} strokeWidth={1.8} /></span><strong>{title}</strong><small>{earned ? copy : 'Henüz kazanılmadı'}</small></div>)}</div>
}

const studyNumber = value => Number(value).toLocaleString('tr-TR')

export function StudyProfileAchievements({ stats, own = false, hidden = false, visibility, compareAvailable = false }) {
  if (hidden) return <section className="cd-section cd-member-locked"><LockKeyhole size={25} /><div><h2>Çalışma başarımları gizli</h2><p>{visibility === 'friends' ? 'Bu öğrenci çalışma başarımlarını arkadaşlarıyla paylaşıyor.' : 'Bu öğrenci çalışma başarımlarını kendine özel tutuyor.'}</p></div></section>
  if (!stats) return null
  return <section className="cd-section cd-study-achievements" aria-label="Çalışma başarımları">
    <div className="cd-study-achievement-header"><h2>Çalışma başarımları</h2><div>{compareAvailable && <a className="cd-text-button cd-study-compare-link" href="#cd-friend-study-comparison">Kıyasla <ChevronRight size={15} /></a>}</div></div>
    <div className="cd-study-achievement-metrics">
      <div className="cd-achievement-streak"><Flame size={24} strokeWidth={1.75} aria-hidden="true" /><strong>{studyNumber(stats.currentStreak)} <small>gün</small></strong><span>Çalışma serisi</span></div>
      <div className="cd-achievement-questions"><Target size={24} strokeWidth={1.75} aria-hidden="true" /><strong>{studyNumber(stats.totalQuestions)}</strong><span>Toplam çözülen soru</span></div>
      <div className="cd-achievement-longest"><Trophy size={23} strokeWidth={1.75} aria-hidden="true" /><strong>{studyNumber(stats.longestStreak)} <small>gün</small></strong><span>En uzun seri</span></div>
    </div>
    <StudyBadgeCollection stats={stats} own={own} />
  </section>
}

export function VisitMemberProfile({ person, social, periods, today, onBack, onAction, onMessage, posts, onOpen }) {
  if (!person || social.blocked.includes(person.id)) return <><SocialTitle title="Profil" onBack={onBack} /><section className="cd-section"><p>Bu profil şu anda görüntülenemiyor.</p><button className="cd-secondary" onClick={onBack}>Arkadaşlara dön</button></section></>
  const relation = relationshipFor(social, person.id)
  const visibleAchievements = canSeeAchievements(social, person)
  const visibleStudy = canSeeStudyAchievements(social, person)
  const namedPosts = posts.filter(post => !post.anonymous && post.authorKey === person.id && post.status === 'published')
  return <>
    <SocialTitle title="Öğrenci profili" onBack={onBack} />
    <section className="cd-section cd-member-hero"><div className="cd-member-header"><MemberAvatar person={person} large /><div><h2>@{person.username}</h2><p>{person.subject} · Öğrenme topluluğu</p>{visibleAchievements && <span className="cd-profile-xp"><Zap size={17} fill="currentColor" />{person.stats.xp} XP</span>}</div></div>
      <div className="cd-member-actions"><RelationshipActions person={person} social={social} onAction={onAction} /><button type="button" className="cd-secondary" disabled={!canMessage(social, person.id)} onClick={() => onMessage(person.id)}><MessageCircle size={19} />Mesaj</button></div>
      {!canMessage(social, person.id) && <p className="cd-profile-help">Mesajlaşma, arkadaşlık isteği kabul edildiğinde açılır.</p>}
    </section>
    <StudyProfileAchievements stats={person.studyStats} hidden={!visibleStudy} visibility={person.studyVisibility} compareAvailable={relation === 'friend'} />
    {relation === 'friend' && <FriendStudyComparison key={person.id} person={person} social={social} periods={periods} today={today} />}
    {visibleAchievements ? <section className="cd-section cd-member-achievements"><h2>Topluluk başarımları</h2><div className="cd-member-metrics">{[['Soru',person.stats.questions],['Çözüm',person.stats.solutions],['Faydalı oy',person.stats.helpful],['En iyi',person.stats.best]].map(([name, value]) => <div key={name}><strong>{value}</strong><span>{name}</span></div>)}</div><AchievementBadges stats={person.stats} /></section> : <section className="cd-section cd-member-locked"><LockKeyhole size={25} /><div><h2>Topluluk başarımları gizli</h2><p>{person.visibility === 'friends' ? 'Bu öğrenci başarımlarını arkadaşlarıyla paylaşıyor.' : 'Bu öğrenci başarımlarını kendine özel tutuyor.'}</p></div></section>}
    <section className="cd-section"><h2>Paylaşılan sorular</h2>{namedPosts.length ? namedPosts.map(post => <button type="button" className="cd-list-line" key={post.id} onClick={() => onOpen(post.id)}><span><strong>{post.subject} · {post.topic}</strong><small>{post.question}</small></span><ChevronRight size={17} /></button>) : <p>Henüz kullanıcı adıyla paylaşılmış soru yok.</p>}</section>
    <section className="cd-section cd-member-safety"><h2>Profil seçenekleri</h2>{relation === 'friend' && <button type="button" className="cd-list-line" onClick={() => onAction(person.id, 'remove')}>Arkadaşlıktan çıkar <ChevronRight size={17} /></button>}<button type="button" className="cd-list-line cd-danger" onClick={() => onAction(person.id, 'block')}><span>Öğrenciyi engelle<small>Arkadaşlık ve mesajlaşma kapanır.</small></span><ShieldCheck size={18} /></button></section>
  </>
}

const timeLabel = at => new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(at))
const dateLabel = at => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' }).format(new Date(at))

export function SocialInbox({ social, onMessage, onDirectory }) {
  const [query, setQuery] = useState('')
  const peers = PREVIEW_MEMBERS.filter(person => canMessage(social, person.id)).map(person => {
    const messages = social.messages.filter(message => message.peer === person.id)
    return { ...person, last: messages.at(-1), unread: messages.filter(message => message.sender !== 'me' && !message.read).length }
  }).sort((a, b) => (b.last?.at || 0) - (a.last?.at || 0)).filter(person => person.username.includes(query.trim().replace(/^@/, '').toLowerCase()))
  return <><SocialTitle title="Mesajlar" subtitle="Arkadaşlarınla özel sohbetler" action={<button className="cd-icon" type="button" aria-label="Arkadaş bul" onClick={onDirectory}><UserPlus size={23} /></button>} />
    <label className="cd-social-search"><Search size={20} /><input aria-label="Sohbet ara" value={query} onChange={event => setQuery(event.target.value)} placeholder="Arkadaş veya sohbet ara" /></label>
    <section className="cd-section cd-inbox-list"><h2>Sohbetler</h2>{peers.length ? peers.map(person => <button type="button" className="cd-inbox-row" key={person.id} onClick={() => onMessage(person.id)}><MemberAvatar person={person} /><span className="cd-inbox-copy"><strong>@{person.username}</strong><small>{person.last ? `${person.last.sender === 'me' ? 'Sen: ' : ''}${person.last.text}` : 'Sohbet başlat'}</small></span><span className="cd-inbox-meta">{person.last && <small>{Date.now() - person.last.at < 86400000 ? timeLabel(person.last.at) : dateLabel(person.last.at)}</small>}{person.unread > 0 && <b aria-label={`${person.unread} okunmamış mesaj`}>{person.unread}</b>}</span></button>) : <p>{query ? 'Aramana uygun sohbet bulunamadı.' : 'Arkadaşlarınla mesajlaşmak için önce arkadaşlık isteği gönder.'}</p>}</section>
    <div className="cd-social-privacy"><LockKeyhole size={19} /><span>Sohbetler yalnızca iki arkadaş arasında görünür.</span></div>
  </>
}

export function SocialThread({ person, social, onBack, onProfile, onRead, onSend, onReport }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const thread = useRef(null)
  const messages = social.messages.filter(message => message.peer === person?.id)
  const allowed = person && canMessage(social, person.id)
  useEffect(() => { if (allowed) onRead(person.id) }, [allowed, person?.id, messages.length, onRead])
  useEffect(() => { if (thread.current) thread.current.scrollTop = thread.current.scrollHeight }, [messages.length])
  if (!allowed) return <><SocialTitle title="Sohbet" onBack={onBack} /><section className="cd-section"><p>Bu sohbet şu anda kullanılamıyor.</p><button className="cd-secondary" onClick={onBack}>Mesajlara dön</button></section></>
  return <section className="cd-chat-shell">
    <header className="cd-chat-header"><button className="cd-icon" type="button" onClick={onBack} aria-label="Mesajlara dön"><ArrowLeft size={22} /></button><button type="button" className="cd-member-link" onClick={() => onProfile(person.id)}><MemberAvatar person={person} /><span><strong>@{person.username}</strong><small>Arkadaş · Profilini gör</small></span></button><LockKeyhole size={19} className="cd-chat-lock" aria-label="Özel sohbet" /></header>
    <div ref={thread} className="cd-chat-messages" role="log" aria-label="Mesaj geçmişi" aria-live="polite">
      {!messages.length && <div className="cd-chat-empty"><MessageCircle size={35} /><strong>İlk mesajını gönder</strong><p>Bir ders veya konu hakkında sohbet başlat.</p></div>}
      {messages.map((message, index) => <div key={message.id} className="cd-chat-item" data-own={message.sender === 'me'}>
        {(index === 0 || dateLabel(message.at) !== dateLabel(messages[index - 1].at)) && <span className="cd-chat-date">{dateLabel(message.at)}</span>}
        <div className="cd-chat-message"><div className="cd-chat-bubble"><p>{message.text}</p><small>{timeLabel(message.at)}</small></div>{message.sender !== 'me' && <button type="button" className="cd-chat-report cd-icon" aria-label="Mesajı bildir" disabled={social.reports.some(report => report.id === message.id)} onClick={() => onReport(message.id)}><Flag size={16} /></button>}</div>
      </div>)}
    </div>
    <form className="cd-chat-composer" onSubmit={event => { event.preventDefault(); if (!draft.trim()) return; const sent = onSend(person.id, draft); if (sent) { setDraft(''); setError('') } else setError('Mesaj gönderilemedi.') }}><textarea aria-label="Mesaj yaz" placeholder="Mesaj yaz…" rows={1} maxLength={1000} value={draft} onChange={event => setDraft(event.target.value)} /><button type="submit" className="cd-primary" aria-label="Mesaj gönder" disabled={!draft.trim()}><Send size={20} /></button>{error && <p role="alert">{error}</p>}</form>
  </section>
}
