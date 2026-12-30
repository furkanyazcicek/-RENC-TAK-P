import { ArrowRight, BookOpenText, ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/ui'
import '../styles/library.css'

const libraries = [
  {
    title: 'Konu kütüphanesi',
    to: '/kutuphane/notlar',
    Icon: BookOpenText,
  },
  {
    title: 'Soru kütüphanesi',
    to: '/kutuphane/sorular',
    Icon: ClipboardCheck,
  },
]


export default function LibraryGateway() {
  return (
    <AppShell title="Ders kütüphanesi" showPageIntro={false} className="library-hub">
      <h1>Ders kütüphanesi</h1>
      <nav className="library-choices" aria-label="Ders kaynakları">
        {libraries.map(({ title, to, Icon }) => (
          <Link key={to} to={to} className="focus-ring">
            <span className="library-choices__icon"><Icon size={28} aria-hidden="true" /></span>
            <span>
              <strong>{title}</strong>
            </span>
            <ArrowRight size={22} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </AppShell>
  )
}
