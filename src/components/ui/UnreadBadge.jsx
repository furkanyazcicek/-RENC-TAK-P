import { cn } from '../../lib/cn'

/** Menü simgesinin üzerinde uygulama rozeti gibi duran okunmamış sayacı. */
export default function UnreadBadge({ count, inline = false, className }) {
  if (!count) return null

  const visibleCount = count > 99 ? '99+' : count

  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none grid min-h-[1.25rem] min-w-[1.25rem] place-items-center rounded-full',
        inline ? 'ml-auto shrink-0' : 'absolute -right-1.5 -top-1.5',
        'bg-rose-700 px-1 text-[11px] font-semibold leading-none text-white',
        'ring-2 ring-surface tabular-nums',
        className
      )}
    >
      {visibleCount}
    </span>
  )
}
