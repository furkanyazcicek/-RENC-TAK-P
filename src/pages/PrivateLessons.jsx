import { Link } from 'react-router-dom'
import { RadioTower, ClipboardCheck, MessageSquareText, ArrowRight } from 'lucide-react'
import { AppShell } from '../components/ui'

const links = [
  { to: '/canli-dersler', label: 'Canlı derslerim', Icon: RadioTower },
  { to: '/odevler', label: 'Ödevlerim', Icon: ClipboardCheck },
  { to: '/mesajlar', label: 'Öğretmen mesajları', Icon: MessageSquareText },
]

export default function PrivateLessons() {
  return (
    <AppShell title="Özel ders alanı" subtitle="Bağlı olduğun öğretmenle yürüttüğün çalışmalar">
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {links.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link to={to} className="focus-ring flex min-h-14 items-center gap-3 px-4 py-3 font-semibold text-ink">
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="flex-1">{label}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </li>
        ))}
      </ul>
      <Link className="focus-ring text-sm font-semibold text-ink/75" to="/anasayfa">Çalışma alanına dön</Link>
    </AppShell>
  )
}
