import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Bookmark, Camera, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Coins, Ellipsis, Flag, GraduationCap, Heart, ImagePlus, LockKeyhole,
  Maximize2, MessageCircle, Paperclip, Plus, RefreshCw, Search, ShieldCheck, SlidersHorizontal, ThumbsUp, Trophy, UserRound, UsersRound, X, Zap,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { AppShell, Button, Modal } from '../../components/ui'
import { supabase } from '../../lib/supabaseClient'
import { hydrateAcademicQuestionMedia } from '../../lib/learning/academicActivity/media'
import { communityRpc, communityWrite, socialRead, socialWrite, communityMediaReady, communityPhotoUrl, prepareCommunityPhoto, uploadCommunityPhoto } from '../../lib/communityClient'
import { PeriodBars } from './CommunityFriendComparison'
import StudyBadgeCollection from '../../components/study/StudyBadgeCollection'
import { buildStudyAchievements } from '../../lib/studyAchievements'
import { readStudentStudyRecords } from '../../lib/studentStudyRecords'
import ImageLightbox from '../../components/ImageLightbox'
import { POINT_LEVELS, POINT_RANK_PERIODS, QUESTION_REWARDS, pointLevel } from '../../lib/communityPoints'
import { CommunityProfileHero, CommunityBadgeShelf, ProfileSolutionHistory } from './CommunityProfileShowcase'
import '../../styles/community-live.css'
import '../../styles/community-discover.css'

const PAGE_SIZE = 15
const RULES = 'community-rules@1'
const DATE = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
const STATES = { pending: 'İncelemede', published: 'Yayınlandı', hidden: 'İncelemeye kaldırıldı', rejected: 'Reddedildi', withdrawn: 'Geri çekildi' }
const REASONS = { privacy: 'Kişisel bilgi', abuse: 'Taciz veya zorbalık', spam: 'Spam', copyright: 'Telif hakkı', academic: 'Akademik hata', safety: 'Güvenlik / uygunsuz içerik' }
const num = value => Number(value ?? 0).toLocaleString('tr-TR')
const gradeName = grade => Number(grade) === 13 ? 'Mezun' : grade + '. sınıf'
const formatted = value => value ? DATE.format(new Date(value)) : ''
const relativeDate = value => {
  if (!value) return ''
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000))
  if (minutes < 1) return 'Şimdi'
  if (minutes < 60) return minutes + ' dk önce'
  if (minutes < 1440) return Math.floor(minutes / 60) + ' sa önce'
  if (minutes < 10080) return Math.floor(minutes / 1440) + ' gün önce'
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' }).format(new Date(value))
}

function useResource(name, args = {}, enabled = true) {
  const key = JSON.stringify(args)
  const [version, setVersion] = useState(0)
  const previousQuery = useRef(null)
  const [state, setState] = useState({ data: null, error: '', loading: enabled })
  useEffect(() => {
    if (!enabled) return
    let current = true
    const sameQuery = previousQuery.current === name + key
    previousQuery.current = name + key
    setState(previous => ({ data: sameQuery ? previous.data : null, error: '', loading: true }))
    communityRpc(name, JSON.parse(key)).then(data => {
      if (current) setState({ data, error: '', loading: false })
    }).catch(error => {
      if (current) setState({ data: null, error: error.message, loading: false })
    })
    return () => { current = false }
  }, [name, key, enabled, version])
  return { ...state, refresh: () => setVersion(v => v + 1) }
}

function useAction() {
  const locked = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (action, after) => {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      const result = await action()
      after?.(result)
      return result
    } catch (failure) {
      setError(failure.message || 'İşlem tamamlanamadı.')
    } finally {
      locked.current = false
      setBusy(false)
    }
  }
  return { busy, error, run, clear: () => setError('') }
}

function ErrorMessage({ message }) {
  return message ? <p className="community-live-error" role="alert">{message}</p> : null
}

function State({ resource, empty, children }) {
  if (resource.loading && resource.data == null) return <p className="community-live-note" role="status">Yükleniyor…</p>
  if (resource.error) return <section className="cd-section">
    <ErrorMessage message={resource.error} /><Button variant="secondary" onClick={resource.refresh}>Yeniden dene</Button>
  </section>
  if (resource.data == null || (Array.isArray(resource.data) && !resource.data.length)) {
    return <section className="cd-empty"><CircleHelp size={30} aria-hidden="true" /><p>{empty}</p></section>
  }
  return children(resource.data)
}

function Segments({ items, selected, onSelect, label, className = '' }) {
  return <div className={'cd-segment community-live-segment '+className} role="group" aria-label={label}>
    {items.map(([id, text]) => <button key={id} type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>{text}</button>)}
  </div>
}

function MediaAvailability({ enabled }) {
  const [ready,setReady]=useState(null)
  useEffect(()=>{
    if(!enabled)return
    let current=true
    communityMediaReady().then(value=>{if(current)setReady(value)}).catch(()=>{if(current)setReady(false)})
    return()=>{current=false}
  },[enabled])
  return enabled&&ready!==null?<p className="community-live-note" role="status"><ImagePlus size={17}/>{ready?'Fotoğraf paylaşım hizmeti hazır.':'Fotoğraf paylaşım hizmeti geçici olarak kullanılamıyor.'}</p>:null
}

function Participation({ status, refresh }) {
  const { profile } = useAuth()
  const [alias, setAlias] = useState('')
  const [grade, setGrade] = useState(profile?.grade >= 5 && profile?.grade <= 13 ? String(profile.grade) : '')
  const [accepted, setAccepted] = useState(false)
  const action = useAction()
  const automatic = status.automaticAdmission && !status.moderationRequired
  const join = (username, level) => action.run(() => communityRpc('community_join', { p_alias: username.trim().toLowerCase(), p_grade: Number(level), p_rules: RULES }), refresh)
  return <>
    <section className="cd-section community-join">
      <span className="community-join-icon"><UsersRound size={32} strokeWidth={1.5} /></span>
      {status.status === 'pending' && automatic ? <>
        <h2>Topluluğa katılmaya hazırsın</h2>
        <p>@{status.username} kullanıcı adın ve katılım kuralları kaydedildi.{status.joinEnabled && status.emailConfirmed ? ' Katılımını hemen tamamlayabilirsin.' : ''}</p>
        {!status.joinEnabled ? <p>Katılım şu anda geçici olarak kapalı.</p> : !status.emailConfirmed ? <p className="community-live-error">Önce hesabının e-posta doğrulamasını tamamla.</p> : <Button loading={action.busy} onClick={() => join(status.username, status.grade)} fullWidth>Topluluğa katıl</Button>}
        <ErrorMessage message={action.error} />
      </> : status.status === 'pending' ? <>
        <h2>Katılım talebin incelemede</h2>
        <p>@{status.username} kullanıcı adın kaydedildi. Yetkili incelemesinden sonra topluluğu kullanabileceksin.</p>
        <Button variant="secondary" onClick={refresh} icon={RefreshCw}>Durumu yenile</Button>
      </> : status.status === 'suspended' && !status.leftAt ? <>
        <h2>Topluluk erişimin duraklatıldı</h2><p>Katılımının yeniden değerlendirilmesi için DRKOÇ yönetimine başvurabilirsin.</p>
      </> : !status.joinEnabled ? <>
        <h2>Katılım henüz açık değil</h2><p>Topluluk erişimi açıldığında buradan katılabilirsin.</p>
      </> : <>
        <h2>Öğrenme topluluğuna katıl</h2>
        <p>{automatic ? 'Kullanıcı adını seç, topluluk kurallarını kabul et ve hemen katıl.' : 'Mevcut hesabınla katıl. Toplulukta kendine bir takma ad seçebilirsin.'}</p>
        {!status.emailConfirmed ? <p className="community-live-error">Önce hesabının e-posta doğrulamasını tamamla.</p> : <form className="cd-form community-inline-form"
          onSubmit={event => { event.preventDefault(); join(alias, grade) }}>
          <label>Kullanıcı adı<input value={alias} onChange={e => setAlias(e.target.value.toLowerCase())} minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" autoComplete="off" required placeholder="ornek_takma_ad" /></label>
          <label>Sınıf<select value={grade} onChange={e => setGrade(e.target.value)} required><option value="">Sınıfını seç</option>{Array.from({length:9}, (_,i)=>i+5).map(g => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label>
          <div className="community-rules">
            <h3>Katılım kuralları ve gizlilik</h3>
            <ul>
              <li>Gerçek adını, okulunu, telefonunu, e-postanı, konumunu ve sosyal medya adresini paylaşma.</li>
              <li>Sorular ve çözümler yayın öncesinde yetkili tarafından incelenir. Anonim paylaşım seçilebilir.</li>
              <li>Katkı puanları, sıralamalar, çalışma başarımları ve arkadaş kıyaslamaları kendi izinlerine bağlıdır. Öğretmen ve veliye ait kişisel kayıtlar özel kalır.</li>
              <li>Arkadaşlık karşılıklı kabul gerektirir. Bildirilen mesajlar yetkili tarafından incelenebilir. İstediğin zaman engelleyebilir ve katılımını duraklatabilirsin.</li>
              <li>18 yaşından küçüksen velinin bilgisi ve izniyle katıl. Kurallara aykırı içerik gizlenebilir.</li>
              {!automatic && <li>Katılımın yetkili tarafından incelenir.</li>}
            </ul>
            <Link to="/gizlilik" className="cd-text-button">Gizlilik politikası</Link>
          </div>
          <label className="community-check"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} required /><span>Kuralları okudum, topluluğa katılmayı istiyorum.</span></label>
          <ErrorMessage message={action.error} />
          <Button type="submit" loading={action.busy} disabled={!accepted} fullWidth>{automatic ? 'Topluluğa katıl' : 'Katılım talebi gönder'}</Button>
        </form>}
      </>}
    </section>
    <MediaAvailability enabled={status.mediaEnabled&&status.emailConfirmed}/>
    <Button as={Link} to="/gunluk-takip" variant="secondary">Çalışmalarım</Button>
    <Button as={Link} to="/profil" variant="secondary">Hesap ayarlarım</Button>
  </>
}

function CommunityPhoto({ questionId, solutionId, label = 'Soru görseli', compact = false }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [url, setUrl] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [zoom, setZoom] = useState(false)
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); observer.disconnect() } }, { rootMargin: '160px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!visible) return
    let current = true
    communityPhotoUrl(questionId, solutionId).then(value => { if (current) { setUrl(value); setError('') } })
      .catch(failure => { if (current) setError(failure.message) })
    return () => { current = false }
  }, [questionId, solutionId, visible, retry])
  return <div ref={ref} className={'community-photo'+(compact?' community-photo-compact':' cd-hybrid-photo')}>
    {url && !error ? <button className={compact?"cd-hybrid-attachment":"cd-media"} type="button" onClick={async () => {
      try { setUrl(await communityPhotoUrl(questionId, solutionId)); setZoom(true) } catch (e) { setError(e.message) }
    }} aria-label={label + ' büyüt'}><img src={url} alt={label} loading="lazy" onError={() => setError('Görsel yüklenemedi.')} />{compact&&<span><Paperclip size={14}/>Soru görseli<Search size={14}/></span>}</button>
      : error ? <div className="community-live-note"><ErrorMessage message={error} /><button className="cd-secondary" onClick={() => { setError(''); setRetry(v => v+1) }}>Tekrar dene</button></div>
        : <div className="community-photo-placeholder" role="status">Görsel hazırlanıyor…</div>}
    {zoom && url && <ImageLightbox items={[{src:url,label}]} index={0} onClose={() => setZoom(false)} />}
  </div>
}

function PhotoPicker({ photo, onPhoto, disabled, onProcessing }) {
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
  const camera=useRef(null), gallery=useRef(null)
  async function choose(event) {
    const file=event.target.files?.[0]
    event.target.value=''
    if(!file)return
    setProcessing(true);onProcessing(true);setError('')
    try{onPhoto(await prepareCommunityPhoto(file))}catch(e){setError(e.message)}finally{setProcessing(false);onProcessing(false)}
  }
  return <div className="cd-composer-upload" aria-busy={processing}>
    <input ref={camera} type="file" accept="image/*" capture="environment" hidden disabled={disabled||processing} onChange={choose}/>
    <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={disabled||processing} onChange={choose}/>
    {photo&&<div className="cd-upload-preview"><img src={'data:image/jpeg;base64,'+photo} alt="Yüklenecek soru fotoğrafı"/><button type="button" className="cd-icon" disabled={disabled||processing} aria-label="Görseli kaldır" onClick={()=>onPhoto(null)}><X size={20}/></button></div>}
    <div className="cd-upload-toolbar"><div className="cd-upload-summary"><span className="cd-upload-icon">{photo?<CheckCircle2 size={22}/>:<ImagePlus size={24}/>}</span><div><strong>{processing?'Görsel hazırlanıyor…':photo?'Fotoğraf hazır':'Soru fotoğrafı ekle'}</strong><small>JPG, PNG, WebP · En fazla 10 MB</small></div></div><div className="cd-photo-actions"><button type="button" disabled={disabled||processing} onClick={()=>camera.current.click()}><Camera size={19}/>Kamera</button><button type="button" disabled={disabled||processing} onClick={()=>gallery.current.click()}><ImagePlus size={19}/>{photo?'Değiştir':'Galeri'}</button></div></div>
    <ErrorMessage message={error} />
  </div>
}

function Composer({ catalog, status, questionId, solutionId, source, pointBalance, reward = 0, onDone, onClose }) {
  const attachOnly = Boolean(questionId && solutionId === 'question') || Boolean(solutionId && solutionId !== 'question')
  const solution = Boolean(questionId && !attachOnly)
  const [body, setBody] = useState(source?.content || '')
  const [caption, setCaption] = useState('')
  const [anonymous, setAnonymous] = useState(true)
  const [rewardPoints, setRewardPoints] = useState(pointBalance >= 10 ? 10 : 5)
  const [photo, setPhoto] = useState(null)
  const [processing,setProcessing]=useState(false)
  const originalPhoto = useAction()
  const [createdId, setCreatedId] = useState(attachOnly ? (solutionId === 'question' ? questionId : solutionId) : null)
  const request = useRef(crypto.randomUUID())
  const fingerprint = useRef(null)
  const action = useAction()
  const initialTopic = catalog.find(row => row.subject === source?.subject && row.topic === source?.topic)
  const [context, setContext] = useState(initialTopic?.context || (status.grade <= 8 ? 'LGS' : 'TYT'))
  const contexts = [...new Set(catalog.map(row => row.context))]
  const subjects = [...new Set(catalog.filter(row => row.context === context).map(row => row.subject))]
  const [subject, setSubject] = useState(initialTopic?.subject || source?.subject || '')
  const topics = catalog.filter(row => row.context === context && row.subject === subject)
  const [topicId, setTopicId] = useState(initialTopic?.id || '')
  const selectedPhoto=photo
  const readyToSubmit = !processing && !originalPhoto.busy && (attachOnly ? photo : (body.trim() || selectedPhoto) && (solution || (topicId && (createdId || pointBalance >= rewardPoints))))
  function submit(event) {
    event.preventDefault()
    action.run(async () => {
      let id = createdId
      const payload = solution
        ? { questionId, text: body.trim()||'Fotoğraflı çözüm', anonymous, hasMedia: Boolean(selectedPhoto) }
        : { question: body.trim()||'Fotoğraflı soru', caption: caption.trim(), topicId, anonymous, reward: rewardPoints, hasMedia: Boolean(selectedPhoto) }
      if (!id) {
        const next = JSON.stringify(payload)
        if (fingerprint.current && fingerprint.current !== next) request.current = crypto.randomUUID()
        fingerprint.current = next
        const result = await communityWrite(solution ? 'create_solution' : 'create_question', payload, request.current)
        id = result.id
        setCreatedId(id)
      }
      if (selectedPhoto) await uploadCommunityPhoto(solution || attachOnly ? questionId : id, solution ? id : attachOnly && solutionId !== 'question' ? id : null, selectedPhoto)
      return id
    }, onDone)
  }
  return <form className="cd-form cd-composer cd-hybrid-composer" onSubmit={submit}>
    {source && <p className="community-live-note">Kişisel arşivinden seçtiğin soru metni burada. Paylaşacağın içeriği kontrol et. Öğretmen yanıtı ve dosyaları ayrıca izin verilmeden aktarılmaz.</p>}
    {!attachOnly&&<label className="cd-hybrid-main-field">{solution?'Çözümün':'Sorunu yaz'}<textarea rows={4} value={body} maxLength={solution?3000:2000} disabled={!!createdId} onChange={e=>setBody(e.target.value)} placeholder={solution?'Çözüm adımlarını anlat…':'Soruyu buraya yaz veya fotoğraf ekle…'}/></label>}
    {status.mediaEnabled && <PhotoPicker photo={photo} onPhoto={setPhoto} onProcessing={setProcessing} disabled={action.busy || (createdId && !attachOnly)} />}
    {status.mediaEnabled && !createdId && !photo && (source?.image_url||source?.image_path) &&
      <Button variant="secondary" icon={ImagePlus} loading={originalPhoto.busy} onClick={()=>originalPhoto.run(async()=>{
        const [record]=await hydrateAcademicQuestionMedia([source])
        if(!record.image_url)throw new Error('Kişisel görsel açılamadı.')
        const response=await fetch(record.image_url,{cache:'no-store'})
        if(!response.ok)throw new Error('Kişisel görsel açılamadı.')
        return prepareCommunityPhoto(await response.blob())
      },value=>setPhoto(value))}>Kişisel sorumdaki görseli ekle</Button>}
    <ErrorMessage message={originalPhoto.error}/>
    {!attachOnly&&!solution&&<label className="cd-hybrid-note-field"><span>Nerede takıldın?<small>İsteğe bağlı</small></span><textarea rows={2} maxLength={1000} value={caption} disabled={!!createdId} onChange={e=>setCaption(e.target.value)} placeholder="Anlamakta zorlandığın adım…"/></label>}
    {!attachOnly&&!solution&&<fieldset className="cd-composer-details"><legend>Soru bilgileri · {gradeName(status.grade)}</legend><div className="cd-composer-detail-grid">
      <label>Sınav / düzey<span className="cd-filter-select"><select value={context} disabled={!!createdId} onChange={e=>{setContext(e.target.value);setSubject('');setTopicId('')}}>{contexts.map(item=><option key={item}>{item}</option>)}</select><ChevronDown size={16}/></span></label>
      <label>Ders<span className="cd-filter-select"><select value={subject} disabled={!!createdId} required onChange={e=>{setSubject(e.target.value);setTopicId('')}}><option value="">Ders seç</option>{subjects.map(item=><option key={item}>{item}</option>)}</select><ChevronDown size={16}/></span></label>
      <label>Konu<span className="cd-filter-select"><select value={topicId} disabled={!!createdId} required onChange={e=>setTopicId(e.target.value)}><option value="">Konu seç</option>{topics.map(item=><option key={item.id} value={item.id}>{item.topic}</option>)}</select><ChevronDown size={16}/></span></label>
      <label>Çözüm ödülü<span className="cd-filter-select"><select value={rewardPoints} disabled={!!createdId} onChange={e=>setRewardPoints(Number(e.target.value))}>{QUESTION_REWARDS.map(item=><option key={item} value={item} disabled={item>pointBalance}>{item} puan</option>)}</select><ChevronDown size={16}/></span></label>
    </div></fieldset>}
    {!attachOnly&&!solution&&!createdId&&<><div className="cd-point-reservation"><span className="cd-context-icon"><Coins size={19}/></span><div><strong>{num(pointBalance)} puanın var</strong><small>{pointBalance>=rewardPoints?'Ödül ayrılınca '+num(pointBalance-rewardPoints)+' puanın kalacak.':'Ödül için en az 5 puan gerekir.'}</small></div><span className="cd-point-cost">−{rewardPoints} puan</span></div><p className="cd-point-hint">Ödül başka bir öğrencinin ilk onaylanan çözümüne verilir. Ödül verilmeden sorunu geri çekersen puanların iade edilir.</p></>}
    {solution&&reward>0&&<div className="cd-point-reservation"><span className="cd-context-icon"><Coins size={19}/></span><div><strong>+{reward} puan çözüm ödülü</strong><small>İlk onaylanan çözüm ödülü kazanır.</small></div></div>}
    {!attachOnly&&<label className="cd-toggle-row"><span><strong>Anonim paylaş</strong><small>Kullanıcı adın gizlenir.</small></span><input type="checkbox" checked={anonymous} disabled={!!createdId} onChange={e=>setAnonymous(e.target.checked)}/><span className="cd-switch" aria-hidden="true"/></label>}
    {createdId && !attachOnly && <p className="community-live-note">Metin kaydedildi. Görsel yüklemesi tamamlanınca incelemeye hazır olacak.</p>}
    <ErrorMessage message={action.error} />
    <footer className="cd-composer-footer"><p className="cd-form-hint"><ShieldCheck size={17}/>Görsel ve metinde kişisel bilgi bulunmasın.</p><button className="cd-primary cd-submit" type="submit" disabled={!readyToSubmit||action.busy}>{action.busy?'Gönderiliyor…':attachOnly?'Görseli yükle':createdId?'Yüklemeyi yeniden dene':'İncelemeye gönder'}<ArrowRight size={18}/></button></footer>
    <Button variant="secondary" onClick={onClose} disabled={action.busy}>Vazgeç</Button>
  </form>
}

function Author({ post, onProfile }) {
  return <div className="cd-author-identity">
    <span className="cd-avatar" data-subject={post.subject} aria-hidden="true">{post.anonymous ? <GraduationCap size={22} strokeWidth={1.6} /> : post.author.slice(0,2).toUpperCase()}</span>
    <span className="cd-post-author">
      {post.anonymous || post.own ? <strong>{post.anonymous ? 'Anonim öğrenci' : '@'+post.author}{post.own ? ' · Sen' : ''}</strong>
        : <button className="community-author-link" onClick={() => onProfile(post.author)}>@{post.author}</button>}
      <span title={formatted(post.createdAt)}>{[post.grade && gradeName(post.grade),!post.anonymous && post.authorPoints!=null && 'Seviye '+pointLevel(post.authorPoints).number,relativeDate(post.createdAt)].filter(Boolean).join(' · ')}</span>
    </span>
  </div>
}

function QuestionReward({ post }) {
  if (!post.reward) return null
  const settled = post.rewardAwarded || post.rewardRefunded
  const Icon = settled ? CheckCircle2 : Coins
  const label = post.rewardRefunded ? 'Puan iade edildi' : post.rewardAwarded ? 'Ödül verildi' : 'Çözüm ödülü'
  return <span className="cd-question-reward" data-awarded={settled || undefined} title={label} aria-label={post.reward+' puan · '+label}><Icon size={15}/>{settled?'':'+'}{post.reward} puan{post.rewardRefunded?' iade':''}</span>
}

function PostCard({ post, onOpen, onChange, onProfile, readOnly = false, detail = false }) {
  const action = useAction()
  const published = post.status === 'published'
  const StatusIcon = post.solved ? CheckCircle2 : post.solutionCount ? MessageCircle : Clock3
  const [menu,setMenu] = useState(false)
  const hasText = post.question !== 'Fotoğraflı soru' || !post.expectsMedia
  const compact = !detail && hasText && post.hasMedia
  const open = event => onOpen(post.id, event.currentTarget)
  const operate = (name, payload) => action.run(() => communityWrite(name, { questionId: post.id, ...payload }), onChange)
  return <article className="cd-post community-live-post">
    <div className="cd-post-head"><Author post={post} onProfile={onProfile} /><QuestionReward post={post}/>{!detail && <button className="cd-icon" type="button" aria-label="Soru seçenekleri" onClick={()=>setMenu(true)}><Ellipsis size={23}/></button>}</div>
    <div className="cd-topic-row">{detail?<span className="cd-topic-link">{post.subject} / {post.topic}</span>:<button type="button" className="cd-topic-link" onClick={open}>{post.subject}<span> / </span>{post.topic}</button>}<span className="cd-state" data-tone={post.solved?'solved':post.solutionCount?'proposed':'waiting'}><StatusIcon size={13}/>{published ? post.solved ? 'Çözüldü' : post.solutionCount ? 'Çözüm önerildi' : 'Çözüm bekliyor' : STATES[post.status]}</span></div>
    <div className="cd-hybrid-content" data-compact-attachment={compact||undefined} data-detail={detail||undefined}>
      {(hasText || (!detail && post.caption)) && <div className="cd-hybrid-copy">
        {hasText && (detail ? <h1 className="cd-hybrid-question">{post.question}</h1>
          : <button type="button" className="cd-hybrid-question community-question-open" onClick={open}>
            <span>{post.question}</span><Maximize2 size={16} aria-hidden="true"/>
          </button>)}
        {!detail && post.caption && <p className="cd-hybrid-note">{post.caption}</p>}
      </div>}
      {post.hasMedia&&<CommunityPhoto questionId={post.id} compact={compact}/>}
      {post.expectsMedia&&!post.hasMedia&&<p className="community-live-note">Fotoğraf henüz yüklenmedi.</p>}
      {detail && post.caption && <div className="community-question-note">
        <h2>Paylaşanın notu</h2>
        <p className="cd-hybrid-note">{post.caption}</p>
      </div>}
    </div>
    <div className="cd-post-body cd-hybrid-post-body">
      {published && <div className="cd-actions">
        <button type="button" className={'cd-action '+(post.liked?'is-liked':'')} aria-label={post.liked?'Beğeniyi geri al':'Soruyu beğen'} aria-pressed={post.liked} disabled={post.own||action.busy||readOnly} onClick={()=>operate('like',{enabled:!post.liked})}><Heart size={25} strokeWidth={1.8} fill={post.liked?'currentColor':'none'} /><span>{num(post.likes)}</span></button>
        {detail?<span className="cd-action"><MessageCircle size={25}/>{num(post.solutionCount)} çözüm</span>:<button type="button" className="cd-action cd-hybrid-solve" onClick={open}><MessageCircle size={25} strokeWidth={1.7} /><span>{post.solutionCount?`${num(post.solutionCount)} Çözüm`:'Çözüm ekle'}</span></button>}
        <button type="button" className={'cd-action cd-bookmark '+(post.saved?'is-saved':'')} aria-label={post.saved?'Kaydı kaldır':'Soruyu kaydet'} aria-pressed={post.saved} disabled={action.busy||readOnly} onClick={()=>operate('save',{enabled:!post.saved})}><Bookmark size={25} strokeWidth={1.7} fill={post.saved?'currentColor':'none'} /></button>
      </div>}
      <ErrorMessage message={action.error} />
      {!detail&&!published&&<button className="cd-post-link" type="button" onClick={()=>onOpen(post.id)}>{published ? post.solutionCount ? 'Çözümleri incele' : 'Bu soruda yardımcı ol' : 'Gönderiyi incele'}<ChevronRight size={15}/></button>}
    </div>
    {menu&&<Modal community open title="Soru seçenekleri" onClose={()=>setMenu(false)}>
      {published&&<Button variant="secondary" icon={Bookmark} disabled={readOnly||action.busy} onClick={()=>{operate('save',{enabled:!post.saved});setMenu(false)}}>{post.saved?'Kaydı kaldır':'Soruyu kaydet'}</Button>}
      <Button variant="secondary" onClick={()=>{setMenu(false);onOpen(post.id)}}>Soruyu ve diğer işlemleri aç</Button>
    </Modal>}
  </article>
}

function ExploreHeading({ grade, onFilter, pointBalance, onRank }) {
  return <div className="cd-feed-intro cd-discover-intro"><div><h1>Keşfet<span>.</span></h1><p>Öğrenme topluluğu · Soru ve çözümler</p></div><div className="cd-discover-intro-actions">{onFilter&&<button className="cd-level cd-discover-grade" type="button" onClick={onFilter}><GraduationCap size={20}/><span>{grade ? gradeName(grade) : 'Tüm sınıflar'}</span><ChevronDown size={15}/></button>}{onRank&&<button className="cd-level cd-discover-rank-trigger" type="button" onClick={onRank}><Coins size={18}/><span className="cd-mobile-point-label"><strong>{pointBalance==null?'Puanların':num(pointBalance)+' puan'}</strong><small>Sıralama</small></span></button>}</div></div>
}

function Feed({ kind, status, catalog, version, onOpen, onChange, onProfile, onCompose, initialSearch = '', pointBalance, onRank }) {
  const [sort, setSort] = useState('suitable')
  const [search, setSearch] = useState(initialSearch)
  const [query, setQuery] = useState(initialSearch)
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [grade, setGrade] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [rows, setRows] = useState([])
  const [cursor, setCursor] = useState(null)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const subjects = useMemo(()=>{
    const available=[...new Set(catalog.map(row=>row.subject))]
    const first=['Matematik','Fizik','Kimya','Biyoloji','Türkçe'].filter(subject=>available.includes(subject))
    return [...first,...available.filter(subject=>!first.includes(subject))]
  }, [catalog])
  useEffect(()=>{const timer=setTimeout(()=>setQuery(search.trim()),300);return()=>clearTimeout(timer)},[search])
  const selectedGrade = grade || (sort==='suitable' ? status.grade : '')
  const filters = useMemo(()=>({p_subject:subject||null,p_topic:topic||null,p_grade:selectedGrade?Number(selectedGrade):null,p_sort:sort==='suitable'?'newest':sort,p_search:query||null}),[subject,topic,selectedGrade,sort,query])
  const load = useCallback(async (before = null) => {
    const request = ++sequence.current
    setLoading(true);setError('')
    if (!before) setRows([])
    try {
      const paging = { p_before: before?.date || null, p_before_id: before?.id || null, p_limit: PAGE_SIZE }
      const data = await communityRpc(kind === 'feed' ? 'community_feed' : 'community_read', kind === 'feed' ? {...filters,...paging} : {p_kind:kind,...paging})
      if (request !== sequence.current) return
      setRows(previous=>before?[...previous,...data]:data)
      const last=data.at(-1);setCursor(last?{date:last.publishedAt||last.createdAt,id:last.id}:null);setMore(data.length===PAGE_SIZE && (kind!=='feed'||sort!=='popular'))
    } catch (failure) { if(request===sequence.current)setError(failure.message) }
    finally { if(request===sequence.current)setLoading(false) }
  }, [kind, filters, sort])
  useEffect(()=>{load();return()=>{sequence.current++}},[load,version])
  return <>
    {kind==='feed' && <div className="community-feed-filters">
      <ExploreHeading grade={selectedGrade} onFilter={()=>setFilterOpen(true)} pointBalance={pointBalance} onRank={onRank}/>
      <div className="cd-discover-search-row"><label className="cd-discover-search"><Search size={20}/><input type="search" value={search} maxLength={80} onChange={e=>setSearch(e.target.value)} placeholder="Ders, konu veya soru ara" aria-label="Topluluk sorularında ara"/></label><button type="button" className="cd-primary cd-discover-ask" disabled={!status.writeEnabled} onClick={onCompose}><Plus size={20}/>Soru sor</button></div>
      <div className="cd-feed-controls cd-discover-controls"><Segments className="cd-discover-segment" items={[['suitable','Bana uygun'],['unanswered','Cevap bekleyen'],['solved','Çözülmüş'],['newest','En yeni'],['popular','Popüler'],...(status.socialEnabled?[['friends','Arkadaşlarım']]:[])]} selected={sort} onSelect={value=>{setSort(value); if(value==='suitable')setGrade('')}} label="Akış sıralaması"/>
        <button className="cd-icon cd-filter-button" type="button" aria-label="Soru filtreleri" aria-expanded={filterOpen} onClick={()=>setFilterOpen(true)}><SlidersHorizontal size={23} strokeWidth={1.7}/></button></div>
      <div className="cd-subjects" aria-label="Dersler">{['',...subjects].map((item,index)=><button key={item} aria-pressed={subject===item} type="button" onClick={()=>{setSubject(item);setTopic('')}}><span className={`cd-subject-dot tone-${index%6}`}/>{item||'Tümü'}</button>)}</div>
      {(query||topic)&&<div className="cd-active-filter">{query&&<button onClick={()=>{setQuery('');setSearch('')}}>{query}<X size={14}/></button>}{topic&&<button onClick={()=>setTopic('')}>{catalog.find(row=>row.id===topic)?.topic||'Konu'}<X size={14}/></button>}</div>}
      <Modal community open={filterOpen} onClose={()=>setFilterOpen(false)} title="Soruları filtrele">
        <form className="cd-form community-inline-form" onSubmit={e=>{e.preventDefault();setQuery(search.trim());setFilterOpen(false)}}>
        <label>Soru ara<input value={search} onChange={e=>setSearch(e.target.value)} maxLength={80} placeholder="Ders, konu veya soru"/></label>
        <label>Ders<select value={subject} onChange={e=>{setSubject(e.target.value);setTopic('')}}><option value="">Tüm dersler</option>{subjects.map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Konu<select value={topic} disabled={!subject} onChange={e=>setTopic(e.target.value)}><option value="">Tüm konular</option>{catalog.filter(row=>row.subject===subject).map(row=><option value={row.id} key={row.id}>{row.topic} · {row.context}</option>)}</select></label>
        <label>Sınıf<select value={selectedGrade||''} onChange={e=>{setGrade(e.target.value);if(sort==='suitable')setSort('newest')}}><option value="">Tümü</option>{Array.from({length:9},(_,i)=>i+5).map(g=><option value={g} key={g}>{gradeName(g)}</option>)}</select></label>

        <div className="study-record-actions"><button className="cd-secondary" type="button" onClick={()=>{setSubject('');setTopic('');setGrade('');setSearch('');setQuery('');setSort('newest')}}>Sıfırla</button><button className="cd-primary" type="submit">Soruları göster</button></div>
        </form>
      </Modal>
    </div>}
    <ErrorMessage message={error}/>
    {error && <Button variant="secondary" onClick={()=>load(cursor && rows.length ? cursor : null)}>Yeniden dene</Button>}
    <div className="cd-feed">{rows.map(post=><PostCard key={post.id} post={post} onOpen={onOpen} onChange={onChange} onProfile={onProfile} readOnly={!status.writeEnabled}/>)}</div>
    {loading && <p role="status" className="community-live-note">Sorular yükleniyor…</p>}
    {!loading&&!error&&!rows.length&&<section className="cd-empty"><CircleHelp size={35}/><h2>{kind==='feed'?'Bu filtrelere uygun soru bulunamadı':kind==='mine'?'Henüz paylaşımın yok':'Henüz kaydettiğin topluluk sorusu yok'}</h2>{kind!=='saved'&&status.writeEnabled&&<Button onClick={onCompose}>Soru paylaş</Button>}</section>}
    {more && <Button variant="secondary" loading={loading} onClick={()=>load(cursor)}>Daha fazla göster</Button>}
  </>
}

function ReportForm({ onReport, onClose, message = false }) {
  const [reason, setReason] = useState('safety')
  const action = useAction()
  return <form className="cd-form community-inline-form" onSubmit={e=>{e.preventDefault();action.run(()=>onReport(reason),onClose)}}>
    <label>Bildirme nedeni<select value={reason} onChange={e=>setReason(e.target.value)}>{Object.entries(REASONS).filter(([id])=>!message||['privacy','abuse','spam','safety'].includes(id)).map(([id,text])=><option key={id} value={id}>{text}</option>)}</select></label>
    <p className="community-live-note">Bildirim yalnız yetkili moderatörün inceleme alanına gönderilir.</p>
    <ErrorMessage message={action.error}/>
    <Button loading={action.busy} type="submit">Bildir</Button><Button variant="secondary" onClick={onClose}>Vazgeç</Button>
  </form>
}

function QuestionDetail({ id, status, catalog, onBack, onProfile, onChanged }) {
  const resource = useResource('community_read',{p_kind:'detail',p_id:id})
  const action = useAction()
  const [modal, setModal] = useState(null)
  const backButton = useRef(null)
  const close = useCallback(()=>setModal(null),[])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    backButton.current?.focus({ preventScroll: true })
  }, [])
  const changed = ()=>{resource.refresh();onChanged()}
  function perform(name, payload, after=changed) {
    action.run(()=>communityWrite(name,{questionId:id,...payload}),after)
  }
  return <section className="community-question-detail" aria-label="Soru ayrıntısı">
    <Button ref={backButton} className="community-question-back" variant="ghost" icon={ArrowLeft} onClick={onBack}>Sorulara dön</Button>
    <State resource={resource} empty="Bu soru artık görünür değil.">{post=><>
      <PostCard detail post={post} onChange={changed} onProfile={onProfile} readOnly={!status.writeEnabled}/>
      <div className="community-detail-heading"><h2>Çözümler</h2>{status.writeEnabled&&post.status==='published'&&!post.solutions?.some(s=>s.own)&&<Button icon={Plus} onClick={()=>setModal({type:'solve'})}>Çözüm ekle</Button>}</div>
      {!post.solutions?.length && <p className="community-live-note">
        {post.status === 'withdrawn'
          ? 'Bu soru geri çekildiği için yeni çözüm eklenemez'
          : 'Henüz yayınlanmış çözüm yok.'}
      </p>}
      {post.solutions?.map(s=><article className="cd-solution community-live-solution" key={s.id}>
        <div className="community-detail-heading"><Author post={s} onProfile={onProfile}/><span className="cd-state" data-tone={s.best?'solved':'waiting'}>{s.best?'En iyi çözüm':s.status==='published'?'Topluluk çözümü':STATES[s.status]}</span></div>
        {s.rewardEarned>0&&<p className="cd-solution-reward"><Coins size={16}/>+{s.rewardEarned} puan kazanıldı</p>}
        {s.verified && <p className="community-verified"><ShieldCheck size={16}/> Akademik olarak doğrulandı</p>}
        {s.hasMedia&&<CommunityPhoto questionId={id} solutionId={s.id} label="Çözüm görseli"/>}
        {s.text && <p className="community-solution-text">{s.text}</p>}
        <div className="community-feed-chip-row">
          {s.status==='published'&&status.writeEnabled&&<>
            <Button variant="secondary" icon={ThumbsUp} disabled={s.own||action.busy} aria-pressed={s.voted} onClick={()=>perform('vote',{solutionId:s.id,enabled:!s.voted})}>Faydalı · {num(s.votes)}</Button>
            {post.own&&!s.own&&<Button variant="secondary" disabled={action.busy} onClick={()=>perform(s.best?'unaccept':'accept',s.best?{}:{solutionId:s.id})}>{s.best?'Seçimi kaldır':'En iyi çözüm seç'}</Button>}
            {!s.own&&<><Button variant="ghost" icon={Flag} onClick={()=>setModal({type:'report',solutionId:s.id})}>Bildir</Button><Button variant="ghost" onClick={()=>setModal({type:'block',solutionId:s.id})}>Engelle</Button></>}
          </>}
          {s.own&&status.writeEnabled&&s.status!=='withdrawn'&&<Button variant="secondary" onClick={()=>setModal({type:'withdrawSolution',solutionId:s.id})}>Çözümü geri çek</Button>}
          {s.own&&s.status==='pending'&&s.expectsMedia&&!s.hasMedia&&status.mediaEnabled&&<Button icon={ImagePlus} variant="secondary" onClick={()=>setModal({type:'attach',solutionId:s.id})}>Eksik fotoğrafı yükle</Button>}
        </div>
      </article>)}
      {status.writeEnabled && <div className="community-feed-chip-row">
        {post.own && post.status!=='withdrawn' && <Button variant="ghost" onClick={()=>setModal({type:'withdraw'})}>Paylaşımı geri çek</Button>}
        {post.own && post.status==='pending' && post.expectsMedia && !post.hasMedia && status.mediaEnabled &&
          <Button variant="secondary" icon={ImagePlus} onClick={()=>setModal({type:'attach',solutionId:'question'})}>Eksik fotoğrafı yükle</Button>}
        {!post.own && post.status==='published' && <>
          <Button variant="ghost" icon={Flag} onClick={()=>setModal({type:'report'})}>Soruyu bildir</Button>
          <Button variant="ghost" onClick={()=>setModal({type:'block'})}>Soruyu paylaşanı engelle</Button>
        </>}
      </div>}
      <ErrorMessage message={action.error}/>
      <Modal community open={Boolean(modal)} onClose={close} title={modal?.type==='report'?'İçeriği bildir':modal?.type==='solve'?'Çözüm paylaş':modal?.type==='attach'?'Fotoğraf yükle':modal?.type==='block'?'Öğrenciyi engelle':'İçeriği geri çek'}>
        {modal?.type==='report'&&<ReportForm onReport={reason=>communityWrite('report',{questionId:id,solutionId:modal.solutionId,reason})} onClose={()=>{close();changed()}}/>}
        {modal?.type==='solve'&&<Composer catalog={catalog} status={status} questionId={id} reward={!post.own&&!post.rewardAwarded&&!post.rewardRefunded?post.reward:0} onDone={()=>{close();changed()}} onClose={close}/>}
        {modal?.type==='attach'&&<Composer catalog={catalog} status={status} questionId={id} solutionId={modal.solutionId} onDone={()=>{close();changed()}} onClose={close}/>}
        {['block','withdraw','withdrawSolution'].includes(modal?.type)&&<div className="community-confirm">
          <p>{modal.type==='block'?'Bu öğrenciyle topluluk etkileşimin ve arkadaşlık bağlantın kesilecek.': 'İçerik topluluk görünümünden kaldırılır ve kendi kayıt geçmişinde saklanır.'}</p>
          <ErrorMessage message={action.error}/>
          <Button variant="danger" loading={action.busy} onClick={()=>{
            const after=()=>{close();changed();if(modal.type==='block'&&!modal.solutionId)onBack()}
            if(modal.type==='withdrawSolution')action.run(()=>communityRpc('community_withdraw_own_solution',{p_id:modal.solutionId}),after)
            else perform(modal.type,{solutionId:modal.solutionId},after)
          }}>{modal.type==='block'?'Engelle':'Geri çek'}</Button>
          <Button variant="secondary" onClick={close}>Vazgeç</Button>
        </div>}
      </Modal>
    </>}</State>
  </section>
}

function RelationshipButtons({ person, onAction, onMessage, readOnly }) {
  const relation=person.relationship
  return <div className="community-friend-actions">
    {relation==='friend'?<><Button variant="secondary" size="sm" icon={MessageCircle} onClick={()=>onMessage(person.username)}>Mesaj</Button><Button variant="ghost" size="sm" disabled={readOnly} onClick={()=>onAction(person.username,'remove')}>Arkadaşlıktan çıkar</Button></>
      : relation==='incoming'?<><Button size="sm" disabled={readOnly} onClick={()=>onAction(person.username,'accept')}>Kabul et</Button><Button variant="secondary" size="sm" disabled={readOnly} onClick={()=>onAction(person.username,'decline')}>Reddet</Button></>
        : relation==='outgoing'?<Button variant="secondary" size="sm" disabled={readOnly} onClick={()=>onAction(person.username,'cancel')}>İsteği iptal et</Button>
          : <Button size="sm" disabled={readOnly} onClick={()=>onAction(person.username,'request')}>Arkadaş ekle</Button>}
  </div>
}

function Friends({ status, onProfile, onMessage, initialSearch = '', requests = false }) {
  const [tab,setTab]=useState(requests?'requests':'directory')
  const [search,setSearch]=useState(initialSearch)
  const [query,setQuery]=useState(initialSearch.replace(/^@/,''))
  const resource=useResource('community_social_read',{p_kind:tab,p_query:query||null,p_limit:100})
  const action=useAction()
  const operate=(username,name)=>action.run(()=>socialWrite(name,{username}),resource.refresh)
  return <>
    <Segments items={[[ 'directory','Öğrenci bul'],['friends','Arkadaşlarım'],['requests','İstekler']]} selected={tab} onSelect={value=>{setTab(value);setSearch('');setQuery('')}} label="Arkadaşlık bölümü"/>
    <form className="cd-social-search" role="search" onSubmit={e=>{e.preventDefault();setQuery(search.trim().replace(/^@/,''))}}><Search size={19}/><input aria-label="Kullanıcı adı ara" value={search} onChange={e=>setSearch(e.target.value)} placeholder="@kullanıcıadı"/><button className="cd-secondary" type="submit">Ara</button></form>
    <ErrorMessage message={action.error}/>
    <State resource={resource} empty="Bu bölümde henüz öğrenci yok.">{people=><section className="cd-section cd-social-list">
      {people.map(person=><div className="cd-member-row community-member-row" key={person.username}>
        <button className="cd-member-link" type="button" onClick={()=>onProfile(person.username)}><span className="cd-avatar">{person.username.slice(0,2).toUpperCase()}</span><span><strong>@{person.username}</strong><small>{person.relationship==='incoming'?'Sana istek gönderdi':person.relationship==='friend'?'Arkadaşın':'Öğrenci'}</small></span></button>
        <RelationshipButtons person={person} onAction={operate} onMessage={onMessage} readOnly={!status.writeEnabled||action.busy}/>
      </div>)}
    </section>}</State>
  </>
}

function Comparison({ alias = null }) {
  const [days,setDays]=useState('7')
  const resource=useResource('community_social_read',{p_kind:'study_comparison',p_alias:alias,p_query:days,p_limit:100})
  const [selection,setSelection]=useState(null)
  const [chosen,setChosen]=useState(null)
  return <section className="cd-section cd-friend-comparison">
    <h2>Arkadaşlarla çalışma karşılaştırması</h2>
    <Segments items={[[ '7','7 gün'],['30','30 gün']]} selected={days} onSelect={setDays} label="Karşılaştırma dönemi"/>
    <State resource={resource} empty="Karşılaştırma verisi yok.">{data=>{
      const people=data.friends||[]
      const selected=chosen===null?people.slice(0,1):people.filter(p=>chosen.includes(p.username))
      const rows=[{id:'me',username:'Sen',...data.own},...selected.map(p=>({...p,id:p.username}))]
      return <>{people.length?<>
        <div className="cd-friend-picker" aria-label="Karşılaştırılacak arkadaşlar">{people.map(p=><button key={p.username} type="button" aria-pressed={selected.some(x=>x.username===p.username)} onClick={()=>setChosen(previous=>{
          const current=previous??people.slice(0,1).map(x=>x.username)
          return current.includes(p.username)?current.filter(x=>x!==p.username):[...current,p.username]
        })}>@{p.username}</button>)}</div>
        <PeriodBars metric="minutes" rows={rows} selected={selection||'me'} onSelect={setSelection}/>
        <PeriodBars metric="solved" rows={rows} selected={selection||'me'} onSelect={setSelection}/>
        <p className="cd-chart-note">Yalnızca paylaşım izni veren arkadaşların dönem toplamları. ≈ Tahmini süre.</p>
      </>:<p>Karşılaştırmasını paylaşan arkadaşın henüz yok.</p>}</>
    }}</State>
  </section>
}

function ContributionOverview({ summary, board, period, onPeriod, onSeeAll, onProfile, onOwnProfile, full = false }) {
  if (!summary.data) return <State resource={summary} empty="Puanların henüz yüklenemedi.">{()=>null}</State>
  const total = Number(summary.data.earnedPoints || 0)
  const level = pointLevel(total)
  const periodInfo = POINT_RANK_PERIODS.find(item => item.id === period)
  const leaders = board.data?.leaders || []
  const ownRank = board.data?.own
  const displayed = full ? leaders : leaders.slice(0, 3)
  const showOwnRow = ownRank && !displayed.some(person=>person.own)
  return <div className="cd-discover-contributions" data-full={full || undefined}>
    <section className="cd-point-wallet" aria-label="Soru puanın"><span className="cd-context-icon"><Coins size={20} /></span><div><h2>Soru puanın</h2><small>Soru sor, çözümle kazan</small></div><strong>{num(summary.data.pointBalance)}<span> puan</span></strong></section>
    <section className="cd-discover-xp cd-point-level-card" aria-label="Topluluk seviyen">
      <div className="cd-discover-xp-heading"><span className="cd-level-medallion" aria-hidden="true">{level.number}</span><div><h2>Seviye {level.number}</h2><small>{level.name}</small></div><div className="cd-level-total"><strong>{total.toLocaleString('tr-TR')}<span> puan</span></strong><small>Toplam kazanılan</small></div></div>
      {level.next ? <><div className="cd-discover-xp-progress" role="progressbar" aria-label={`${level.next.name} seviyesine ilerleme`} aria-valuenow={total} aria-valuemin={level.minimum} aria-valuemax={level.next.minimum}><span style={{ width: `${level.progress}%` }} /></div><div className="cd-discover-xp-meta"><span>{level.next.name}</span><span>{(level.next.minimum - total).toLocaleString('tr-TR')} puan kaldı</span></div></> : <p className="cd-point-level-max">En üst seviyedesin.</p>}
      <button type="button" className="cd-text-button cd-discover-badge-link" onClick={onOwnProfile}><Zap size={16} /> {num(summary.data.xp)} XP · Rozetlerim <ChevronRight size={15} /></button>
    </section>
    <section className="cd-discover-leaders" aria-label="Puan sıralaması">
      <div className="cd-discover-section-head"><h2><Trophy size={17} />En çok puan kazananlar</h2></div>
      <div className="cd-segment cd-ranking-period" role="group" aria-label="Sıralama dönemi">{POINT_RANK_PERIODS.map(item => <button key={item.id} type="button" aria-pressed={period === item.id} onClick={() => onPeriod(item.id)}>{item.label}</button>)}</div>
      <div className="cd-ranking-caption"><span>{periodInfo.description}{full&&leaders.length===100?' · İlk 100':''}</span><span>Kazanılan puan</span></div>
      {board.loading&&!board.data?<p role="status">Sıralama yükleniyor…</p>:board.error?<><ErrorMessage message={board.error}/><button className="cd-text-button" onClick={board.refresh}>Yeniden dene</button></>:displayed.length ? <ol>{[...displayed, ...(showOwnRow ? [ownRank] : [])].map(person => <li key={person.username} data-own={person.own || undefined}><button type="button" onClick={() => person.own ? onOwnProfile() : onProfile(person.username)}><span className="cd-discover-rank" aria-label={`${person.rank}. sıra`}>{person.rank}</span><span className="cd-avatar">{person.username.slice(0,2).toUpperCase()}</span><span className="cd-discover-leader-name"><strong>{person.own ? 'Sen' : `@${person.username}`}</strong><small>Seviye {pointLevel(person.total).number} · {pointLevel(person.total).name}</small></span><b>{num(person.points)}</b></button></li>)}</ol> : <p className="cd-discover-leader-empty">Bu dönemde henüz puan kazanılmadı.</p>}
      {board.data&&!ownRank && <p className="cd-discover-leader-empty">Bu dönem henüz sıralamada değilsin.</p>}
      {!full && <button type="button" className="cd-text-button cd-ranking-more" onClick={onSeeAll}>Tüm sıralama <ChevronRight size={15} /></button>}
    </section>
    {full && <section className="cd-point-level-list" aria-label="Puan seviyeleri"><h2>Puan seviyeleri</h2><p>Seviyen bugüne kadar çözümlerden kazandığın toplam puana göre belirlenir.</p><ol>{POINT_LEVELS.map(item => <li key={item.number} data-current={level.number === item.number || undefined}><span className="cd-level-medallion">{item.number}</span><span><strong>{item.name}</strong><small>Seviye {item.number}</small></span><b>{item.minimum.toLocaleString('tr-TR')}+ puan</b>{item.number === level.number && <CheckCircle2 size={15} aria-label="Mevcut seviyen" />}</li>)}</ol></section>}
  </div>
}

function ProfileHistory({ own, entries, questions, saved, onOpen, onWithdraw, status }) {
  const [tab,setTab]=useState('solutions')
  return <section className="cd-section">
    <Segments items={own?[['solutions','Çözümlerim'],['questions','Sorularım'],['saved','Kaydedilenler']]:[['solutions','Çözümler'],['questions','Sorular']]} selected={tab} onSelect={setTab} label="Profil katkıları" className="cd-profile-tabs"/>
    {tab==='solutions'?<State resource={entries} empty={own?'Henüz çözüm paylaşmadın.':'Gösterilecek çözüm bulunmuyor.'}>{rows=><ProfileSolutionHistory entries={own?rows.map(row=>({post:row.post,solution:{id:row.id,text:row.text,status:row.status,createdAt:row.created_at,votes:row.votes,best:row.best,rewardEarned:row.reward_earned}})):rows} own={own} onOpen={onOpen} onWithdraw={status.writeEnabled?onWithdraw:undefined}/>}</State>
    :<State resource={tab==='saved'?saved:questions} empty={tab==='saved'?'Henüz kaydettiğin soru yok.':'Gösterilecek soru bulunmuyor.'}>{rows=>rows.map(post=><button className="cd-profile-solution-row" key={post.id} type="button" onClick={()=>onOpen(post.id)}><span className="cd-profile-solution-icon"><CircleHelp size={21}/></span><span className="cd-profile-solution-copy"><small>{post.subject} · {post.topic}</small><strong>{post.question}</strong><span className="cd-profile-solution-meta">{STATES[post.status]} · {num(post.solutionCount)} çözüm</span></span><ChevronRight size={17}/></button>)}</State>}
    {own&&tab!=='solutions'&&<Link className="cd-text-button" to={tab==='saved'?'/anasayfa?bolum=kayitli':'/anasayfa?bolum=paylasimlar'}>Tüm {tab==='saved'?'kaydedilenleri':'sorularımı'} göster <ChevronRight size={16}/></Link>}
  </section>
}

function PeerProfile({ alias, status, onBack, onMessage, onOpen }) {
  const resource=useResource('community_social_read',{p_kind:'profile',p_alias:alias})
  const history=useResource('community_member_history',{p_alias:alias},Boolean(resource.data?.stats))
  const action=useAction()
  const [block,setBlock]=useState(false)
  return <><Button icon={ArrowLeft} variant="ghost" onClick={onBack}>Geri dön</Button>
    <State resource={resource} empty="Bu profil görünür değil.">{person=><>
      <CommunityProfileHero avatar={<span className="cd-avatar large">{person.username.slice(0,2).toUpperCase()}</span>} name={'@'+person.username} subtitle="Öğrenme topluluğu" stats={person.stats} earnedPoints={person.stats?.earnedPoints||0} socialActions={<RelationshipButtons person={person} onMessage={onMessage} onAction={(username,name)=>action.run(()=>socialWrite(name,{username}),()=>{resource.refresh();history.refresh()})} readOnly={!status.writeEnabled||action.busy}/>}/>
      <ErrorMessage message={action.error}/>
      {person.stats?<><CommunityBadgeShelf stats={person.stats} earnedPoints={person.stats.earnedPoints||0}/><ProfileHistory entries={{...history,data:history.data?.solutions}} questions={{...history,data:history.data?.questions}} onOpen={onOpen} status={status}/></>:<p className="community-live-note"><LockKeyhole size={18}/> Katkı başarımları gizli.</p>}
      {person.studyStats && <section className="cd-section"><h2>Çalışma başarımları</h2><div className="community-stats-grid"><div><strong>{num(person.studyStats.currentStreak)}</strong><small>Günlük seri</small></div><div><strong>{num(person.studyStats.longestStreak)}</strong><small>En uzun seri</small></div><div><strong>{num(person.studyStats.totalQuestions)}</strong><small>Toplam soru</small></div></div><StudyBadgeCollection stats={person.studyStats} own={false}/></section>}
      {person.relationship==='friend'&&<Comparison alias={person.username}/>}
      {status.writeEnabled&&<Button variant="secondary" onClick={()=>setBlock(true)}>Öğrenciyi engelle</Button>}
      <Modal community title="Öğrenciyi engelle" open={block} onClose={()=>setBlock(false)}><div className="community-confirm"><p>Topluluk ve mesaj bağlantınız kesilecek.</p><Button variant="danger" loading={action.busy} onClick={()=>action.run(()=>socialWrite('block',{username:person.username}),onBack)}>Engelle</Button><ErrorMessage message={action.error}/><Button variant="secondary" onClick={()=>setBlock(false)}>Vazgeç</Button></div></Modal>
    </>}</State>
  </>
}

function Inbox({ onOpen }) {
  const resource=useResource('community_social_read',{p_kind:'inbox',p_limit:100})
  return <><div className="community-detail-heading"><h2>Mesajlar</h2><Button variant="secondary" size="sm" icon={RefreshCw} onClick={resource.refresh}>Yenile</Button></div>
    <State resource={resource} empty="Arkadaş eklediğinde burada mesajlaşabilirsin.">{people=><section className="cd-section cd-social-list">{people.map(p=><button className="cd-member-link community-conversation" key={p.username} type="button" onClick={()=>onOpen(p.username)}><span className="cd-avatar">{p.username.slice(0,2).toUpperCase()}</span><span><strong>@{p.username}</strong><small>{p.last?.text||'Sohbete başla'}</small></span>{p.unread>0&&<b className="cd-state">{num(p.unread)}</b>}<ChevronRight size={18}/></button>)}</section>}</State>
  </>
}

function Thread({ alias,status,onBack }) {
  const [messages,setMessages]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [text,setText]=useState('')
  const [report,setReport]=useState(null)
  const action=useAction()
  const request=useRef({text:'',id:null})
  const active=useRef(true)
  const scrollRef=useRef(null)
  const load=useCallback(async()=>{
    try{
      const data=await socialRead('thread',alias,null,100)
      if(!active.current)return
      setMessages(data);setError('')
      if(data.some(m=>!m.own&&!m.read)&&status.writeEnabled)await socialWrite('read',{username:alias})
    }catch(failure){if(active.current){setError(failure.message);setMessages([])}}
    finally{if(active.current)setLoading(false)}
  },[alias,status.writeEnabled])
  useEffect(()=>{active.current=true;load();const timer=setInterval(()=>{if(document.visibilityState==='visible')load()},12000);return()=>{active.current=false;clearInterval(timer)}},[load])
  useEffect(()=>{scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight})},[messages.length])
  function send(e){
    e.preventDefault();const body=text.trim();if(!body)return
    if(request.current.text!==body)request.current={text:body,id:crypto.randomUUID()}
    action.run(()=>socialWrite('send',{username:alias,text:body},request.current.id),()=>{setText('');request.current={text:'',id:null};load()})
  }
  return <><div className="community-detail-heading"><Button variant="ghost" icon={ArrowLeft} onClick={onBack}>Mesajlar</Button><strong>@{alias}</strong><Button variant="ghost" icon={RefreshCw} onClick={load} aria-label="Sohbeti yenile"/></div>
    <p className="community-live-note">Bu sohbet karşılıklı arkadaşlık ile açılır. Kişisel iletişim bilgisi paylaşma.</p>
    <ErrorMessage message={error}/>
    <div className="cd-section community-thread" ref={scrollRef} aria-label="Sohbet mesajları">
      {loading?<p role="status">Mesajlar yükleniyor…</p>:!messages.length?<p>Henüz mesaj yok.</p>:messages.map(m=><div className={'community-message '+(m.own?'own':'')} key={m.id}>
        <p>{m.text}</p><small>{formatted(m.at)}{m.own&&m.read?' · Okundu':''}</small>
        {!m.own&&!m.hidden&&<button className="community-message-report" type="button" onClick={()=>setReport(m.id)}><Flag size={13}/> Bildir</button>}
      </div>)}
    </div>
    {status.writeEnabled&&!error&&<form className="community-message-compose" onSubmit={send}><textarea rows={2} value={text} maxLength={1000} aria-label="Mesaj yaz" placeholder="Mesaj yaz…" onChange={e=>setText(e.target.value)}/><Button type="submit" loading={action.busy} disabled={!text.trim()}>Gönder</Button></form>}
    <ErrorMessage message={action.error}/>
    <Modal community open={Boolean(report)} onClose={()=>setReport(null)} title="Mesajı bildir"><ReportForm message onReport={reason=>socialWrite('report_message',{messageId:report,reason})} onClose={()=>setReport(null)}/></Modal>
  </>
}

function ProfileSettings({ settings,status,onSaved,onClose }) {
  const [draft,setDraft]=useState(settings)
  const action=useAction()
  const update=(name,value)=>setDraft(previous=>({...previous,[name]:value}))
  return <form className="cd-form community-inline-form" onSubmit={e=>{e.preventDefault();action.run(()=>socialWrite('profile_update',draft),onSaved)}}>
    <label>Kullanıcı adı<input value={draft.username} onChange={e=>update('username',e.target.value.toLowerCase())} pattern="[a-zA-Z0-9_]{3,24}" maxLength={24} required/></label>
    <label className="community-check"><input type="checkbox" checked={draft.discoverable} onChange={e=>update('discoverable',e.target.checked)}/><span>Öğrenciler beni kullanıcı adımla bulabilsin</span></label>
    <label>Topluluk başarımlarımı kimler görebilir?<select value={draft.visibility} onChange={e=>update('visibility',e.target.value)}><option value="private">Yalnızca ben</option><option value="friends">Arkadaşlarım</option><option value="community">Topluluktaki öğrenciler</option></select></label>
    <p className="community-live-note">Kullanıcı adın aramaya açıksa ve topluluk başarımların öğrencilere görünürse haftalık ve aylık puan sıralamasında yer alabilirsin. Anonim çözümlerin yalnız kendi puan toplamına yansır.</p>
    <label>Çalışma başarımlarımı kimler görebilir?<select value={draft.studyVisibility} onChange={e=>update('studyVisibility',e.target.value)}><option value="private">Yalnızca ben</option><option value="friends">Arkadaşlarım</option><option value="community">Topluluktaki öğrenciler</option></select></label>
    <label className="community-check"><input type="checkbox" checked={draft.compareWithFriends} onChange={e=>update('compareWithFriends',e.target.checked)}/><span>Son 7 ve 30 günlük çalışma ve soru toplamlarımı arkadaşlarımla paylaş</span></label>
    <ErrorMessage message={action.error}/>
    <Button type="submit" loading={action.busy} disabled={!status.writeEnabled}>Kaydet</Button><Button variant="secondary" onClick={onClose}>Vazgeç</Button>
  </form>
}

function OwnProfile({ status,refresh,onOpen,summary,onChanged }) {
  const {profile,user}=useAuth()
  const [studyStats,setStudyStats]=useState(null)
  const [studyVersion,setStudyVersion]=useState(0)
  useEffect(()=>{
    if(!user?.id)return
    const controller=new AbortController()
    setStudyStats(null)
    readStudentStudyRecords(user.id,controller.signal).then(data=>{
      if(!controller.signal.aborted)setStudyStats({account:user.id,achievements:buildStudyAchievements(data)})
    }).catch(()=>{if(!controller.signal.aborted)setStudyStats({account:user.id,error:true})})
    return()=>controller.abort()
  },[user?.id,studyVersion])
  const settings=useResource('community_social_read',{p_kind:'settings'},status.socialEnabled)
  const blocks=useResource('community_block_list')
  const solutions=useResource('community_own_solutions')
  const questions=useResource('community_read',{p_kind:'mine',p_limit:15})
  const saved=useResource('community_read',{p_kind:'saved',p_limit:15})
  const [modal,setModal]=useState(null)
  const close=useCallback(()=>setModal(null),[])
  const action=useAction()
  return <>
    <header className="cd-page-title"><div><h1>Profil</h1><p>Kişisel çalışma ve topluluk katkıların</p></div></header>
    <CommunityProfileHero avatar={<span className="cd-avatar large" data-subject="Matematik">{status.username.slice(0,2).toUpperCase()}</span>} name={profile?.full_name||'Profilim'} username={'@'+status.username} subtitle={gradeName(status.grade)} stats={summary.data} earnedPoints={summary.data?.earnedPoints||0} pointBalance={summary.data?.pointBalance} identityAction={status.socialEnabled&&settings.data&&<button type="button" className="cd-secondary cd-edit-profile" disabled={!status.writeEnabled} onClick={()=>setModal({type:'settings',data:settings.data})}>Düzenle</button>} socialActions={<div className="cd-profile-social-actions">{status.socialEnabled&&<><Link className="cd-secondary" to="/anasayfa?bolum=arkadaslar"><UsersRound size={19}/>Arkadaşlar</Link><Link className="cd-secondary" to="/anasayfa?bolum=mesajlar"><MessageCircle size={19}/>Mesajlar</Link></>}<Link className="cd-secondary" to="/profil"><UserRound size={19}/>Hesap ayarları</Link></div>}/>
    <State resource={summary} empty="Henüz katkı yok.">{data=><CommunityBadgeShelf stats={data} earnedPoints={data.earnedPoints||0} own/>}</State>
    <ProfileHistory own entries={solutions} questions={questions} saved={saved} onOpen={onOpen} status={status} onWithdraw={id=>setModal({type:'withdraw',id})}/>
    <section className="cd-section"><h2>Çalışma rozetlerim</h2>{!studyStats||studyStats.account!==user?.id?<p role="status">Rozetlerin hazırlanıyor…</p>:studyStats?.error?<><p>Çalışma rozetlerin yüklenemedi.</p><Button variant="secondary" onClick={()=>setStudyVersion(value=>value+1)}>Yeniden dene</Button></>:<StudyBadgeCollection stats={studyStats.achievements}/>}</section>

    {status.socialEnabled&&<State resource={settings} empty="Profil ayarları bulunamadı.">{data=><section className="cd-section"><div className="community-detail-heading"><h2>Gizlilik ayarları</h2><Button variant="secondary" disabled={!status.writeEnabled} onClick={()=>setModal({type:'settings',data})}>Düzenle</Button></div><p>{data.discoverable?'Kullanıcı adın aramada görünür.':'Kullanıcı adı aramasında gizlisin.'}</p><p>Puan sıralamasında {data.discoverable&&data.visibility==='community'?'görünebilirsin.':'yalnızca kendi sıranı görebilirsin.'}</p><p>Çalışma karşılaştırması {data.compareWithFriends?'açık':'gizli'}.</p></section>}</State>}
    {status.socialEnabled&&<Comparison/>}
    <section className="cd-section"><h2>Engellenen öğrenciler</h2><State resource={blocks} empty="Engellediğin öğrenci yok.">{rows=>rows.map(row=><div key={row.id} className="community-detail-heading"><p>{row.label}</p><Button variant="secondary" size="sm" disabled={!status.writeEnabled||action.busy} onClick={()=>action.run(()=>communityRpc('community_unblock_id',{p_id:row.id}),()=>{blocks.refresh();onChanged()})}>Engeli kaldır</Button></div>)}</State></section>
    <section className="cd-section"><h2>Katılım</h2><p>Katılımını duraklatabilir, topluluk profilini gizleyebilirsin.</p><Button variant="secondary" onClick={()=>setModal({type:'leave'})}>Topluluktan ayrıl</Button></section>
    <ErrorMessage message={action.error}/>
    <Modal community open={Boolean(modal)} onClose={close} title={modal?.type==='settings'?'Topluluk gizlilik ayarları':modal?.type==='withdraw'?'Çözümü geri çek':'Topluluktan ayrıl'}>
      {modal?.type==='settings'&&<ProfileSettings settings={modal.data} status={status} onClose={close} onSaved={()=>{close();settings.refresh();onChanged();refresh()}}/>}
      {modal?.type==='withdraw'&&<div className="community-confirm"><p>Çözümün topluluk görünümünden kaldırılacak.</p><Button variant="danger" loading={action.busy} onClick={()=>action.run(()=>communityRpc('community_withdraw_own_solution',{p_id:modal.id}),()=>{close();solutions.refresh();onChanged()})}>Geri çek</Button><ErrorMessage message={action.error}/><Button variant="secondary" onClick={close}>Vazgeç</Button></div>}
      {modal?.type==='leave'&&<div className="community-confirm"><p>Topluluk erişimin duraklar, içeriklerin diğer üyelerden gizlenir. Kişisel çalışma verilerin hesabında kalır.</p><Button variant="danger" loading={action.busy} onClick={()=>action.run(()=>communityRpc('community_leave'),()=>{close();refresh()})}>Katılımı duraklat</Button><ErrorMessage message={action.error}/><Button variant="secondary" onClick={close}>Vazgeç</Button></div>}
    </Modal>
  </>
}

function ReviewDialog({ item, section, onClose, onDone }) {
  const [decision,setDecision]=useState(section==='members'?(item.status==='active'?'suspended':'active'):section==='messages'?'hidden':item.status==='withdrawn'?'hidden':'published')
  const [reason,setReason]=useState('')
  const [consent,setConsent]=useState(false)
  const action=useAction()
  const options=section==='members'?[['active','Katılımı onayla'],['suspended','Katılımı duraklat']]
    :section==='messages'?[['hidden','Mesajı gizle'],['dismissed','Bildirimi kapat']]
      :[['published','Yayınla / görünür tut'],['hidden','Gizle'],['rejected','Reddet'],...(item.solution_id&&item.status==='published'?[['verify','Akademik olarak doğrula'],['unverify','Akademik doğrulamayı kaldır']]:[])]
  function submit(e){
    e.preventDefault()
    const call=section==='members'?()=>communityRpc('community_review_member',{p_alias:item.username,p_decision:decision,p_reason:reason,p_consent:consent})
      :section==='messages'?()=>communityRpc('community_review_message',{p_id:item.id,p_decision:decision,p_reason:reason})
        :()=>communityRpc('community_review_content',{p_question:item.question_id,p_solution:item.solution_id,p_decision:decision,p_reason:reason})
    action.run(call,onDone)
  }
  return <form className="cd-form community-inline-form" onSubmit={submit}>
    <label>Karar<select value={decision} onChange={e=>setDecision(e.target.value)}>{options.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label>
    {section==='members'&&decision==='active'&&<label className="community-check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>Öğrencinin katılım koşullarını, yaşına uygun izni ve gerektiğinde veli onayını doğruladım.</span></label>}
    <label>İnceleme gerekçesi<textarea value={reason} onChange={e=>setReason(e.target.value)} rows={3} maxLength={1000} required/></label>
    <ErrorMessage message={action.error}/>
    <Button loading={action.busy} type="submit" disabled={!reason.trim()||(section==='members'&&decision==='active'&&!consent)}>Kararı kaydet</Button>
    <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
  </form>
}

function Moderation({ status }) {
  const [section,setSection]=useState('members')
  const queue=useResource('community_review_queue',{p_kind:section},status.moderator)
  const [review,setReview]=useState(null)
  const close=useCallback(()=>setReview(null),[])
  if(!status.moderator)return <section className="cd-section"><h1>Topluluk</h1><p>Topluluk moderasyonu ayrı yetki gerektirir.</p><Button as={Link} to="/ogretmen" variant="secondary">Öğretmen alanına dön</Button></section>
  return <>
    <header className="cd-page-title"><div><h1>Topluluk moderasyonu</h1><p>Katılım, yayın ve bildirim incelemesi</p></div><Button variant="secondary" icon={RefreshCw} onClick={queue.refresh}>Yenile</Button></header>
    <MediaAvailability enabled={status.mediaEnabled}/>
    <Segments items={[[ 'members','Katılım'],['content','İçerik kuyruğu'],['published','Yayınlananlar'],['messages','Mesaj bildirimleri']]} selected={section} onSelect={setSection} label="Moderasyon kuyrukları"/>
    <State resource={queue} empty="Bu kuyrukta inceleme bekleyen kayıt yok.">{items=><div className="cd-feed">{items.map((item,index)=><article className="cd-section community-review-card" key={item.username||item.solution_id||item.question_id||item.id||index}>
      {section==='members'?<>
        <div className="community-detail-heading"><h2>@{item.username}</h2><span className="cd-state">{item.status==='pending'?'İncelemede':item.status==='active'?'Aktif':item.left_at?'Katılımı sonlandırdı':'Duraklatıldı'}</span></div>
        <p>{item.name} · {gradeName(item.grade)}</p><small>{formatted(item.requested_at)}</small>
      </>:section==='messages'?<>
        <div className="community-detail-heading"><h2>Bildirilen mesaj</h2><span className="cd-state">{REASONS[item.reason]}</span></div>
        <p>Gönderen @{item.author}</p><p className="community-review-text">{item.text}</p><small>{formatted(item.created_at)}</small>
      </>:<>
        <div className="community-detail-heading"><h2>{item.solution_id?'Çözüm':'Soru'} · @{item.author}</h2><span className="cd-state">{STATES[item.status]}</span></div>
        <p>{item.subject} · {item.topic}</p>
        {item.question_text&&<div className="community-review-context"><strong>Soru</strong><p>{item.question_text}</p>{item.question_media_ready&&<CommunityPhoto questionId={item.question_id}/>}</div>}
        <p className="community-review-text">{item.text}</p>{item.caption&&<p>{item.caption}</p>}
        {item.media_ready&&<CommunityPhoto questionId={item.question_id} solutionId={item.solution_id}/>}
        {item.expects_media&&!item.media_ready&&<p className="community-live-error">Görsel yüklemesi tamamlanmadı.</p>}
        {!!item.reasons?.length&&<p className="community-live-error">Bildirim: {item.reasons.map(value=>REASONS[value]).join(', ')}</p>}
      </>}
      <Button disabled={Boolean(section==='members'&&item.left_at)} onClick={()=>setReview(item)}>{section==='members'?'Katılımı incele':'İncele'}</Button>
    </article>)}</div>}</State>
    <Modal community title="Moderasyon kararı" open={!!review} onClose={close}>{review&&<ReviewDialog key={review.username||review.solution_id||review.question_id||review.id} item={review} section={section} onClose={close} onDone={()=>{close();queue.refresh()}}/>}</Modal>
  </>
}

const COMMUNITY_VIEWS = { profil:'profile', arkadaslar:'friends', mesajlar:'inbox', kayitli:'saved', paylasimlar:'mine' }
const VIEW_QUERY = Object.fromEntries(Object.entries(COMMUNITY_VIEWS).map(([key,value])=>[value,key]))

function ActiveCommunity({ status,refreshStatus,summary,refreshPoints,onRank }) {
  const { user }=useAuth()
  const { key:locationKey }=useLocation()
  const [params,setParams]=useSearchParams()
  const requestedView = COMMUNITY_VIEWS[params.get('bolum')] || 'feed'
  const view = !status.socialEnabled&&['friends','inbox'].includes(requestedView) ? 'profile' : requestedView
  const [detail,setDetail]=useState(null)
  const [peer,setPeer]=useState(null)
  const [detailOrigin,setDetailOrigin]=useState(null)
  const [thread,setThread]=useState(null)
  const [source,setSource]=useState(null)
  const [sourceError,setSourceError]=useState('')
  const [version,setVersion]=useState(0)
  const [notice,setNotice]=useState('')
  const feedPosition=useRef(null)
  const catalog=useResource('community_catalog')
  const requestedSource=params.get('kaynak')
  const composeRequested=params.get('paylas')==='1'
  const closeCompose=useCallback(()=>{
    setParams(previous=>{const next=new URLSearchParams(previous);next.delete('paylas');next.delete('kaynak');if(next.get('bolum')==='paylas')next.delete('bolum');return next},{replace:true})
  },[setParams])
  const changed=()=>{setVersion(v=>v+1);refreshPoints()}
  const feedView = ['feed','mine','saved'].includes(view)
  const showFeed = feedView && !thread && !peer && !detailOrigin
  const open=(id,trigger)=>{
    feedPosition.current = showFeed ? { top:window.scrollY, trigger } : null
    setDetailOrigin(peer)
    setDetail(id)
    setPeer(null)
    setThread(null)
  }
  const closeDetail=()=>{
    const previous = feedPosition.current
    feedPosition.current = null
    setDetail(null)
    setPeer(detailOrigin)
    setDetailOrigin(null)
    if (previous) requestAnimationFrame(() => {
      window.scrollTo({ top:previous.top, behavior:'instant' })
      previous.trigger?.focus({ preventScroll:true })
    })
  }
  const onProfile=(name)=>{setPeer(name);setDetail(null);setThread(null);window.scrollTo({top:0})}
  const onMessage=(name)=>{setThread(name);setPeer(null);window.scrollTo({top:0})}
  const changeView=(next)=>{setParams(VIEW_QUERY[next]?{bolum:VIEW_QUERY[next]}:{});setDetail(null);setPeer(null);setThread(null);setNotice('');window.scrollTo({top:0})}
  useEffect(()=>{setDetail(null);setPeer(status.socialEnabled?params.get('uye'):null);setThread(null);setDetailOrigin(null);window.scrollTo({top:0})},[locationKey,status.socialEnabled])
  useEffect(()=>{
    if(!composeRequested||!status.writeEnabled)return
    let current=true
    async function prepare(){
      setSourceError('')
      setSource(null)
      if(requestedSource){
        const {data,error}=await supabase.from('questions').select('id,content,subject,topic,origin,image_url,image_path').eq('id',requestedSource).eq('student_id',user.id).maybeSingle()
        if(!current)return
        if(error||!data||data.origin==='teacher_shared')setSourceError('Kişisel soru kaydı bulunamadı. Dilersen yeni bir soru yazabilirsin.')
        else setSource(data)
      }
      if(current){const next=new URLSearchParams(params);next.delete('paylas');next.delete('kaynak');next.set('bolum','paylas');setParams(next,{replace:true})}
    }
    prepare()
    return()=>{current=false}
  },[composeRequested,requestedSource,status.writeEnabled,user.id,setParams,params.toString()])
  const tabs=[['feed','Akış'],['mine','Paylaşımlarım'],['saved','Kayıtlılar'],...(status.socialEnabled?[['friends','Arkadaşlar'],['inbox','Mesajlar']]:[]),['profile','Profilim']]
  const showComposer = params.get('bolum')==='paylas' && status.writeEnabled
  const openCompose = ()=>{setSource(null);setParams({paylas:'1'})}
  if(showComposer)return <section className="cd-composer-page"><header className="cd-page-title"><button className="cd-icon" type="button" aria-label="Geri dön" onClick={closeCompose}><ArrowLeft size={23}/></button><div><h1>Soru paylaş</h1><p>Sorun yayınlanmadan önce incelenecek.</p></div></header>
    <ErrorMessage message={sourceError}/><State resource={catalog} empty="Konu kataloğu bulunamadı.">{topics=><State resource={summary} empty="Puan bakiyesi bulunamadı.">{points=><Composer catalog={topics} status={status} source={source} pointBalance={points.pointBalance} onClose={closeCompose} onDone={()=>{closeCompose();setSource(null);changeView('mine');changed();setNotice('Sorun inceleme kuyruğuna gönderildi.')}}/>}</State>}</State></section>
  return <>
    {view!=='feed'&&view!=='profile'&&!detail&&!peer&&!thread&&<nav className="community-live-tabs" aria-label="Topluluk gezinme">{tabs.map(([id,label])=><button type="button" key={id} aria-current={view===id?'page':undefined} onClick={()=>changeView(id)}>{label}</button>)}</nav>}
    {notice&&view==='mine'&&<div className="community-status" role="status"><Check size={18}/>{notice}<button aria-label="Bildirimi kapat" onClick={()=>setNotice('')}>×</button></div>}
    {params.get('paylas')==='1'&&!status.writeEnabled&&<p className="community-live-note" role="status">Şu anda topluluğa soru paylaşımı kapalı. Kendi sorunu <Link className="cd-text-button" to="/sorular?ekle=1">kişisel arşivine kaydedebilirsin.</Link></p>}
    {!status.socialEnabled&&['friends','inbox'].includes(requestedView)&&<p className="community-live-note">Arkadaşlık ve mesajlaşma şu anda kullanılamıyor.</p>}
    <ErrorMessage message={sourceError}/>
    {showFeed && <div hidden={Boolean(detail)}>
      <State resource={catalog} empty="Konu kataloğu henüz hazır değil.">{topics=><Feed key={view+':'+(params.get('ara')||'')} kind={view} status={status} catalog={topics} version={version} onOpen={open} onChange={changed} onProfile={onProfile} onCompose={openCompose} initialSearch={params.get('ara')||''} pointBalance={summary.data?.pointBalance} onRank={onRank}/>}</State>
    </div>}
    {thread?<Thread key={thread} alias={thread} status={status} onBack={()=>{setThread(null);changeView('inbox')}}/>
      :peer?<PeerProfile key={peer} alias={peer} status={status} onBack={()=>{setPeer(null);if(params.has('uye'))changeView('friends');refreshPoints()}} onMessage={onMessage} onOpen={open}/>
      :detail?<QuestionDetail key={detail} id={detail} status={status} catalog={catalog.data||[]} onBack={closeDetail} onProfile={onProfile} onChanged={changed}/>
      :feedView?null
        :view==='friends'?<Friends key={(params.get('ara')||'')+':'+params.get('istek')} status={status} onProfile={onProfile} onMessage={onMessage} initialSearch={params.get('ara')||''} requests={params.get('istek')==='1'}/>
          :view==='inbox'?<Inbox onOpen={onMessage}/>
            :<OwnProfile status={status} refresh={refreshStatus} onOpen={open} summary={summary} onChanged={changed}/>}
  </>
}

function CommunityForAccount() {
  const status=useResource('community_pilot_status')
  const { role }=useAuth()
  const [params,setParams]=useSearchParams()
  const [period,setPeriod]=useState('weekly')
  const [rankOpen,setRankOpen]=useState(false)
  const active=role==='student'&&status.data?.status==='active'&&status.data?.readEnabled
  const summary=useResource('community_own_summary',{},active)
  const board=useResource('community_point_board',{p_period:period},active)
  const refreshPoints=()=>{summary.refresh();board.refresh()}
  useEffect(()=>{
    if(!active)return
    const refresh=()=>{if(document.visibilityState==='visible')refreshPoints()}
    window.addEventListener('focus',refresh)
    const timer=setInterval(refresh,60000)
    return()=>{window.removeEventListener('focus',refresh);clearInterval(timer)}
  },[active])
  const rankProps={summary,board,period,onPeriod:setPeriod,onSeeAll:()=>setRankOpen(true),onOwnProfile:()=>{setRankOpen(false);setParams({bolum:'profil'})},onProfile:alias=>{setRankOpen(false);setParams({bolum:'arkadaslar',uye:alias})}}
  if(role==='student'&&params.get('bolum')==='profil'&&!status.loading&&(!status.data||status.data.status!=='active'||!status.data.readEnabled))return <Navigate to="/profil" replace/>
  return <AppShell title={role==='teacher'?'Topluluk moderasyonu':'Öğrenme topluluğu'} showPageIntro={false} width={role==='teacher'?'default':'narrow'} contextContent={active&&<ContributionOverview {...rankProps}/>}>
    <div className={role==='teacher'?'community-design community-moderation community-live':'community-live'}>
      {role==='student'&&(status.loading||status.error||!status.data||status.data.status!=='active'||!status.data.readEnabled)&&<><ExploreHeading/><div className="community-access-links"><Link className="cd-secondary" to="/gunluk-takip">Çalışmalarım</Link><Link className="cd-secondary" to="/profil">Profilim</Link>{params.get('paylas')==='1'&&<Link className="cd-primary" to="/sorular?ekle=1">Kişisel soru kaydet</Link>}</div></>}
      <State resource={status} empty="Topluluk erişimi şu anda kullanılamıyor.">{data=>
        role==='teacher'?<Moderation status={data}/>
          :data.status!=='active'?<Participation status={data} refresh={status.refresh}/>
            :!data.readEnabled?<section className="cd-section"><h1>Topluluk geçici olarak kapalı</h1><Button as={Link} to="/gunluk-takip" variant="secondary">Çalışma alanına dön</Button></section>
              :<ActiveCommunity status={data} refreshStatus={status.refresh} summary={summary} refreshPoints={refreshPoints} onRank={()=>setRankOpen(true)}/>
      }</State>
      {active&&<Modal community open={rankOpen} title="Puanların ve sıralama" onClose={()=>setRankOpen(false)}><ContributionOverview {...rankProps} full/></Modal>}
    </div>
  </AppShell>
}

export default function CommunityLivePage() {
  const { user }=useAuth()
  return <CommunityForAccount key={user?.id}/>
}
