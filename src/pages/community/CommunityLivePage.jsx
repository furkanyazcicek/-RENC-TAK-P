import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, Bookmark, Check, ChevronRight, CircleHelp, Flag, Heart, ImagePlus, LockKeyhole,
  MessageCircle, Plus, RefreshCw, Search, ShieldCheck, ThumbsUp, Trophy, UserRound, UsersRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { AppShell, Button, Modal } from '../../components/ui'
import { supabase } from '../../lib/supabaseClient'
import { hydrateAcademicQuestionMedia } from '../../lib/learning/academicActivity/media'
import { communityRpc, communityWrite, socialRead, socialWrite, communityMediaReady, communityPhotoUrl, prepareCommunityPhoto, uploadCommunityPhoto } from '../../lib/communityClient'
import { PeriodBars } from './CommunityFriendComparison'
import StudyBadgeCollection from '../../components/study/StudyBadgeCollection'
import ImageLightbox from '../../components/ImageLightbox'
import '../../styles/community-live.css'

const PAGE_SIZE = 15
const RULES = 'community-rules@1'
const DATE = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
const STATES = { pending: 'İncelemede', published: 'Yayınlandı', hidden: 'İncelemeye kaldırıldı', rejected: 'Reddedildi', withdrawn: 'Geri çekildi' }
const REASONS = { privacy: 'Kişisel bilgi', abuse: 'Taciz veya zorbalık', spam: 'Spam', copyright: 'Telif hakkı', academic: 'Akademik hata', safety: 'Güvenlik / uygunsuz içerik' }
const num = value => Number(value ?? 0).toLocaleString('tr-TR')
const gradeName = grade => Number(grade) === 13 ? 'Mezun' : grade + '. sınıf'
const formatted = value => value ? DATE.format(new Date(value)) : ''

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

function Segments({ items, selected, onSelect, label }) {
  return <div className="cd-segment community-live-segment" role="group" aria-label={label}>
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
  return <>
    <header className="cd-page-title"><div><h1>Topluluk</h1><p>Birlikte öğren, çözümlerini paylaş.</p></div></header>
    <section className="cd-section community-join">
      <span className="community-join-icon"><UsersRound size={32} strokeWidth={1.5} /></span>
      {status.status === 'pending' ? <>
        <h2>Katılım talebin incelemede</h2>
        <p>@{status.username} kullanıcı adın kaydedildi. Yetkili incelemesinden sonra topluluğu kullanabileceksin.</p>
        <Button variant="secondary" onClick={refresh} icon={RefreshCw}>Durumu yenile</Button>
      </> : status.status === 'suspended' && !status.leftAt ? <>
        <h2>Topluluk erişimin duraklatıldı</h2><p>Katılımının yeniden değerlendirilmesi için DRKOÇ yönetimine başvurabilirsin.</p>
      </> : !status.joinEnabled ? <>
        <h2>Katılım henüz açık değil</h2><p>Topluluk erişimi açıldığında buradan katılım talep edebilirsin.</p>
      </> : <>
        <h2>Öğrenme topluluğuna katıl</h2>
        <p>Mevcut hesabınla katıl. Toplulukta kendine bir takma ad seçebilirsin.</p>
        {!status.emailConfirmed ? <p className="community-live-error">Önce hesabının e-posta doğrulamasını tamamla.</p> : <form className="cd-form community-inline-form"
          onSubmit={event => { event.preventDefault(); action.run(() => communityRpc('community_join', { p_alias: alias.trim().toLowerCase(), p_grade: Number(grade), p_rules: RULES }), refresh) }}>
          <label>Kullanıcı adı<input value={alias} onChange={e => setAlias(e.target.value.toLowerCase())} minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" autoComplete="off" required placeholder="ornek_takma_ad" /></label>
          <label>Sınıf<select value={grade} onChange={e => setGrade(e.target.value)} required><option value="">Sınıfını seç</option>{Array.from({length:9}, (_,i)=>i+5).map(g => <option key={g} value={g}>{gradeName(g)}</option>)}</select></label>
          <div className="community-rules">
            <h3>Katılım kuralları ve gizlilik</h3>
            <ul>
              <li>Gerçek adını, okulunu, telefonunu, e-postanı, konumunu ve sosyal medya adresini paylaşma.</li>
              <li>Sorular ve çözümler yayın öncesinde yetkili tarafından incelenir. Anonim paylaşım seçilebilir.</li>
              <li>Çalışma başarımları ve arkadaş kıyaslamaları kendi izinlerine bağlıdır. Öğretmen ve veliye ait kişisel kayıtlar özel kalır.</li>
              <li>Arkadaşlık karşılıklı kabul gerektirir. Bildirilen mesajlar yetkili tarafından incelenebilir. İstediğin zaman engelleyebilir ve katılımını duraklatabilirsin.</li>
              <li>Katılım ve gerektiğinde veli izni yetkili incelemesinde doğrulanır. Kurallara aykırı içerik gizlenebilir.</li>
            </ul>
            <Link to="/gizlilik" className="cd-text-button">Gizlilik politikası</Link>
          </div>
          <label className="community-check"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} required /><span>Kuralları okudum, topluluğa katılmayı istiyorum.</span></label>
          <ErrorMessage message={action.error} />
          <Button type="submit" loading={action.busy} disabled={!accepted} fullWidth>Katılım talebi gönder</Button>
        </form>}
      </>}
    </section>
    <MediaAvailability enabled={status.mediaEnabled&&status.emailConfirmed}/>
    <Button as={Link} to="/anasayfa" variant="secondary">Çalışma alanına dön</Button>
  </>
}

function CommunityPhoto({ questionId, solutionId, label = 'Soru görseli' }) {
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
  return <div ref={ref} className="community-photo">
    {url && !error ? <button className="cd-media" type="button" onClick={async () => {
      try { setUrl(await communityPhotoUrl(questionId, solutionId)); setZoom(true) } catch (e) { setError(e.message) }
    }} aria-label={label + ' büyüt'}><img src={url} alt={label} loading="lazy" onError={() => setError('Görsel yüklenemedi.')} /></button>
      : error ? <div className="community-live-note"><ErrorMessage message={error} /><button className="cd-secondary" onClick={() => { setError(''); setRetry(v => v+1) }}>Tekrar dene</button></div>
        : <div className="community-photo-placeholder" role="status">Görsel hazırlanıyor…</div>}
    {zoom && url && <ImageLightbox items={[{src:url,label}]} index={0} onClose={() => setZoom(false)} />}
  </div>
}

function PhotoPicker({ photo, onPhoto, disabled }) {
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
  return <div className="community-photo-picker">
    <label className="community-file-label"><ImagePlus size={20} aria-hidden="true" />
      {processing ? 'Fotoğraf hazırlanıyor…' : photo ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || processing}
        onChange={async event => {
          const file = event.target.files?.[0]
          if (!file) return
          setProcessing(true); setError('')
          try { onPhoto(await prepareCommunityPhoto(file)) } catch (e) { setError(e.message) } finally { setProcessing(false); event.target.value='' }
        }} />
    </label>
    <ErrorMessage message={error} />
    {photo && <div><img src={'data:image/jpeg;base64,'+photo} alt="Yüklenecek soru fotoğrafı" /><button type="button" className="cd-secondary" onClick={() => onPhoto(null)}>Fotoğrafı kaldır</button></div>}
  </div>
}

function Composer({ catalog, status, questionId, solutionId, source, onDone, onClose }) {
  const attachOnly = Boolean(questionId && solutionId === 'question') || Boolean(solutionId && solutionId !== 'question')
  const solution = Boolean(questionId && !attachOnly)
  const [body, setBody] = useState(source?.content || '')
  const [caption, setCaption] = useState('')
  const [anonymous, setAnonymous] = useState(true)
  const [difficulty, setDifficulty] = useState('Belirtilmemiş')
  const [photo, setPhoto] = useState(null)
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
  const readyToSubmit = attachOnly ? photo : body.trim() && (solution || topicId)
  function submit(event) {
    event.preventDefault()
    action.run(async () => {
      let id = createdId
      const payload = solution
        ? { questionId, text: body.trim(), anonymous, hasMedia: Boolean(photo) }
        : { question: body.trim(), caption: caption.trim(), topicId, anonymous, difficulty, hasMedia: Boolean(photo) }
      if (!id) {
        const next = JSON.stringify(payload)
        if (fingerprint.current && fingerprint.current !== next) request.current = crypto.randomUUID()
        fingerprint.current = next
        const result = await communityWrite(solution ? 'create_solution' : 'create_question', payload, request.current)
        id = result.id
        setCreatedId(id)
      }
      if (photo) await uploadCommunityPhoto(solution || attachOnly ? questionId : id, solution ? id : attachOnly && solutionId !== 'question' ? id : null, photo)
      return id
    }, onDone)
  }
  return <form className="cd-form community-inline-form" onSubmit={submit}>
    {source && <p className="community-live-note">Kişisel arşivinden seçtiğin soru metni burada. Paylaşacağın içeriği kontrol et. Öğretmen yanıtı ve dosyaları ayrıca izin verilmeden aktarılmaz.</p>}
    {!attachOnly && !solution && <>
      <label>Sınav / düzey<select value={context} disabled={!!createdId} onChange={e=>{setContext(e.target.value);setSubject('');setTopicId('')}}>{contexts.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Ders<select value={subject} disabled={!!createdId} required onChange={e=>{setSubject(e.target.value);setTopicId('')}}><option value="">Ders seç</option>{subjects.map(item=><option key={item}>{item}</option>)}</select></label>
      <label>Konu<select value={topicId} disabled={!!createdId} required onChange={e=>setTopicId(e.target.value)}><option value="">Konu seç</option>{topics.map(item=><option key={item.id} value={item.id}>{item.topic}</option>)}</select></label>
      <label>Zorluk<select value={difficulty} disabled={!!createdId} onChange={e=>setDifficulty(e.target.value)}>{['Belirtilmemiş','Kolay','Orta','Zor'].map(item=><option key={item}>{item}</option>)}</select></label>
    </>}
    {!attachOnly && <label>{solution ? 'Çözüm açıklaman' : 'Sorunun metni veya kısa açıklaması'}<textarea required rows={5} value={body} maxLength={solution ? 3000 : 2000} disabled={!!createdId} onChange={e=>setBody(e.target.value)} placeholder={solution ? 'Çözüm adımlarını açıkla…' : 'Sorunu yaz veya fotoğrafını kısaca açıkla…'} /></label>}
    {!attachOnly && !solution && <label>Not (isteğe bağlı)<textarea rows={2} maxLength={1000} value={caption} disabled={!!createdId} onChange={e=>setCaption(e.target.value)} placeholder="Nerede takıldın?" /></label>}
    {status.mediaEnabled && <PhotoPicker photo={photo} onPhoto={setPhoto} disabled={action.busy || (createdId && !attachOnly)} />}
    {status.mediaEnabled && !createdId && !photo && (source?.image_url||source?.image_path) &&
      <Button variant="secondary" icon={ImagePlus} loading={originalPhoto.busy} onClick={()=>originalPhoto.run(async()=>{
        const [record]=await hydrateAcademicQuestionMedia([source])
        if(!record.image_url)throw new Error('Kişisel görsel açılamadı.')
        const response=await fetch(record.image_url,{cache:'no-store'})
        if(!response.ok)throw new Error('Kişisel görsel açılamadı.')
        return prepareCommunityPhoto(await response.blob())
      },setPhoto)}>Kişisel sorumdaki görseli ekle</Button>}
    <ErrorMessage message={originalPhoto.error}/>
    {!attachOnly && <label className="community-check"><input type="checkbox" checked={anonymous} disabled={!!createdId} onChange={e=>setAnonymous(e.target.checked)} /><span>Anonim paylaş</span></label>}
    <p className="community-live-note"><ShieldCheck size={17} /> İçerik yayın öncesi incelemeye alınır. Fotoğrafta yüz, ad, okul ve iletişim bilgisi bulunmamalı.</p>
    {createdId && !attachOnly && <p className="community-live-note">Metin kaydedildi. Görsel yüklemesi tamamlanınca incelemeye hazır olacak.</p>}
    <ErrorMessage message={action.error} />
    <Button type="submit" disabled={!readyToSubmit} loading={action.busy} fullWidth>{attachOnly ? 'Görseli yükle' : createdId ? 'Yüklemeyi yeniden dene' : 'İncelemeye gönder'}</Button>
    <Button variant="secondary" onClick={onClose} disabled={action.busy}>Vazgeç</Button>
  </form>
}

function Author({ post, onProfile }) {
  return <div className="cd-author-identity">
    <span className="cd-avatar" aria-hidden="true">{post.anonymous ? <UserRound size={22} /> : post.author.slice(0,2).toUpperCase()}</span>
    <span className="cd-post-author">
      {post.anonymous || post.own ? <strong>{post.anonymous ? 'Anonim öğrenci' : '@'+post.author}{post.own ? ' · Sen' : ''}</strong>
        : <button className="community-author-link" onClick={() => onProfile(post.author)}>@{post.author}</button>}
      <span>{[post.grade && gradeName(post.grade),post.difficulty!=='Belirtilmemiş' && post.difficulty,formatted(post.createdAt)].filter(Boolean).join(' · ')}</span>
    </span>
  </div>
}

function PostCard({ post, onOpen, onChange, onProfile, readOnly = false, detail = false }) {
  const action = useAction()
  const published = post.status === 'published'
  const operate = (name, payload) => action.run(() => communityWrite(name, { questionId: post.id, ...payload }), onChange)
  return <article className="cd-post community-live-post">
    <div className="cd-post-head"><Author post={post} onProfile={onProfile} /><span className="cd-state" data-tone={post.solved?'solved':'waiting'}>{published ? post.solved ? 'Çözüldü' : post.solutionCount ? 'Çözüm önerildi' : 'Çözüm bekliyor' : STATES[post.status]}</span></div>
    <div className="cd-topic-row">{detail?<span className="cd-topic-link">{post.subject} / {post.topic}</span>:<button type="button" className="cd-topic-link" onClick={()=>onOpen(post.id)}>{post.subject}<span> / </span>{post.topic}</button>}</div>
    {post.hasMedia && <CommunityPhoto questionId={post.id} />}
    <div className={post.hasMedia ? 'community-photo-description' : 'cd-question-paper'}><p>{post.question}</p></div>
    <div className="cd-post-body">
      {post.caption && <p className="cd-caption">{post.caption}</p>}
      {published && <div className="cd-actions">
        <button type="button" className={'cd-action '+(post.liked?'is-liked':'')} aria-label={post.liked?'Beğeniyi geri al':'Soruyu beğen'} aria-pressed={post.liked} disabled={post.own||action.busy||readOnly} onClick={()=>operate('like',{enabled:!post.liked})}><Heart size={23} fill={post.liked?'currentColor':'none'} /><span>{num(post.likes)}</span></button>
        {detail?<span className="cd-action"><MessageCircle size={23}/>{num(post.solutionCount)} çözüm</span>:<button type="button" className="cd-action" onClick={()=>onOpen(post.id)}><MessageCircle size={23} /><span>{num(post.solutionCount)} çözüm</span></button>}
        <button type="button" className="cd-action cd-bookmark" aria-label={post.saved?'Kaydı kaldır':'Soruyu kaydet'} aria-pressed={post.saved} disabled={action.busy||readOnly} onClick={()=>operate('save',{enabled:!post.saved})}><Bookmark size={23} fill={post.saved?'currentColor':'none'} /></button>
      </div>}
      <ErrorMessage message={action.error} />
      {!detail&&<button className="cd-post-link" type="button" onClick={()=>onOpen(post.id)}>{published ? 'Soruyu ve çözümleri aç' : 'Gönderiyi incele'}<ChevronRight size={17}/></button>}
    </div>
  </article>
}

function Feed({ kind, status, catalog, version, onOpen, onChange, onProfile, onCompose }) {
  const [sort, setSort] = useState('newest')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [grade, setGrade] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [rows, setRows] = useState([])
  const [cursor, setCursor] = useState(null)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const filters = useMemo(()=>({p_subject:subject||null,p_topic:topic||null,p_grade:grade?Number(grade):null,p_difficulty:difficulty||null,p_sort:sort,p_search:query||null}),[subject,topic,grade,difficulty,sort,query])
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
      <form className="cd-social-search" role="search" onSubmit={e=>{e.preventDefault();setQuery(search.trim())}}><Search size={18}/><input aria-label="Toplulukta soru ara" maxLength={80} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ders, konu veya soru ara"/><button className="cd-secondary" type="submit">Ara</button></form>
      <Segments items={[[ 'newest','En yeni'],['unsolved','Çözülmemiş'],['popular','Popüler · 7 gün']]} selected={sort} onSelect={setSort} label="Soru sıralaması"/>
      <div className="community-feed-chip-row">
        <button className="cd-secondary" type="button" aria-expanded={filterOpen} onClick={()=>setFilterOpen(v=>!v)}>Filtreler{[subject,topic,grade,difficulty].filter(Boolean).length?' · '+[subject,topic,grade,difficulty].filter(Boolean).length:''}</button>
        <button className="cd-secondary" type="button" aria-pressed={grade===String(status.grade)} onClick={()=>setGrade(grade===String(status.grade)?'':String(status.grade))}>Sınıfıma uygun</button>
        <button className="cd-secondary" type="button" onClick={()=>load()}>Yenile</button>
      </div>
      {filterOpen && <div className="cd-form community-inline-form">
        <label>Ders<select value={subject} onChange={e=>{setSubject(e.target.value);setTopic('')}}><option value="">Tüm dersler</option>{[...new Set(catalog.map(row=>row.subject))].map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Konu<select value={topic} disabled={!subject} onChange={e=>setTopic(e.target.value)}><option value="">Tüm konular</option>{catalog.filter(row=>row.subject===subject).map(row=><option value={row.id} key={row.id}>{row.topic} · {row.context}</option>)}</select></label>
        <label>Sınıf<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="">Tümü</option>{Array.from({length:9},(_,i)=>i+5).map(g=><option value={g} key={g}>{gradeName(g)}</option>)}</select></label>
        <label>Zorluk<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">Tümü</option>{['Kolay','Orta','Zor','Belirtilmemiş'].map(d=><option key={d}>{d}</option>)}</select></label>
      </div>}
    </div>}
    <ErrorMessage message={error}/>
    {error && <Button variant="secondary" onClick={()=>load(cursor && rows.length ? cursor : null)}>Yeniden dene</Button>}
    <div className="cd-feed">{rows.map(post=><PostCard key={post.id} post={post} onOpen={onOpen} onChange={onChange} onProfile={onProfile} readOnly={!status.writeEnabled}/>)}</div>
    {loading && <p role="status" className="community-live-note">Sorular yükleniyor…</p>}
    {!loading&&!error&&!rows.length&&<section className="cd-empty"><CircleHelp size={35}/><h2>{kind==='feed'?'Henüz yayınlanan soru yok':kind==='mine'?'Henüz paylaşımın yok':'Henüz kaydettiğin topluluk sorusu yok'}</h2>{kind!=='saved'&&status.writeEnabled&&<Button onClick={onCompose}>Soru paylaş</Button>}</section>}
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
  const close = useCallback(()=>setModal(null),[])
  const changed = ()=>{resource.refresh();onChanged()}
  function perform(name, payload, after=changed) {
    action.run(()=>communityWrite(name,{questionId:id,...payload}),after)
  }
  return <>
    <Button variant="ghost" icon={ArrowLeft} onClick={onBack}>Sorulara dön</Button>
    <State resource={resource} empty="Bu soru artık görünür değil.">{post=><>
      <PostCard detail post={post} onOpen={()=>{}} onChange={changed} onProfile={onProfile} readOnly={!status.writeEnabled}/>
      {status.writeEnabled && <div className="community-feed-chip-row">
        {post.own && post.status!=='withdrawn' && <Button variant="secondary" onClick={()=>setModal({type:'withdraw'})}>Paylaşımı geri çek</Button>}
        {post.own && post.status==='pending' && post.expectsMedia && !post.hasMedia && status.mediaEnabled &&
          <Button variant="secondary" icon={ImagePlus} onClick={()=>setModal({type:'attach',solutionId:'question'})}>Eksik fotoğrafı yükle</Button>}
        {!post.own && post.status==='published' && <>
          <Button variant="secondary" icon={Flag} onClick={()=>setModal({type:'report'})}>Bildir</Button>
          <Button variant="secondary" onClick={()=>setModal({type:'block'})}>Öğrenciyi engelle</Button>
        </>}
      </div>}
      <div className="community-detail-heading"><h2>Çözümler</h2>{status.writeEnabled&&post.status==='published'&&!post.solutions?.some(s=>s.own)&&<Button icon={Plus} onClick={()=>setModal({type:'solve'})}>Çözüm ekle</Button>}</div>
      {!post.solutions?.length && <p className="community-live-note">Henüz yayınlanmış çözüm yok.</p>}
      {post.solutions?.map(s=><article className="cd-solution community-live-solution" key={s.id}>
        <div className="community-detail-heading"><Author post={s} onProfile={onProfile}/><span className="cd-state" data-tone={s.best?'solved':'waiting'}>{s.best?'En iyi çözüm':s.status==='published'?'Topluluk çözümü':STATES[s.status]}</span></div>
        {s.verified && <p className="community-verified"><ShieldCheck size={16}/> Akademik olarak doğrulandı</p>}
        {s.hasMedia&&<CommunityPhoto questionId={id} solutionId={s.id} label="Çözüm görseli"/>}
        <p className="community-solution-text">{s.text}</p>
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
      <ErrorMessage message={action.error}/>
      <Modal open={Boolean(modal)} onClose={close} title={modal?.type==='report'?'İçeriği bildir':modal?.type==='solve'?'Çözüm paylaş':modal?.type==='attach'?'Fotoğraf yükle':modal?.type==='block'?'Öğrenciyi engelle':'İçeriği geri çek'}>
        {modal?.type==='report'&&<ReportForm onReport={reason=>communityWrite('report',{questionId:id,solutionId:modal.solutionId,reason})} onClose={()=>{close();changed()}}/>}
        {modal?.type==='solve'&&<Composer catalog={catalog} status={status} questionId={id} onDone={()=>{close();changed()}} onClose={close}/>}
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
  </>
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

function Friends({ status, onProfile, onMessage }) {
  const [tab,setTab]=useState('directory')
  const [search,setSearch]=useState('')
  const [query,setQuery]=useState('')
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

function ContributionSummary({ stats }) {
  return <section className="cd-section">
    <div className="community-xp"><Trophy size={27}/><strong>{num(stats.xp)} XP</strong></div>
    <div className="community-stats-grid">{[['Soru',stats.questions],['Çözüm',stats.solutions],['Faydalı oy',stats.helpful],['En iyi çözüm',stats.best]].map(([name,value])=><div key={name}><strong>{num(value)}</strong><small>{name}</small></div>)}</div>
    <p className="community-live-note">Yayınlanan katkılar ve geçerli oylar üzerinden hesaplanır.</p>
  </section>
}

function PeerProfile({ alias, status, onBack, onMessage }) {
  const resource=useResource('community_social_read',{p_kind:'profile',p_alias:alias})
  const action=useAction()
  const [block,setBlock]=useState(false)
  return <><Button icon={ArrowLeft} variant="ghost" onClick={onBack}>Geri dön</Button>
    <State resource={resource} empty="Bu profil görünür değil.">{person=><>
      <header className="cd-page-title"><span className="cd-avatar cd-member-avatar large">{person.username.slice(0,2).toUpperCase()}</span><div><h1>@{person.username}</h1><p>Öğrenme topluluğu</p></div></header>
      <RelationshipButtons person={person} onMessage={onMessage} onAction={(username,name)=>action.run(()=>socialWrite(name,{username}),resource.refresh)} readOnly={!status.writeEnabled||action.busy}/>
      <ErrorMessage message={action.error}/>
      {person.stats?<ContributionSummary stats={person.stats}/>:<p className="community-live-note"><LockKeyhole size={18}/> Katkı başarımları gizli.</p>}
      {person.studyStats && <section className="cd-section"><h2>Çalışma başarımları</h2><div className="community-stats-grid"><div><strong>{num(person.studyStats.currentStreak)}</strong><small>Günlük seri</small></div><div><strong>{num(person.studyStats.longestStreak)}</strong><small>En uzun seri</small></div><div><strong>{num(person.studyStats.totalQuestions)}</strong><small>Toplam soru</small></div></div><StudyBadgeCollection stats={person.studyStats} own={false}/></section>}
      {person.relationship==='friend'&&<Comparison alias={person.username}/>}
      {status.writeEnabled&&<Button variant="secondary" onClick={()=>setBlock(true)}>Öğrenciyi engelle</Button>}
      <Modal title="Öğrenciyi engelle" open={block} onClose={()=>setBlock(false)}><div className="community-confirm"><p>Topluluk ve mesaj bağlantınız kesilecek.</p><Button variant="danger" loading={action.busy} onClick={()=>action.run(()=>socialWrite('block',{username:person.username}),onBack)}>Engelle</Button><ErrorMessage message={action.error}/><Button variant="secondary" onClick={()=>setBlock(false)}>Vazgeç</Button></div></Modal>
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
    <Modal open={Boolean(report)} onClose={()=>setReport(null)} title="Mesajı bildir"><ReportForm message onReport={reason=>socialWrite('report_message',{messageId:report,reason})} onClose={()=>setReport(null)}/></Modal>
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
    <label>Çalışma başarımlarımı kimler görebilir?<select value={draft.studyVisibility} onChange={e=>update('studyVisibility',e.target.value)}><option value="private">Yalnızca ben</option><option value="friends">Arkadaşlarım</option><option value="community">Topluluktaki öğrenciler</option></select></label>
    <label className="community-check"><input type="checkbox" checked={draft.compareWithFriends} onChange={e=>update('compareWithFriends',e.target.checked)}/><span>Son 7 ve 30 günlük çalışma ve soru toplamlarımı arkadaşlarımla paylaş</span></label>
    <ErrorMessage message={action.error}/>
    <Button type="submit" loading={action.busy} disabled={!status.writeEnabled}>Kaydet</Button><Button variant="secondary" onClick={onClose}>Vazgeç</Button>
  </form>
}

function OwnProfile({ status,refresh,onOpen }) {
  const summary=useResource('community_own_summary')
  const settings=useResource('community_social_read',{p_kind:'settings'},status.socialEnabled)
  const blocks=useResource('community_block_list')
  const solutions=useResource('community_own_solutions')
  const [modal,setModal]=useState(null)
  const close=useCallback(()=>setModal(null),[])
  const action=useAction()
  return <>
    <header className="cd-page-title"><span className="cd-avatar cd-member-avatar large">{status.username.slice(0,2).toUpperCase()}</span><div><h1>@{status.username}</h1><p>{gradeName(status.grade)} · Topluluk profilim</p></div></header>
    <State resource={summary} empty="Henüz katkı yok.">{data=><ContributionSummary stats={data}/>}</State>
    {status.socialEnabled&&<State resource={settings} empty="Profil ayarları bulunamadı.">{data=><section className="cd-section"><div className="community-detail-heading"><h2>Gizlilik ayarları</h2><Button variant="secondary" disabled={!status.writeEnabled} onClick={()=>setModal({type:'settings',data})}>Düzenle</Button></div><p>{data.discoverable?'Kullanıcı adın aramada görünür.':'Kullanıcı adı aramasında gizlisin.'}</p><p>Çalışma karşılaştırması {data.compareWithFriends?'açık':'gizli'}.</p></section>}</State>}
    {status.socialEnabled&&<Comparison/>}
    <section className="cd-section"><h2>Çözüm geçmişim</h2><State resource={solutions} empty="Henüz çözüm paylaşmadın.">{rows=>rows.map(row=><div className="community-own-solution" key={row.id}><strong>{STATES[row.status]}</strong><p>{row.text}</p><small>{formatted(row.created_at)}</small><div className="community-feed-chip-row">{row.question&&<Button variant="secondary" size="sm" onClick={()=>onOpen(row.question_id)}>Soruyu aç</Button>}{row.status!=='withdrawn'&&status.writeEnabled&&<Button variant="ghost" size="sm" onClick={()=>setModal({type:'withdraw',id:row.id})}>Geri çek</Button>}</div></div>)}</State></section>
    <section className="cd-section"><h2>Engellenen öğrenciler</h2><State resource={blocks} empty="Engellediğin öğrenci yok.">{rows=>rows.map(row=><div key={row.id} className="community-detail-heading"><p>{row.label}</p><Button variant="secondary" size="sm" disabled={!status.writeEnabled||action.busy} onClick={()=>action.run(()=>communityRpc('community_unblock_id',{p_id:row.id}),blocks.refresh)}>Engeli kaldır</Button></div>)}</State></section>
    <section className="cd-section"><h2>Katılım</h2><p>Katılımını duraklatabilir, topluluk profilini gizleyebilirsin.</p><Button variant="secondary" onClick={()=>setModal({type:'leave'})}>Topluluktan ayrıl</Button></section>
    <ErrorMessage message={action.error}/>
    <Modal open={Boolean(modal)} onClose={close} title={modal?.type==='settings'?'Topluluk gizlilik ayarları':modal?.type==='withdraw'?'Çözümü geri çek':'Topluluktan ayrıl'}>
      {modal?.type==='settings'&&<ProfileSettings settings={modal.data} status={status} onClose={close} onSaved={()=>{close();settings.refresh();refresh()}}/>}
      {modal?.type==='withdraw'&&<div className="community-confirm"><p>Çözümün topluluk görünümünden kaldırılacak.</p><Button variant="danger" loading={action.busy} onClick={()=>action.run(()=>communityRpc('community_withdraw_own_solution',{p_id:modal.id}),()=>{close();solutions.refresh();summary.refresh()})}>Geri çek</Button><ErrorMessage message={action.error}/><Button variant="secondary" onClick={close}>Vazgeç</Button></div>}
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
    <Modal title="Moderasyon kararı" open={!!review} onClose={close}>{review&&<ReviewDialog key={review.username||review.solution_id||review.question_id||review.id} item={review} section={section} onClose={close} onDone={()=>{close();queue.refresh()}}/>}</Modal>
  </>
}

function ActiveCommunity({ status,refreshStatus }) {
  const { user }=useAuth()
  const [params,setParams]=useSearchParams()
  const [view,setView]=useState('feed')
  const [detail,setDetail]=useState(null)
  const [peer,setPeer]=useState(null)
  const [thread,setThread]=useState(null)
  const [compose,setCompose]=useState(false)
  const [source,setSource]=useState(null)
  const [sourceError,setSourceError]=useState('')
  const [version,setVersion]=useState(0)
  const [notice,setNotice]=useState('')
  const catalog=useResource('community_catalog')
  const requestedSource=params.get('kaynak')
  const composeRequested=params.get('paylas')==='1'
  const closeCompose=useCallback(()=>setCompose(false),[])
  const changed=()=>setVersion(v=>v+1)
  const open=(id)=>{setDetail(id);setPeer(null);setThread(null);window.scrollTo({top:0})}
  const onProfile=(name)=>{setPeer(name);setThread(null);window.scrollTo({top:0})}
  const onMessage=(name)=>{setThread(name);setPeer(null);window.scrollTo({top:0})}
  const changeView=(next)=>{setView(next);setDetail(null);setPeer(null);setThread(null);setNotice('');window.scrollTo({top:0})}
  useEffect(()=>{
    if(!composeRequested||!status.writeEnabled)return
    let current=true
    async function prepare(){
      setSourceError('')
      if(requestedSource){
        const {data,error}=await supabase.from('questions').select('id,content,subject,topic,origin,image_url,image_path').eq('id',requestedSource).eq('student_id',user.id).maybeSingle()
        if(!current)return
        if(error||!data||data.origin==='teacher_shared')setSourceError('Kişisel soru kaydı bulunamadı. Dilersen yeni bir soru yazabilirsin.')
        else setSource(data)
      }
      if(current){setCompose(true);const next=new URLSearchParams(params);next.delete('paylas');next.delete('kaynak');setParams(next,{replace:true})}
    }
    prepare()
    return()=>{current=false}
  },[composeRequested,requestedSource,status.writeEnabled,user.id,setParams,params.toString()])
  const tabs=[['feed','Akış'],['mine','Paylaşımlarım'],['saved','Kayıtlılar'],...(status.socialEnabled?[['friends','Arkadaşlar'],['inbox','Mesajlar']]:[]),['profile','Profilim']]
  return <>
    <header className="cd-page-title community-live-heading"><div><h1>Topluluk</h1><p>Öğrencilerin soru ve çözüm paylaşımları</p></div>{status.writeEnabled&&<Button icon={Plus} onClick={()=>{setSource(null);setCompose(true)}}>Paylaş</Button>}</header>
    <nav className="community-live-tabs" aria-label="Topluluk gezinme">{tabs.map(([id,label])=><button type="button" key={id} aria-current={!detail&&!peer&&!thread&&view===id?'page':undefined} onClick={()=>changeView(id)}>{label}</button>)}</nav>
    {notice&&<div className="community-status" role="status"><Check size={18}/>{notice}<button aria-label="Bildirimi kapat" onClick={()=>setNotice('')}>×</button></div>}
    <ErrorMessage message={sourceError}/>
    {thread?<Thread key={thread} alias={thread} status={status} onBack={()=>{setThread(null);setView('inbox')}}/>
      :peer?<PeerProfile key={peer} alias={peer} status={status} onBack={()=>setPeer(null)} onMessage={onMessage}/>
      :detail?<QuestionDetail key={detail} id={detail} status={status} catalog={catalog.data||[]} onBack={()=>setDetail(null)} onProfile={onProfile} onChanged={changed}/>
      :['feed','mine','saved'].includes(view)?<State resource={catalog} empty="Konu kataloğu henüz hazır değil.">{topics=><Feed key={view} kind={view} status={status} catalog={topics} version={version} onOpen={open} onChange={changed} onProfile={onProfile} onCompose={()=>{setSource(null);setCompose(true)}}/>}</State>
        :view==='friends'?<Friends status={status} onProfile={onProfile} onMessage={onMessage}/>
          :view==='inbox'?<Inbox onOpen={onMessage}/>
            :<OwnProfile status={status} refresh={refreshStatus} onOpen={open}/>}
    <Modal open={compose} onClose={closeCompose} title="Topluluğa soru paylaş" description="Soru yalnız onaydan sonra diğer öğrencilere görünür.">
      {compose&&<State resource={catalog} empty="Konu kataloğu bulunamadı.">{topics=><Composer catalog={topics} status={status} source={source} onClose={closeCompose} onDone={()=>{closeCompose();setSource(null);changeView('mine');changed();setNotice('Sorun inceleme kuyruğuna gönderildi.')}}/>}</State>}
    </Modal>
  </>
}

function CommunityForAccount() {
  const status=useResource('community_pilot_status')
  const { role }=useAuth()
  return <AppShell title={role==='teacher'?'Topluluk moderasyonu':'Topluluk'} showPageIntro={false} width={role==='teacher'?'default':'narrow'}>
    <div className={role==='teacher'?'community-design community-moderation community-live':'community-live'}>
      <State resource={status} empty="Topluluk erişimi şu anda kullanılamıyor.">{data=>
        role==='teacher'?<Moderation status={data}/>
          :data.status!=='active'?<Participation status={data} refresh={status.refresh}/>
            :!data.readEnabled?<section className="cd-section"><h1>Topluluk geçici olarak kapalı</h1><Button as={Link} to="/anasayfa" variant="secondary">Çalışma alanına dön</Button></section>
              :<ActiveCommunity status={data} refreshStatus={status.refresh}/>
      }</State>
    </div>
  </AppShell>
}

export default function CommunityLivePage() {
  const { user }=useAuth()
  return <CommunityForAccount key={user?.id}/>
}
