import { cn } from '../../lib/cn'

/**
 * Avatar — isimden baş harf üreten, ismi sabit bir renge eşleyen profil dairesi.
 * Aynı isim her zaman aynı rengi alır, böylece listeler arasında tanınabilir olur.
 */

const PALETTE = [
  'bg-slate-200 text-slate-800',
  'bg-sky-100 text-sky-900',
  'bg-stone-200 text-stone-800',
  'bg-amber-100 text-amber-900',
  'bg-teal-100 text-teal-900',
  'bg-zinc-200 text-zinc-800',
]

const SIZES = {
  xs: 'h-7 w-7 text-2xs',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-lg',
}

function initials(name) {
  if (!name) return '?'
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toLocaleUpperCase('tr-TR')
  return (
    parts[0].charAt(0).toLocaleUpperCase('tr-TR') +
    parts[parts.length - 1].charAt(0).toLocaleUpperCase('tr-TR')
  )
}

function colorFor(name) {
  const key = String(name ?? '')
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 100000
  }
  return PALETTE[hash % PALETTE.length]
}

export default function Avatar({ name, size = 'sm', src, className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name ?? ''}
        className={cn('rounded-full object-cover shrink-0', SIZES[size] ?? SIZES.sm, className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid place-items-center rounded-full font-display font-semibold shrink-0 select-none',
        SIZES[size] ?? SIZES.sm,
        colorFor(name),
        className
      )}
    >
      {initials(name)}
    </span>
  )
}
