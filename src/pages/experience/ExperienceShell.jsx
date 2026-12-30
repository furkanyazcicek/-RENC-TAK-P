import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, Home, MessageCircle } from '../../components/ui/ArtIcon.js'
import LandingInfoDialogs from '../../components/landing/product/LandingInfoDialogs'
import { Button, Logo } from '../../components/ui'

const NAV_ITEMS = [
  { to: '/deneyim', label: 'Panel', Icon: Home, title: 'Örnek öğrenci paneli' },
  { to: '/deneyim/analiz', label: 'Analiz', Icon: BarChart3, title: 'Öğrenme analizi' },
]

export default function ExperienceShell() {
  const { pathname } = useLocation()
  const active = NAV_ITEMS.find(item => pathname === item.to || (item.child && pathname.startsWith(item.child)))
  const [contactOpen, setContactOpen] = useState(false)

  useEffect(() => {
    const previous = document.title
    document.title = `${active?.title ?? 'Öğrenci paneli'} — Dr. Koç`
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previous }
  }, [active, pathname])

  return (
    <div className="try-drkoc">
      <header className="try-top">
        <div className="try-top-inner">
          <Link to="/" className="try-brand focus-ring" aria-label="Dr. Koç ana sayfası">
            <Logo />
          </Link>
          <span className="try-status">Örnek profil</span>
          <nav className="try-nav" aria-label="Deneyim bölümleri">
            {NAV_ITEMS.map(({ to, label, Icon, title }) => (
              <Link
                key={to}
                to={to}
                title={title}
                aria-current={active?.to === to ? 'page' : undefined}
                className="focus-ring"
              >
                <Icon size={20} />
                {label}
              </Link>
            ))}
          </nav>
          <Button variant="secondary" size="sm" icon={MessageCircle} onClick={() => setContactOpen(true)}>
            İletişim
          </Button>
        </div>
      </header>
      <main className="try-body">
        <Outlet />
      </main>
      <LandingInfoDialogs activeDialog={contactOpen ? 'contact' : null} onClose={() => setContactOpen(false)} />
    </div>
  )
}
