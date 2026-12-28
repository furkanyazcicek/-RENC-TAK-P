import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, ChartNoAxesCombined, ChevronRight, CircleHelp, House, Layers3, MessageCircle, Moon, NotebookPen, Plus, Search, Sun, Target, UserRound, UsersRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/cn'
import { STUDENT_NAV } from '../../lib/navigation'
import Navbar from '../Navbar'
import AccountNotificationCenter from '../notifications/TeacherNotificationCenter'
import Modal from './Modal'
import { communityRpc, socialRead } from '../../lib/communityClient'
import LiquidLens from './LiquidLens'
import '../../styles/community-design.css'
import '../../styles/student-liquid.css'

const NAV = [
  { to: '/anasayfa', label: 'Ana Sayfa', Icon: House, matches: ['/anasayfa','/topluluk'] },
  { to: '/analiz', label: 'Analiz', Icon: ChartNoAxesCombined, matches: ['/analiz', '/denemeler'] },
  { to: '/anasayfa?paylas=1', label: 'Paylaş', Icon: Plus, matches: [], capture: true },
  { to: '/gunluk-takip', label: 'Çalışmalarım', Icon: Layers3, matches: ['/gunluk-takip', '/defterim', '/sorular'] },
  { to: '/anasayfa?bolum=profil', label: 'Profil', Icon: UserRound, matches: ['/profil', '/ozel-ders', '/ders-gecmisi', '/canli-dersler', '/canli-ders', '/odevler', '/mesajlar'] },
]

function matchesPath(path, prefix) {
  return path === prefix || path.startsWith(prefix + '/')
}

function Navigation({ active, mobile = false }) {
  return (
    <nav className={mobile ? 'cd-mobile-nav' : 'cd-desktop-nav'} aria-label={mobile ? 'Mobil gezinme' : 'Ana gezinme'}
      style={{ '--cd-active-index': active }} data-no-active={active < 0 || active === 2 || undefined}>
      {NAV.map(({ to, label, Icon, capture }, index) => (
        <Link key={to} to={to} className={cn('cd-nav-item', capture && 'cd-nav-plus')}
          aria-label={label} aria-current={active === index && !capture ? 'page' : undefined}>
          <span><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span><small>{label}</small>
        </Link>
      ))}
    </nav>
  )
}

function ThemeButton({ dark, onClick }) {
  const Icon = dark ? Sun : Moon
  return <button type="button" className="cd-icon liquid-theme-button" onClick={onClick}
    aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'}><Icon size={20} aria-hidden="true" /></button>
}

const shortcuts = [
  { to:'/anasayfa?gorunum=calisma',label:'Çalışma özetim',Icon:Layers3 },
  { to: '/sorular', label: 'Soru arşivim', Icon: CircleHelp },
  { to: '/defterim', label: 'Defterim', Icon: NotebookPen },
  { to: '/analiz/denemeler', label: 'Denemelerim', Icon: Target },
]

function SocialTopbar({ dark, onTheme, title }) {
  const navigate = useNavigate()
  const {user}=useAuth()
  const location=useLocation()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [socialCounts,setSocialCounts]=useState(null)
  useEffect(()=>{
    if(!user?.id)return
    let current=true
    const refresh=async()=>{
      try{
        const status=await communityRpc('community_pilot_status')
        if(status.status!=='active'||!status.readEnabled||!status.socialEnabled){if(current)setSocialCounts(null);return}
        const [inbox,requests]=await Promise.all([socialRead('inbox',null,null,100),socialRead('requests',null,null,100)])
        if(current)setSocialCounts({account:user.id,unread:inbox.reduce((sum,row)=>sum+Number(row.unread||0),0),requests:requests.filter(row=>row.relationship==='incoming').length})
      }catch{if(current)setSocialCounts(null)}
    }
    void refresh()
    const interval=setInterval(refresh,60000)
    return()=>{current=false;clearInterval(interval)}
  },[user?.id,location.key])
  const counts=socialCounts?.account===user?.id?socialCounts:null
  function submit(event) {
    event.preventDefault()
    setOpen(false)
    navigate('/anasayfa?' + new URLSearchParams({ ara: query.trim() }))
  }
  return <header className="cd-topbar">
    <Link className="cd-brand cd-brand-mobile" to="/anasayfa" aria-label="DRKOÇ ana sayfa"><span className="cd-brand-mark"><BookOpen size={20} strokeWidth={2} /></span><span>drkoç<span className="cd-brand-dot">.</span></span></Link>
    <span className="cd-top-title">{title}</span>
    <div className="cd-top-buttons">
      <button className="cd-icon" type="button" aria-label="Temayı değiştir" onClick={onTheme}>{dark ? <Sun size={23} strokeWidth={1.7} /> : <Moon size={23} strokeWidth={1.7} />}</button>
      <button className="cd-icon" type="button" aria-label="Soru veya öğrenci ara" onClick={() => setOpen(true)}><Search size={23} strokeWidth={1.7} /></button>
      <Link className="cd-icon" to="/anasayfa?bolum=mesajlar" aria-label={counts?.unread?`Mesajlar (${counts.unread} okunmamış)`:'Mesajlar'}><MessageCircle size={23} strokeWidth={1.7} />{counts?.unread>0&&<b className="cd-icon-badge" aria-hidden="true">{counts.unread}</b>}</Link>
      <AccountNotificationCenter className="cd-icon" socialRequests={counts?.requests||0}/>
    </div>
    <Modal community open={open} onClose={() => setOpen(false)} title="Ara">
      <form className="cd-form community-inline-form" onSubmit={submit}>
        <label>Ders, konu veya soru<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Örneğin fonksiyonlar" maxLength={80} /></label>
        <button className="cd-primary" type="submit"><Search size={19} />Soru ara</button>
      </form>
      <Link className="cd-secondary cd-social-directory-link" onClick={() => setOpen(false)} to={'/anasayfa?' + new URLSearchParams({bolum:'arkadaslar',ara:query.trim()})}><UsersRound size={19} />Kullanıcı adı ile öğrenci bul <ChevronRight size={18} /></Link>
      <div className="liquid-sidebar-links">{STUDENT_NAV.map(({to,label,Icon}) => <Link key={to} to={to} className="cd-context-row" onClick={() => setOpen(false)}>{Icon && <Icon size={18} />}<span>{label}</span><ChevronRight size={15}/></Link>)}</div>
    </Modal>
  </header>
}

export default function StudentLiquidShell({ title, subtitle, headerAction, width, showPageIntro, className, contextContent, children }) {
  const { pathname, search } = useLocation()
  const { profile } = useAuth()
  const params = new URLSearchParams(search)
  const isCommunity = pathname === '/anasayfa' || pathname === '/topluluk'
  const profileView = isCommunity && ['profil','arkadaslar','mesajlar','kayitli','paylasimlar'].includes(params.get('bolum'))
  const active = isCommunity && (params.get('paylas') === '1' || params.get('bolum')==='paylas') ? 2 : profileView ? 4 : NAV.findIndex(item => item.matches.some(prefix => matchesPath(pathname, prefix)))
  const socialChrome = width === 'narrow'
  const extraLinks = STUDENT_NAV.filter(item => !NAV.some(nav => nav.matches.includes(item.to)) && item.to !== '/sorular')
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('drkoc-student-theme') === 'dark' } catch { return false }
  })
  useEffect(() => {
    const root = document.documentElement
    const previous = root.classList.contains('dark')
    root.classList.toggle('dark', dark)
    try { localStorage.setItem('drkoc-student-theme', dark ? 'dark' : 'light') } catch { /* Depolama engellenebilir. */ }
    return () => root.classList.toggle('dark', previous)
  }, [dark])

  return (
    <div className={cn('community-design student-theme student-panel-shell student-liquid-shell', socialChrome && 'student-social-shell', isCommunity && 'community-discover')} data-theme={dark ? 'dark' : 'light'}>
      <LiquidLens />
      <div className="cd-shell liquid-shell">
        <aside className="cd-sidebar">
          <Link className="cd-brand" to="/anasayfa" aria-label="DRKOÇ ana sayfa">
            <span className="cd-brand-mark"><BookOpen size={21} strokeWidth={2} /></span><span>drkoç<span className="cd-brand-dot">.</span></span>
          </Link>
          <Navigation active={active} />
          <div className="liquid-sidebar-links">
            {shortcuts.map(({ to, label, Icon }) => <Link key={to} to={to} className="cd-context-row" data-context-shortcut aria-current={pathname === to ? 'page' : undefined}>
              <Icon size={18} aria-hidden="true" /><span>{label}</span><ChevronRight size={15} aria-hidden="true" />
            </Link>)}
            {extraLinks.map(({ to, label, Icon }) => <Link key={to} to={to} className="cd-context-row">
              {Icon && <Icon size={18} aria-hidden="true" />}<span>{label}</span>
            </Link>)}
          </div>
          <div className="cd-side-footer liquid-side-footer">
            <Link to="/profil" className="liquid-account-link"><UserRound size={19} aria-hidden="true" /><span>{profile?.full_name || 'Profilim'}</span></Link>
            <ThemeButton dark={dark} onClick={() => setDark(value => !value)} />
          </div>
        </aside>
        <div className="cd-main liquid-main">
          {socialChrome ? <SocialTopbar title={title} dark={dark} onTheme={() => setDark(value => !value)} /> : <Navbar title={title} subtitle={subtitle} action={headerAction} compact
            appearanceAction={<ThemeButton dark={dark} onClick={() => setDark(value => !value)} />} />}
          <main className={cn('cd-content student-panel-main liquid-content', width === 'narrow' && 'liquid-content--narrow', className)}>
            {showPageIntro && <div className="cd-page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div></div>}
            {children}
          </main>
        </div>
        {socialChrome && <aside className="cd-context" aria-label="Topluluk katkıları ve çalışma kısayolları">
          <div className="cd-context-profile"><span className="cd-avatar"><UserRound size={22} /></span><span><strong>{profile?.full_name || 'Öğrenci'}</strong><small>Çalışma alanım</small></span><Link className="cd-text-button" to="/profil">Hesap</Link></div>
          <div className="cd-context-divider" />
          {contextContent}
          <Link className="cd-context-row" to="/anasayfa?bolum=arkadaslar"><span className="cd-context-icon"><UsersRound size={20}/></span><span><strong>Arkadaşlar</strong><small>Öğrenci bul</small></span><ChevronRight size={15}/></Link>
          <h2>Çalışma alanım</h2>
          {shortcuts.map(({to,label,Icon}) => <Link key={to} className="cd-context-row" to={to}><span className="cd-context-icon"><Icon size={20}/></span><span><strong>{label}</strong></span><ChevronRight size={15}/></Link>)}
        </aside>}
      </div>
      <Navigation active={active} mobile />
    </div>
  )
}
