import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChartNoAxesCombined, ChevronRight, CircleHelp, House, Layers3, Moon, NotebookPen, Plus, Sun, Target, UserRound, UsersRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/cn'
import { STUDENT_NAV } from '../../lib/navigation'
import Navbar from '../Navbar'
import LiquidLens from './LiquidLens'
import '../../styles/community-design.css'
import '../../styles/student-liquid.css'

const NAV = [
  { to: '/anasayfa', label: 'Ana Sayfa', Icon: House, matches: ['/anasayfa','/topluluk'] },
  { to: '/analiz', label: 'Analiz', Icon: ChartNoAxesCombined, matches: ['/analiz', '/denemeler'] },
  { to: '/sorular?ekle=1', label: 'Soru Kaydet', Icon: Plus, matches: ['/sorular'], capture: true },
  { to: '/gunluk-takip', label: 'Çalışmalarım', Icon: Layers3, matches: ['/gunluk-takip', '/defterim'] },
  { to: '/profil', label: 'Profil', Icon: UserRound, matches: ['/profil', '/ozel-ders', '/ders-gecmisi', '/canli-dersler', '/canli-ders', '/odevler', '/mesajlar'] },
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
  { to:'/topluluk',label:'Topluluk',Icon:UsersRound },
  { to: '/sorular', label: 'Soru arşivim', Icon: CircleHelp },
  { to: '/defterim', label: 'Defterim', Icon: NotebookPen },
  { to: '/analiz/denemeler', label: 'Denemelerim', Icon: Target },
]

export default function StudentLiquidShell({ title, subtitle, headerAction, width, showPageIntro, className, children }) {
  const { pathname } = useLocation()
  const { profile } = useAuth()
  const active = NAV.findIndex(item => item.matches.some(prefix => matchesPath(pathname, prefix)))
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
    <div className="community-design student-theme student-panel-shell student-liquid-shell" data-theme={dark ? 'dark' : 'light'}>
      <LiquidLens />
      <div className="cd-shell liquid-shell">
        <aside className="cd-sidebar">
          <Link className="cd-brand" to="/anasayfa" aria-label="DRKOÇ ana sayfa">
            <img src="/logo.png" alt="" className="cd-brand-mark liquid-brand-mark" /><span>drkoç<span className="cd-brand-dot">.</span></span>
          </Link>
          <Navigation active={active} />
          <div className="liquid-sidebar-links">
            {shortcuts.map(({ to, label, Icon }) => <Link key={to} to={to} className="cd-context-row" aria-current={pathname === to ? 'page' : undefined}>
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
          <Navbar title={title} subtitle={subtitle} action={headerAction} compact
            appearanceAction={<ThemeButton dark={dark} onClick={() => setDark(value => !value)} />} />
          <main className={cn('cd-content student-panel-main liquid-content', width === 'narrow' && 'liquid-content--narrow', className)}>
            {showPageIntro && <div className="cd-page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div></div>}
            {children}
          </main>
        </div>
      </div>
      <Navigation active={active} mobile />
    </div>
  )
}
