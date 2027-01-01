import { COMMUNITY_CONNECTIONS } from '../../lib/communityFeatures'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChartNoAxesCombined, ChevronRight, House, Layers3, MessageCircle, Moon, NotebookPen, Plus, Search, Sun, Target, UserRound, UsersRound } from 'lucide-react'
import { useColorMode } from '../../hooks/useColorMode'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/cn'
import Navbar from '../Navbar'
import AccountNotificationCenter from '../notifications/TeacherNotificationCenter'
import QuestionSearchDialog from './QuestionSearchDialog'
import MobileGlassDock from './MobileGlassDock'
import { communityRpc, socialRead } from '../../lib/communityClient'
import Logo from './Logo'
import HomeWordmark from './HomeWordmark'
import { StudentColorMode } from './studentTheme'
import '../../styles/community-design.css'
import '../../styles/student-liquid.css'
import '../../styles/community-reader.css'

const NAV = [
  { to: '/anasayfa', label: 'Ana Sayfa', Icon: House, matches: ['/anasayfa','/topluluk'] },
  { to: '/analiz', label: 'Analiz', Icon: ChartNoAxesCombined, matches: ['/analiz', '/denemeler'] },
  { to: '/anasayfa?paylas=1', label: 'Paylaş', Icon: Plus, matches: [], capture: true },
  { to: '/gunluk-takip', label: 'Çalışmalarım', Icon: Layers3, matches: ['/gunluk-takip', '/defterim'] },
  { to: '/anasayfa?bolum=profil', label: 'Profil', Icon: UserRound, matches: ['/profil', '/ozel-ders', '/ders-gecmisi', '/canli-dersler', '/canli-ders', '/odevler', '/mesajlar'] },
]

function matchesPath(path, prefix) {
  return path === prefix || path.startsWith(prefix + '/')
}

function Navigation({ active, mobile = false }) {
  const Nav = mobile ? MobileGlassDock : 'nav'
  return (
    <Nav className={mobile ? 'cd-mobile-nav' : 'cd-desktop-nav'} aria-label={mobile ? 'Mobil gezinme' : 'Ana gezinme'}>
      {NAV.map(({ to, label, Icon, capture }, index) => (
        <Link key={to} to={to} className={cn('cd-nav-item', capture && 'cd-nav-plus')}
          aria-label={label} aria-current={active === index ? 'page' : undefined}>
          <span><Icon size={23} strokeWidth={active === index ? 2.4 : 1.8} aria-hidden="true" /></span><small>{label}</small>
        </Link>
      ))}
    </Nav>
  )
}

function ThemeButton({ dark, onClick, icon: Icon }) {
  return <button type="button" className="cd-icon liquid-theme-button" onClick={onClick}
    aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'}><Icon size={20} aria-hidden="true" /></button>
}

const shortcuts = [
  { to:'/defterim', label:'Defterim', Icon:NotebookPen },
  { to:'/gunluk-takip/denemeler', label:'Denemelerim', Icon:Target },
]

function SocialTopbar({ themeIcon: ThemeIcon, onTheme, title, homeFeed }) {
  const navigate = useNavigate()
  const {user}=useAuth()
  const location=useLocation()
  const [searchAnchor, setSearchAnchor] = useState(null)
  const openSearch = event => setSearchAnchor(event.currentTarget)
  const closeSearch = () => setSearchAnchor(null)
  const [query, setQuery] = useState('')
  const [socialCounts,setSocialCounts]=useState(null)
  useEffect(()=>{
    if(!COMMUNITY_CONNECTIONS || !user?.id)return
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
  function submit() {
    closeSearch()
    navigate('/anasayfa?' + new URLSearchParams({ ara: query.trim() }))
  }
  return <>
    <header className="cd-topbar" data-home-bar={homeFeed || undefined}>
      <div className="cd-topbar-inner">
        {homeFeed ? <HomeWordmark /> : <>
          <Link className="cd-brand cd-brand-mobile" to="/anasayfa" aria-label="DRKOÇ ana sayfa"><Logo variant="community" /></Link>
          {title ? <span className="cd-top-title">{title}</span> : (
            <button className="liquid-header-search" type="button" aria-haspopup="dialog" onClick={openSearch}>
              <Search size={18} aria-hidden="true" />
              {COMMUNITY_CONNECTIONS ? 'Soru veya öğrenci ara' : 'Soru ara'}
            </button>
          )}
          <div className="cd-top-buttons">
            <button className="cd-icon" type="button" aria-label="Temayı değiştir" onClick={onTheme}><ThemeIcon size={23} strokeWidth={1.7} /></button>
            <button className="cd-icon liquid-search-icon" type="button" aria-label={COMMUNITY_CONNECTIONS ? 'Soru veya öğrenci ara' : 'Soru ara'} aria-haspopup="dialog" onClick={openSearch}>
              <Search size={23} strokeWidth={1.7} />
            </button>
            {COMMUNITY_CONNECTIONS && <Link className="cd-icon" to="/anasayfa?bolum=mesajlar" aria-label={counts?.unread?`Mesajlar (${counts.unread} okunmamış)`:'Mesajlar'}><MessageCircle size={23} strokeWidth={1.7} />{counts?.unread>0&&<b className="cd-icon-badge" aria-hidden="true">{counts.unread}</b>}</Link>}
            <AccountNotificationCenter className="cd-icon" socialRequests={counts?.requests||0} />
          </div>
        </>}
      </div>
    </header>
    {searchAnchor && <QuestionSearchDialog anchor={searchAnchor} query={query} onChange={setQuery}
      onSearch={submit} onClose={closeSearch} />}
  </>
}

export default function StudentLiquidShell({ title, subtitle, headerAction, width, showPageIntro, className, contextContent, children }) {
  const { pathname, search } = useLocation()
  const { profile } = useAuth()
  const params = new URLSearchParams(search)
  const isCommunity = pathname === '/anasayfa' || pathname === '/topluluk'
  const profileView = isCommunity && ['profil','arkadaslar','mesajlar','kayitli','paylasimlar'].includes(params.get('bolum'))
  const active = isCommunity && (params.get('paylas') === '1' || params.get('bolum')==='paylas') ? 2 : profileView ? 4 : NAV.findIndex(item => item.matches.some(prefix => matchesPath(pathname, prefix)))
  const socialChrome = width === 'narrow'
  const colorMode = useColorMode()
  const [dark, toggleTheme] = colorMode
  const homeFeed = isCommunity && active === 0
  const ThemeIcon = dark ? Sun : Moon

  return (
    <div className={cn('community-design student-theme student-panel-shell student-liquid-shell', socialChrome && 'student-social-shell', isCommunity && socialChrome && 'community-discover')} data-theme={dark ? 'dark' : 'light'}>
      <div className="cd-shell liquid-shell">
        <aside className="cd-sidebar">
          <Link className="cd-brand" to="/anasayfa" aria-label="DRKOÇ ana sayfa"><Logo variant="community" /></Link>
          <Navigation active={active} />
          <div className="liquid-sidebar-links">
            {shortcuts.map(({ to, label, Icon }) => <Link key={to} to={to} className="cd-context-row" data-context-shortcut aria-current={pathname === to ? 'page' : undefined}>
              <Icon size={19} /><span>{label}</span>
            </Link>)}
          </div>
          <div className="cd-side-footer liquid-side-footer">
            <Link to="/profil" className="liquid-account-link"><UserRound size={19} /><span>{profile?.full_name || 'Profilim'}</span></Link>
            {!homeFeed && <ThemeButton icon={ThemeIcon} dark={dark} onClick={toggleTheme} />}
          </div>
        </aside>
        <div className="cd-main liquid-main">
          {socialChrome ? <SocialTopbar title={isCommunity ? title : null} homeFeed={homeFeed} themeIcon={ThemeIcon} onTheme={toggleTheme} /> : <Navbar title={title} subtitle={subtitle} action={headerAction} compact
            appearanceAction={<ThemeButton icon={ThemeIcon} dark={dark} onClick={toggleTheme} />} />}
          <main className={cn('cd-content student-panel-main liquid-content', width === 'narrow' && 'liquid-content--narrow', className)}>
            {showPageIntro && <div className="cd-page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div></div>}
            <StudentColorMode.Provider value={colorMode}>{children}</StudentColorMode.Provider>
          </main>
        </div>
        {socialChrome && <aside className="cd-context" aria-label="Soru puanları ve çalışma kısayolları">
          <div className="cd-context-profile"><span className="cd-avatar"><UserRound size={22} /></span><span><strong>{profile?.full_name || 'Öğrenci'}</strong></span><Link className="cd-text-button" to="/profil">Hesap</Link></div>
          {contextContent}
          <div className="cd-context-divider" />
          {COMMUNITY_CONNECTIONS && <Link className="cd-context-row" to="/anasayfa?bolum=arkadaslar"><span className="cd-context-icon"><UsersRound size={20}/></span><strong>Arkadaşlar</strong><ChevronRight size={15}/></Link>}
          {shortcuts.map(({to,label,Icon}) => <Link key={to} className="cd-context-row" aria-current={pathname === to ? 'page' : undefined} to={to}><span className="cd-context-icon"><Icon size={20}/></span><strong>{label}</strong><ChevronRight size={15}/></Link>)}
        </aside>}
      </div>
      <Navigation active={active} mobile />
    </div>
  )
}
