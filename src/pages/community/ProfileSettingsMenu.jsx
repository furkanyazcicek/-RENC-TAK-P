import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronRight, LockKeyhole, Menu, UserRound, UsersRound } from 'lucide-react'
import { Modal } from '../../components/ui'

const sections = [
  { id: 'account', title: 'Hesap ayarları', Icon: UserRound },
  { id: 'privacy', title: 'Gizlilik', Icon: LockKeyhole },
  { id: 'participation', title: 'Katılım', Icon: UsersRound },
]

export default function ProfileSettingsMenu({ account, privacy, participation }) {
  const [screen, setScreen] = useState(null)
  const close = useCallback(() => setScreen(null), [])
  const current = sections.find(item => item.id === screen)
  const panels = { account, privacy, participation }

  return (
    <>
      <header className="cd-page-title cd-own-profile-heading">
        <h1>Profil</h1>
        <button type="button" className="cd-icon" aria-label="Profil ayarları"
          aria-haspopup="dialog" aria-expanded={!!screen} onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            setScreen('menu')
          }}>
          <Menu size={26} aria-hidden="true" />
        </button>
      </header>
      <Modal key={screen} community open={!!screen} title={current?.title || 'Ayarlar'} onClose={close} maxWidth="max-w-md">
        {screen === 'menu' && (
          <nav className="cd-settings-list" aria-label="Profil ayarları">
            {sections.map(({ id, title, Icon }) => {
              const row = <><Icon size={21} aria-hidden="true" /><strong>{title}</strong><ChevronRight size={18} aria-hidden="true" /></>
              if (id === 'account' && !account) return <Link key={id} to="/profil" onClick={close}>{row}</Link>
              if (!panels[id]) return null
              return <button key={id} type="button" onClick={() => setScreen(id)}>{row}</button>
            })}
          </nav>
        )}
        {current && panels[screen] && (
          <>
            <button type="button" className="cd-text-button cd-settings-back" onClick={() => setScreen('menu')}>
              <ArrowLeft size={18} aria-hidden="true" /> Ayarlar
            </button>
            {panels[screen](close)}
          </>
        )}
      </Modal>
    </>
  )
}
