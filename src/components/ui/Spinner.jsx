import { Loader2 } from './ArtIcon.js'
import { readDarkMode } from '../../hooks/useColorMode'
import { cn } from '../../lib/cn'
import Logo from './Logo'
import '../../styles/workspace.css'

/** Küçük, her yerde kullanılabilen yükleniyor göstergesi. */
export default function Spinner({ className, label = 'Yükleniyor' }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        'inline-flex h-4 w-4 shrink-0 items-center justify-center animate-spin',
        className
      )}
    >
      <Loader2 className="h-full w-full" />
    </span>
  )
}

/** Sayfa geçişlerinde aynı işareti ve yüklenen bölümün adını gösterir. */
export function PageLoader({ label = 'Yükleniyor…' }) {
  return (
    <div className="workspace-loader" data-theme={readDarkMode() ? 'dark' : 'light'} role="status" aria-live="polite">
      <Logo variant="panel" size="lg" />
      <div>
        <span className="workspace-loader__drop" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  )
}
