import { cn } from '../../lib/cn'
import SoftIcon from '../ui/SoftIcon'

const ICON_TONES = {
  '#7C3AED': 'indigo',
  '#0891B2': 'aqua',
  '#DB2777': 'raspberry',
  '#D97706': 'amber',
  '#F59E0B': 'amber',
  '#059669': 'sage',
  '#E11D48': 'rose',
}

/**
 * Panel — panellerdeki her grafik/tablo bloğunun ortak çerçevesi.
 *
 * Başlık, sağ üstteki kontrol ve alttaki dipnot tek bir düzende
 * toplanır; böylece on beş ayrı bölüm birbirinin aynı hizada durur.
 *
 *   <Panel title="Net Gelişimi"
 *          icon={TrendingUp} action={<Tabs … />} footnote="Net = D − Y/4">
 *     <Chart />
 *   </Panel>
 */
export default function Panel({
  title,
  icon: Icon,
  /* `iconTone` bir hex renk kabul eder (grafik paletinden gelen seri rengi
     gibi). Verilmezse marka moru kullanılır — ikon rozeti o rengin %10
     saydamıyla dolar, metin rengi olarak da aynı renk kullanılır. */
  iconTone = '#7C3AED',
  action,
  footnote,
  padding = true,
  className,
  bodyClassName,
  children,
}) {
  const tone = ICON_TONES[iconTone] ?? 'slate'

  return (
    <section
      className={cn('panel-editorial-sheet flex min-w-0 flex-col overflow-hidden', className)}
      data-tone={tone}
    >
      {(title || action) && (
        <header className="panel-sheet-header relative flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && <SoftIcon icon={Icon} tone={tone} size="md" />}
            {title && <h3 className="min-w-0 font-display text-[1.05rem] font-semibold leading-snug tracking-[-0.02em] text-ink">{title}</h3>}
          </div>
          {action && <div className="max-w-full shrink-0">{action}</div>}
        </header>
      )}

      <div className={cn('relative flex-1', padding && 'px-5 pb-5 sm:px-6 sm:pb-6', bodyClassName)}>{children}</div>

      {footnote && (
        <p className="panel-sheet-footnote border-t px-5 py-3 text-2xs font-medium leading-relaxed text-ink/58 sm:px-6">
          {footnote}
        </p>
      )}
    </section>
  )
}
