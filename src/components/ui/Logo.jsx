import { cn } from '../../lib/cn'
import './logo.css'

export default function Logo({ size = 'md', markOnly = false, tone = 'default', variant = 'default', className }) {
  return (
    <span
      className={cn('app-wordmark', 'app-wordmark--' + size, tone === 'light' && 'app-wordmark--light', className)}
      data-variant={variant}
      aria-hidden={markOnly || undefined}
    >
      <img src="/images/deniz/ucak.webp" width="40" height="40" alt="" />
      {!markOnly && <span className="app-wordmark__name"><span className="sr-only">Dr. Koç</span></span>}
    </span>
  )
}
