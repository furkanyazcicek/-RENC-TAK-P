import { useState } from 'react'
import { cn } from '../../lib/cn'
import Navbar from '../Navbar'
import MobileNav from './MobileNav'
import Sidebar from './Sidebar'
import StudentLiquidShell from './StudentLiquidShell'
import { PageLoader } from './Spinner'
import { useStudentTheme } from './studentTheme'
import useUnreadMessageCount from '../../hooks/useUnreadMessageCount'

/**
 * AppShell — her iç sayfanın ortak iskeleti.
 *
 *   <AppShell title="Ödevler" subtitle="Sana atanan ödevler" loading={loading}>
 *     …sayfa içeriği…
 *   </AppShell>
 *
 * Tek yerde çözülenler: Aurora zemin, sidebar (lg+), üst şerit, mobil alt
 * gezinme, genişlik, iç boşluk ve yüklenme durumu.
 *
 * width: default (76rem) | narrow (56rem) | wide (tam genişlik)
 * showPageIntro: Sayfa DashboardHero ile açılıyorsa aynı başlığı ikinci kez
 * göstermemek için false verilir. Navbar başlığı görünmeye devam eder.
 *
 * KATMAN DÜZENİ — sırası önemli:
 *   AuroraBackground  z-0   (fixed, dekoratif)
 *   Sidebar / Navbar  z-30  (sticky/fixed)
 *   <main>            z-10  (içerik)
 * Aurora katmanı negatif z-index'e alınamaz; alınırsa üst öğelerin blok
 * arka planı onu örter (boyama sırası). Bu yüzden içerik z-10'a çıkarıldı.
 */

const WIDTHS = {
  default: 'max-w-content',
  narrow: 'max-w-4xl',
  wide: 'max-w-[100rem]',
}

export default function AppShell({
  title,
  subtitle,
  headerAction,
  loading = false,
  loadingLabel,
  width = 'default',
  showPageIntro = true,
  className,
  contextContent,
  children,
}) {
  const unreadMessageCount = useUnreadMessageCount()
  const studentTheme = useStudentTheme()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('drkoc-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })

  function toggleSidebar() {
    const next = !sidebarCollapsed
    setSidebarCollapsed(next)
    try {
      localStorage.setItem('drkoc-sidebar-collapsed', String(next))
    } catch {
      // Tarayıcı depolamayı engellese de panel açılıp kapanabilsin.
    }
  }

  if (loading) return <PageLoader label={loadingLabel} />

  if (studentTheme) return (
    <StudentLiquidShell {...{ title, subtitle, headerAction, width, showPageIntro, className, contextContent }}>
      {children}
    </StudentLiquidShell>
  )

  return (
    <div className="panel-workspace-bg relative min-h-screen app-soft-panel-theme">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        unreadMessageCount={unreadMessageCount}
      />

      <div className={cn(
        'relative transition-[padding-left] duration-200 ease-out motion-reduce:transition-none',
        sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-[16.875rem]'
      )}>
        <Navbar title={title} subtitle={subtitle} action={headerAction} />

        <main
          className={cn(
            'relative z-10 mx-auto flex w-full flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 lg:px-8 lg:py-9',
            /* Mobilde alt gezinme çubuğunun altında içerik kalmasın */
            'pb-28 lg:pb-12',
            'animate-fade-in',
            WIDTHS[width] ?? WIDTHS.default,
            className
          )}
        >
          {showPageIntro && (
            <div className="panel-page-intro flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="panel-page-kicker">Çalışma alanı</p>
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
              </div>
            </div>
          )}
          {children}
        </main>
      </div>

      <MobileNav unreadMessageCount={unreadMessageCount} />
    </div>
  )
}
