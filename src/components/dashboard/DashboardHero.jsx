import { cn } from '../../lib/cn'

/** Çalışma alanının başlığı, bağlamı ve temel ölçümleri. */
const BADGE_TONES = {
  glass: 'border border-[#b79252]/22 bg-[#efe3c9] text-[#76571f]',
  solid: 'border border-ink/10 bg-white/70 text-ink',
  /* Eski çağrılarla uyum */
  amber: 'border border-[#b79252]/22 bg-[#efe3c9] text-[#76571f]',
  brand: 'border border-[#7a6c9b]/20 bg-[#ebe7f1] text-[#63527f]',
}

export default function DashboardHero({
  eyebrow,
  title,
  subtitle,
  avatar,
  badge,
  highlights = [],
  action,
  compact = false,
  asPageHeader = false,
  className,
}) {
  const Heading = asPageHeader ? 'h1' : 'h2'

  return (
    <section
      className={cn(
        'panel-dashboard-hero relative overflow-hidden rounded-panel',
        compact && 'panel-dashboard-hero--compact',
        className
      )}
    >
      <div className="student-dashboard-heading">
        <div className="flex min-w-0 items-start gap-4 sm:gap-5">
          {avatar && (
            <span
              className="panel-overview-avatar grid h-14 w-14 shrink-0 place-items-center rounded-2xl
                         font-display text-xl font-extrabold sm:h-16 sm:w-16"
            >
              {avatar}
            </span>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {eyebrow && (
                <span className="panel-focus-label text-xs font-semibold">
                  {eyebrow}
                </span>
              )}
              {badge && (
                <span
                  className={cn(
                    'student-dashboard-badge rounded px-2 py-1 text-2xs font-semibold',
                    BADGE_TONES[badge.tone] ?? BADGE_TONES.glass
                  )}
                >
                  {badge.label}
                </span>
              )}
            </div>

            <Heading className="student-dashboard-title mt-1.5 font-display text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl lg:text-[2rem]">
              {title}
            </Heading>
            {subtitle && <p className="student-dashboard-subtitle mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-ink/62">{subtitle}</p>}

            {(action || highlights.length > 0) && (
              <div className="student-dashboard-actions mt-4 flex flex-wrap items-center gap-3">
                {action}
                {highlights.map(({ label, value }) => (
                  <div key={label} className="panel-focus-mini">
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
