import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useColorMode } from '../../hooks/useColorMode'
import { ArrowLeft, Eye, EyeOff, Lock, Moon, Sun } from '../ui/ArtIcon.js'
import { Field, Input, Logo } from '../ui'
import '../../styles/giris-lambasi.css'

export default function AuthLayout({ title, children, footer, alternate }) {
  const [night, toggleTheme] = useColorMode()
  const heading = useRef(null)
  const previousTitle = useRef(title)
  const Light = night ? Sun : Moon

  useEffect(() => {
    const oldTitle = document.title
    document.title = `${title} — Dr. Koç`
    if (title !== previousTitle.current) {
      heading.current?.focus({ preventScroll: true })
      previousTitle.current = title
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = oldTitle }
  }, [title])

  return (
    <div className="access-scene" data-night={night}>
      <div className="access-sky" aria-hidden="true" />
      <header className="access-nav">
        <Link className="focus-ring" to="/">
          <ArrowLeft size={18} /> Ana sayfa
        </Link>
        <button
          type="button"
          className="focus-ring"
          aria-label="Gece görünümü"
          aria-pressed={night}
          title={night ? 'Gündüz görünümüne geç' : 'Gece görünümüne geç'}
          onClick={toggleTheme}
        >
          <Light size={21} />
        </button>
      </header>
      <main className="access-sheet">
        <div className="access-intro">
          <Link to="/" className="focus-ring" aria-label="Dr. Koç ana sayfası"><Logo /></Link>
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
        </div>
        {children}
        {alternate && (
          <div className="access-footer">
            {alternate === 'register' ? 'Hesabın yok mu? ' : 'Hesabın var mı? '}
            <Link to={`/${alternate}`}>
              {alternate === 'register' ? 'Kayıt ol' : 'Giriş yap'}
            </Link>
          </div>
        )}
        {footer && <div className="access-footer">{footer}</div>}
      </main>
      <footer className="access-links">
        <Link className="focus-ring" to="/gizlilik">Gizlilik</Link>
      </footer>
    </div>
  )
}

export function PasswordField({ label = 'Şifre', newPassword = false, ...props }) {
  const [visible, setVisible] = useState(false)
  const Visibility = visible ? EyeOff : Eye
  return (
    <Field label={label}>
      {({ id }) => (
        <div className="access-password">
          <Input
            id={id}
            icon={Lock}
            required
            type={visible ? 'text' : 'password'}
            autoComplete={newPassword ? 'new-password' : 'current-password'}
            minLength={newPassword ? 6 : undefined}
            placeholder={newPassword ? 'En az 6 karakter' : 'Şifreni gir'}
            {...props}
          />
          <button
            type="button"
            className="focus-ring"
            aria-label={visible ? 'Şifreyi gizle' : 'Şifreyi göster'}
            aria-controls={id}
            onClick={() => setVisible(current => !current)}
          >
            <Visibility size={19} />
          </button>
        </div>
      )}
    </Field>
  )
}
