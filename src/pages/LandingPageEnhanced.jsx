import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown, Bookmark, Check, ChevronDown, Crown,
  CircleHelp, Compass, House, Menu, MessageCircle, Moon, Plus, Search, Send, Share2, Sun, Trophy, X,
} from 'lucide-react'
import { useColorMode } from '../hooks/useColorMode'
import { Logo, Modal } from '../components/ui'
import MobileGlassDock from '../components/ui/MobileGlassDock'
import LandingInfoDialogs from '../components/landing/product/LandingInfoDialogs'
import { AskDialog, GuideDialog } from '../components/landing/DiscoverDialogs'
import { POINT_RANK_PERIODS, previewPointStats, rankPointMembers } from '../lib/communityPointPreview'
import { PREVIEW_MEMBERS } from '../lib/communitySocialPreview'
import { subjects, questions, findQuestions, names } from '../content/discover'
import '../styles/discover.css'

const savedKey = 'drkoc:public:bookmarks'
const initialSize = 5

function readBookmarks() {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey))
    return Array.isArray(ids) ? ids.filter(id => questions.some(q => q.id === id)) : []
  } catch {
    return []
  }
}

// React olayları portaldaki sıralama ve soru pencerelerini de kapsar.
function showButtonWave(event) {
  const keyboard = event.type === 'click'
  if (keyboard ? event.detail !== 0 : event.button !== 0 || !event.isPrimary) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const button = event.target.closest('button, .discover-blue, .btn-base')
  if (!button || button.matches(':disabled, [aria-disabled="true"]')) return

  // Telefonda dersin yalnızca yuvarlak simgesine yansıma ver.
  const mobileSubject = button.matches('.discover-strip button') && window.matchMedia('(max-width: 930px)').matches
  const host = mobileSubject ? button.querySelector('span') : button
  const rect = host.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const centered = keyboard || (mobileSubject && event.clientY > rect.bottom)
  const fraction = (value, start, size) => centered ? .5 : Math.min(1, Math.max(0, (value - start) / size))
  const x = fraction(event.clientX, rect.left, rect.width)
  const y = fraction(event.clientY, rect.top, rect.height)
  const radius = Math.hypot(Math.max(x, 1 - x) * rect.width, Math.max(y, 1 - y) * rect.height)
  host.querySelector(':scope > .discover-wave')?.remove()
  const wave = document.createElement('i')
  wave.className = 'discover-wave'
  wave.setAttribute('aria-hidden', 'true')
  wave.style.setProperty('--wave-x', x * 100 + '%')
  wave.style.setProperty('--wave-y', y * 100 + '%')
  wave.style.setProperty('--wave-diameter', 2 * radius + 'px')
  const remove = () => wave.remove()
  wave.addEventListener('animationend', remove, { once: true })
  window.setTimeout(remove, 750)
  host.appendChild(wave)
}

function Header({ onDialog, onHome, onAsk, children }) {
  const [dark, toggleTheme] = useColorMode()
  const ThemeIcon = dark ? Sun : Moon
  const [open, setOpen] = useState(false)
  const menu = useRef(null)

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      } else if (event.type === 'pointerdown' && !event.target.closest('.discover-nav, .discover-menu')) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [open])


  return (
    <header className="discover-header">
      <a href="#baslangic" onClick={onHome} aria-label="Dr. Koç ana sayfa"><Logo size="lg" /></a>
      {children}
      <button className="discover-ask" onClick={onAsk}><Plus size={18} />Soru sor</button>
      <div className="discover-account">
        <button type="button" className="discover-theme" aria-label="Koyu mod" aria-pressed={dark}
          title={dark ? 'Açık moda geç' : 'Koyu moda geç'} onClick={toggleTheme}>
          <ThemeIcon size={20} aria-hidden="true" />
        </button>
        <Link to="/login">Giriş yap</Link>
        <Link className="discover-blue discover-register" to="/register"><span>Ücretsiz katıl</span><span>Kayıt ol</span></Link>
        <button ref={menu} className="discover-menu" aria-controls="bolumler" aria-expanded={open}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="bolumler" className="discover-nav" data-open={open} aria-label="Ana menü" onClick={() => setOpen(false)}>
        <a href="#sorular" onClick={onHome} aria-current="page"><Compass />Keşfet</a>
        <button onClick={() => onDialog('rank')}><Crown />Çözüm sıralaması</button>
        <button onClick={() => onDialog('guide')}><CircleHelp />Nasıl çalışır?</button>
      </nav>
    </header>
  )
}

function MobileNav({ current, onHome, onSearch, onAsk, onRank, onSaved }) {
  return (
    <MobileGlassDock className="discover-dock" aria-label="Mobil gezinme">
      <button type="button" aria-label="Ana sayfa" title="Ana sayfa" aria-current={current === 'home' ? 'page' : undefined} onClick={onHome}>
        <House aria-hidden="true" fill={current === 'home' ? 'currentColor' : 'none'} />
      </button>
      <button type="button" aria-label="Soru ara" title="Soru ara" aria-current={current === 'search' ? 'page' : undefined} onClick={onSearch}>
        <Search aria-hidden="true" />
      </button>
      <button type="button" className="discover-compose" aria-label="Soru sor" title="Soru sor" aria-haspopup="dialog" onClick={onAsk}>
        <Plus aria-hidden="true" />
      </button>
      <button type="button" aria-label="Çözüm sıralaması" title="Çözüm sıralaması" aria-haspopup="dialog" onClick={onRank}>
        <Trophy aria-hidden="true" />
      </button>
      <button type="button" aria-label="Kaydedilenler" title="Kaydedilenler" aria-current={current === 'saved' ? 'page' : undefined} onClick={onSaved}>
        <Bookmark aria-hidden="true" fill={current === 'saved' ? 'currentColor' : 'none'} />
      </button>
    </MobileGlassDock>
  )
}

function SubjectList({ selected, onSelect, onGuide }) {
  const strip = useRef(null)
  useEffect(() => {
    const el = strip.current
    if (el.scrollWidth <= el.clientWidth) return
    const active = el.querySelector('[aria-pressed="true"]')
    el.scrollTo({ left: active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2 })
  }, [selected])

  return (
    <aside className="discover-subjects" aria-label="Dersler">
      <div className="discover-section-heading">
        <h2>Dersler</h2>
      </div>
      <div ref={strip} className="discover-strip" role="group" aria-label="Derse göre filtrele">
        {subjects.map(([slug, label]) => (
          <button key={slug} aria-pressed={selected === slug} onClick={() => onSelect(slug)}>
            <span><img src={'/images/deniz/' + slug + '.webp'} alt="" width="42" height="42" /></span>
            {label}
          </button>
        ))}
      </div>
      <button className="discover-help" onClick={onGuide}><CircleHelp size={19} />Nasıl çalışır?</button>
    </aside>
  )
}

function Post({ item, bookmarked, onBookmark, expanded, toggle }) {
  const [share, setShare] = useState('')
  const result = 'cozum-' + item.id
  useEffect(() => {
    if (!share) return
    const timer = setTimeout(() => setShare(''), 4000)
    return () => clearTimeout(timer)
  }, [share])

  async function copy() {
    const url = new URL('/', location.origin)
    url.searchParams.set('soru', item.id)
    try {
      await navigator.clipboard.writeText(url.href)
      setShare('Kopyalandı')
    } catch {
      setShare(url.href)
    }
  }
  return (
    <article className="discover-post" aria-label={item.label + ' · ' + item.topic}>
      <div className="discover-user">
        <img src={'/images/deniz/ogrenci-' + item.portrait + '.webp'} alt="" width="44" height="44" />
        <div>
          <b>{item.author}</b>
          <span className="discover-topic" data-subject={item.subject}>{item.label}</span>
          <span>{item.grade}. sınıf</span>
        </div>
        <button className="discover-icon" aria-label={bookmarked ? 'Kaydedilenlerden çıkar' : 'Soruyu kaydet'}
          aria-pressed={bookmarked} onClick={onBookmark}>
          <Bookmark fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <h3><button onClick={toggle} aria-expanded={expanded} aria-controls={result}>{item.question}</button></h3>
      <div className="discover-post-actions">
        <button className="discover-count" aria-controls={result} aria-expanded={expanded} onClick={toggle}><MessageCircle size={17} />1 cevap</button>
        <button className="discover-answer" aria-controls={result} aria-expanded={expanded} onClick={toggle}>
          {expanded ? 'Cevabı gizle' : 'Cevabı gör'} <ChevronDown size={16} />
        </button>
        <button className="discover-icon" onClick={copy} aria-label="Soru bağlantısını kopyala" title="Bağlantıyı kopyala">
          {share === 'Kopyalandı' ? <Check /> : <Share2 />}
        </button>
        {share && <span role="status">{share}</span>}
      </div>
      <div id={result} className="discover-steps" hidden={!expanded}>
        <b>{item.topic}</b>
        <ol>{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
      </div>
    </article>
  )
}

// Ziyaretçiler yalnızca topluluk önizlemesindeki kurgusal sıralamayı görür.
const portraits = { b: 2, c: 3, e: 4, g: 6 }
const members = PREVIEW_MEMBERS.filter(member => member.visibility === 'community')
const samplePoints = previewPointStats([])

function Ranking() {
  const [period, setPeriod] = useState('weekly')
  const leaders = rankPointMembers(members, samplePoints, period)
  return (
    <div className="discover-ranking">
      <div className="discover-period" role="group" aria-label="Sıralama dönemi">
        {POINT_RANK_PERIODS.map(item => (
          <button key={item.id} aria-pressed={item.id === period} onClick={() => setPeriod(item.id)}>{item.label}</button>
        ))}
      </div>
      <ol aria-live="polite">
        {leaders.map(({ id, rank, subject, points }) => (
          <li key={id}>
            <span>{rank}</span>
            <img src={'/images/deniz/ogrenci-' + portraits[id] + '.webp'} alt="" width="38" height="38" />
            <div><b>{names[portraits[id] - 1]}</b><small>{subject}</small></div>
            <strong>{points} <small>soru puanı</small></strong>
          </li>
        ))}
      </ol>
      <small>Örnek öğrenci sıralaması</small>
    </div>
  )
}

export default function LandingPageEnhanced() {
  const [dialog, setDialog] = useState(null)
  const [subject, setSubject] = useState('genel')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [grade, setGrade] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [bookmarks, setBookmarks] = useState(readBookmarks)
  const [limit, setLimit] = useState(initialSize)
  const [sharedId, setSharedId] = useState(() => new URLSearchParams(location.search).get('soru'))
  const [opened, setOpened] = useState(sharedId)
  const [storageError, setStorageError] = useState(false)
  const feed = useRef(null)
  const search = useRef(null)

  const showDialog = (name, initial) => setDialog({ name, initial })
  const close = useCallback(() => setDialog(null), [])
  const ask = () => showDialog('ask', query)
  const currentTab = searchFocused || filter ? 'search' : savedOnly ? 'saved' : 'home'
  const matches = findQuestions(filter).filter(item =>
    (subject === 'genel' || subject === item.subject) &&
    (!grade || item.grade === Number(grade)) &&
    (!savedOnly || bookmarks.includes(item.id))
  )
  const showInvite = !filter && !savedOnly && subject === 'genel' && !sharedId && !grade
  const FeedHeading = showInvite ? 'h2' : 'h1'
  const feedTitle = savedOnly ? 'Kaydedilenler' : filter ? 'Arama sonuçları' : subject === 'genel' ? 'Sorular' : subjects.find(([slug]) => slug === subject)[1]
  const shared = matches.find(item => item.id === sharedId)
  const ordered = shared ? [shared, ...matches.filter(item => item !== shared)] : matches

  useEffect(() => {
    if (new URLSearchParams(location.search).has('soru')) feed.current.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  function save(id) {
    const next = bookmarks.includes(id) ? bookmarks.filter(value => value !== id) : [...bookmarks, id]
    setBookmarks(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {
      setStorageError(true)
    }
  }

  function reset() {
    if (sharedId) {
      setSharedId(null)
      const url = new URL(location.href)
      url.searchParams.delete('soru')
      history.replaceState(history.state, '', url)
    }
    setQuery('')
    setFilter('')
    setGrade('')
    setSubject('genel')
    setSavedOnly(false)
    setLimit(initialSize)
    setOpened(null)
  }

  function goToFeed(saved = false) {
    reset()
    setSavedOnly(saved)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function focusSearch() {
    window.scrollTo({ top: 0, behavior: 'instant' })
    search.current.focus({ preventScroll: true })
  }

  function submit(event) {
    event.preventDefault()
    reset()
    setQuery(query.trim())
    setFilter(query.trim())
    search.current.blur()
    feed.current.focus({ preventScroll: true })
    feed.current.scrollIntoView()
  }

  return (
    <div className="discover" id="baslangic" onPointerDownCapture={showButtonWave} onClickCapture={showButtonWave}>
      <a className="sr-only focus:not-sr-only" href="#sorular">Sorulara geç</a>
      <div className="discover-top">
        <Header onHome={reset} onDialog={showDialog} onAsk={ask}>
          <form role="search" className="discover-intro discover-search" onSubmit={submit}>
            <input ref={search} value={query} type="search" aria-label="Soru veya konu ara"
              onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
              placeholder="Soru veya konu ara" maxLength={2000} onChange={event => {
                const value = event.target.value
                setQuery(value)
                if (!value) setFilter('')
              }} />
            <button type="submit" aria-label="Ara"><Search size={20} /></button>
          </form>
        </Header>
      </div>

      <main className="discover-limit discover-main">
        <SubjectList selected={subject} onSelect={name => {
          reset()
          setSubject(name)
          window.scrollTo({ top: 0, behavior: 'instant' })
        }} onGuide={() => showDialog('guide')} />
        <section ref={feed} id="sorular" tabIndex={-1} className="discover-feed" aria-label="Örnek soru akışı">
          {showInvite && (
            <div className="discover-invite">
              <h1>Nerede takıldın?</h1>
              <button onClick={ask}><Plus size={18} />Soru ekle</button>
            </div>
          )}
          <div className="discover-filter">
            <FeedHeading>{feedTitle}</FeedHeading>
            <label>
              {grade ? grade + '. sınıf' : 'Tüm sınıflar'}<ChevronDown size={16} />
              <select aria-label="Sınıf seç" value={grade} onChange={event => { setGrade(event.target.value); setLimit(initialSize) }}>
                <option value="">Tüm sınıflar</option>
                {[...new Set(questions.filter(item => (subject === 'genel' || subject === item.subject)).map(item => item.grade))]
                  .sort((a,b) => a - b).map(value => <option key={value} value={value}>{value}. sınıf</option>)}
              </select>
            </label>
            <button className="discover-icon" aria-label="Kaydedilenler" title="Kaydedilenler" aria-pressed={savedOnly}
              onClick={() => { reset(); setSavedOnly(!savedOnly) }}>
              <Bookmark fill={savedOnly ? 'currentColor' : 'none'} />
            </button>
          </div>
          {filter && <div className="discover-query">
            <button onClick={reset} aria-label="Aramayı temizle"><span>{filter}</span><X size={16} /></button>
            <button onClick={() => showDialog('ask', filter)}><Send size={16} />Topluluğa sor</button>
          </div>}
          {storageError && <p role="alert">Kaydettiklerin yalnızca bu sayfa açıkken görünür.</p>}
          {savedOnly && matches.length > 0 && <p>Bu tarayıcıya kaydettiğin örnek sorular.</p>}
          {!matches.length && <div role="status" className="discover-empty">
            <img src={'/images/deniz/' + (savedOnly ? 'turkce' : 'teleskop') + '.webp'} width="76" alt="" />
            <h3>{savedOnly ? 'Henüz soru kaydetmedin.' : 'Uygun örnek soru bulunamadı.'}</h3>
            <button onClick={reset}>Tüm soruları göster</button>
          </div>}
          {ordered.slice(0, limit).map(item =>
            <Post key={item.id} item={item} expanded={opened === item.id} toggle={() => setOpened(opened === item.id ? null : item.id)}
              bookmarked={bookmarks.includes(item.id)} onBookmark={() => save(item.id)} />
          )}
          {limit < ordered.length &&
            <button className="discover-more" onClick={() => setLimit(limit + initialSize)}>Daha fazla soru <ArrowDown size={17} /></button>}
          <p className="discover-note">Bu akıştaki sorular ve profiller örnektir. <Link to="/login">Topluluğa giriş yap</Link></p>
        </section>
        <aside className="discover-side">
          <h2><Crown size={23} fill="#ffbf24" aria-hidden="true" />Çözüm sıralaması</h2>
          <Ranking />
        </aside>
      </main>
      <footer className="discover-limit discover-footer">
        <Logo size="sm" />
        <button onClick={() => showDialog('about')}>Hakkımızda</button>
        <button onClick={() => showDialog('contact')}>İletişim</button>
        <Link to="/gizlilik">Gizlilik</Link>
      </footer>
      <MobileNav current={currentTab} onHome={() => goToFeed()} onSaved={() => goToFeed(true)}
        onSearch={focusSearch} onAsk={ask} onRank={() => showDialog('rank')} />
      {dialog?.name === 'ask' && <AskDialog onClose={close} initial={dialog.initial || ''} />}
      {dialog?.name === 'rank' && <Modal open title="Çözüm sıralaması" onClose={close}><Ranking /></Modal>}
      {dialog?.name === 'guide' && <GuideDialog onClose={close} onAsk={() => showDialog('ask')} />}
      <LandingInfoDialogs activeDialog={dialog?.name} onClose={close} />
    </div>
  )
}
