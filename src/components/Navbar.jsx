import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { moduleForPath, MODULES } from '../lib/productScope'
import { CalendarClock, CalendarDays, Command, Search } from 'lucide-react'
import ProfileMenu from './ProfileMenu'
import AccountNotificationCenter from './notifications/TeacherNotificationCenter'
import Logo from './ui/Logo'
import SoftIcon from './ui/SoftIcon'
import { useAuth } from '../context/AuthContext'
import { navForRole } from '../lib/navigation'
import { captureStudentProfile, isProductCapture } from '../lib/productCapture'
import { resolveExamCountdown } from '../lib/examProfile'

/** Panel üst çubuğu. Arama, kullanıcının rolüne açık sayfalarda gezinir. */
export default function Navbar({ title, action, compact = false, appearanceAction }) {
  const { profile } = useAuth()
  const { pathname } = useLocation()
  const privateArea = MODULES[moduleForPath(pathname)]?.privateLesson === true
  const visibleProfile = isProductCapture()
    ? { ...(profile ?? {}), ...captureStudentProfile() }
    : profile
  const items = useMemo(() => navForRole(visibleProfile?.role ?? 'student'), [visibleProfile?.role])
  const examCountdown = resolveExamCountdown(visibleProfile)
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [mobileSearch, setMobileSearch] = useState(false)
  const inputRef = useRef(null)
  const searchButtonRef = useRef(null)

  const today = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  }).format(new Date())

  const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR')
  const results = normalizedQuery
    ? items.filter((item) => item.label.toLocaleLowerCase('tr-TR').includes(normalizedQuery)).slice(0, 6)
    : []

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const hasToggle = compact && searchButtonRef.current?.getClientRects().length
        if (compact && !hasToggle && !inputRef.current?.getClientRects().length) return
        event.preventDefault()
        if (hasToggle) setMobileSearch(true)
        else inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [compact])

  useEffect(() => {
    if (mobileSearch) inputRef.current?.focus()
  }, [mobileSearch])

  function closeMobileSearch() {
    setMobileSearch(false)
    setFocused(false)
    searchButtonRef.current?.focus()
  }

  return (
    <header className="panel-topbar relative z-sticky pt-safe-top lg:sticky lg:top-0">
      <div className="panel-topbar-row flex min-h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="panel-title flex min-w-0 items-center gap-3 lg:hidden">
          <Logo size="sm" markOnly variant="panel" />
          <span className="hidden max-w-[8rem] truncate text-sm font-extrabold text-ink min-[480px]:inline sm:max-w-none">
            {title}
          </span>
        </div>

        <div className="panel-search-wrap relative hidden w-full max-w-[49rem] lg:block" id={compact ? 'student-workspace-search' : undefined}
          data-mobile-open={compact ? mobileSearch : undefined}
          onBlur={compact ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) } : undefined}
          onKeyDown={(event) => { if (mobileSearch && event.key === 'Escape') closeMobileSearch() }}>
          <label className="panel-search flex items-center gap-3 rounded-input px-3 py-2.5">
            <SoftIcon icon={Search} tone="mint" size="md" />
            <span className="min-w-0 flex-1">
              <span className="sr-only">DrKoç'ta ara</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={compact ? undefined : () => window.setTimeout(() => setFocused(false), 120)}
                className="mt-0.5 w-full border-0 bg-transparent p-0 text-sm font-semibold text-ink outline-none placeholder:text-ink/38"
                placeholder="Panelde ara"
                aria-label="Panelde ara"
              />
            </span>
            <span className="panel-search-shortcut inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-ink/38">
              <Command className="h-3 w-3" />K
            </span>
          </label>
          {focused && results.length > 0 && (
            <div className="panel-search-results absolute inset-x-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl p-2">
              {results.map(({ to, label, Icon, tone }) => (
                <Link key={to} to={to} onClick={compact ? () => { setMobileSearch(false); setFocused(false); setQuery('') } : undefined}
                  className="flex items-center gap-3 rounded-xl p-2.5 text-sm font-bold text-ink/72 hover:bg-[#f4f6f2] hover:text-ink">
                  <SoftIcon icon={Icon} tone={tone} size="xs" />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {compact && action && <div className="student-top-action">{action}</div>}
        <div className="panel-account-actions ml-auto flex shrink-0 items-center gap-2">
          {compact && (
            <button ref={searchButtonRef} type="button" className="student-search-toggle lg:hidden" aria-expanded={mobileSearch}
              aria-controls="student-workspace-search" aria-label={mobileSearch ? 'Aramayı kapat' : 'Panelde ara'}
              onClick={mobileSearch ? closeMobileSearch : () => setMobileSearch(true)}>
              <Search aria-hidden="true" />
            </button>
          )}
          {examCountdown && !examCountdown.passed && (
            <Link
              to="/profil"
              className="panel-exam-chip hidden items-center gap-2.5 rounded-2xl px-2.5 py-2 md:flex"
              aria-label={`${examCountdown.label} sınavına ${examCountdown.daysLeft} gün kaldı`}
            >
              <span className="panel-exam-chip__icon grid h-9 w-9 place-items-center rounded-xl">
                <CalendarClock className="h-[18px] w-[18px]" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/42">
                  {examCountdown.label} sınavına
                </span>
                <strong className="mt-0.5 block text-sm font-extrabold text-ink">
                  {examCountdown.daysLeft} gün kaldı
                </strong>
              </span>
            </Link>
          )}
          <div className="panel-date-chip hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-ink/62 xl:flex">
            <CalendarDays className="h-4 w-4 text-[#e88b36]" strokeWidth={2.2} aria-hidden="true" />
            <span className="capitalize">{today}</span>
          </div>
          {appearanceAction}
          {!compact && action}
          {['teacher', 'student'].includes(visibleProfile?.role) && <AccountNotificationCenter key={privateArea ? 'private' : 'core'} privateArea={privateArea} />}
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
