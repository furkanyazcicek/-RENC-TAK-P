import { forwardRef } from 'react'
import { cn } from '../../lib/cn'
import Spinner from './Spinner'

/**
 * Button — uygulamadaki tüm aksiyonların tek kaynağı.
 *
 * <Button variant="primary" size="md" icon={Plus} loading={saving}>Kaydet</Button>
 *
 * variant: primary | accent | secondary | glass | subtle | ghost | danger | success | link
 * size:    xs | sm | md | lg
 *
 */
const VARIANTS = {
  primary: 'bg-[var(--action-fill)] text-white hover:bg-[var(--action-hover)]',
  accent: 'bg-[var(--action-hover)] text-white hover:brightness-90',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-surface-muted hover:border-brand-400',
  glass: 'bg-surface text-ink border border-line hover:bg-surface-muted',
  subtle: 'bg-brand-100 text-brand-700 hover:bg-brand-200',
  ghost: 'bg-transparent text-ink/75 hover:bg-ink/[0.06] hover:text-ink',
  danger: 'bg-rose-700 text-white hover:bg-rose-800',
  success: 'bg-emerald-700 text-white hover:bg-emerald-800',
  link: 'bg-transparent text-brand-700 hover:underline underline-offset-4 px-0 py-0 h-auto',
}

const SIZES = {
  xs: 'min-h-10 px-3 py-1 text-xs gap-1.5',
  sm: 'min-h-10 px-3 py-2 text-sm',
  md: 'min-h-11 px-4 py-2 text-sm',
  lg: 'min-h-12 px-5 py-2 text-base',
}

const ICON_SIZES = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

const Button = forwardRef(function Button(
  {
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    icon: Icon,
    iconRight: IconRight,
    loading = false,
    fullWidth = false,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref
) {
  const isNativeButton = Component === 'button'

  return (
    <Component
      ref={ref}
      type={isNativeButton ? type : undefined}
      disabled={isNativeButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      data-variant={variant}
      className={cn(
        'btn-base focus-ring',
        VARIANTS[variant] ?? VARIANTS.primary,
        variant !== 'link' && (SIZES[size] ?? SIZES.md),
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Spinner className={ICON_SIZES[size] ?? ICON_SIZES.md} />
      ) : (
        Icon && <Icon className={ICON_SIZES[size] ?? ICON_SIZES.md} strokeWidth={2} aria-hidden="true" />
      )}
      {children}
      {IconRight && !loading && (
        <IconRight className={ICON_SIZES[size] ?? ICON_SIZES.md} strokeWidth={2} aria-hidden="true" />
      )}
    </Component>
  )
})

export default Button

/**
 * IconButton — sadece ikon içeren, kare oranlı aksiyon düğmesi.
 * Erişilebilirlik için `label` zorunludur.
 */
const ICON_BUTTON_SIZES = {
  xs: 'h-10 w-10',
  sm: 'h-10 w-10',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
}

export const IconButton = forwardRef(function IconButton(
  { icon: Icon, label, variant = 'ghost', size = 'sm', className, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      data-variant={variant}
      className={cn(
        'btn-base focus-ring',
        VARIANTS[variant] ?? VARIANTS.ghost,
        ICON_BUTTON_SIZES[size] ?? ICON_BUTTON_SIZES.sm,
        /* Kare düğmede yatay iç boşluk yok, dikey kayma da yok */
        'p-0 hover:translate-y-0',
        className
      )}
      {...props}
    >
      {Icon && <Icon className={ICON_SIZES[size] ?? ICON_SIZES.sm} strokeWidth={2} aria-hidden="true" />}
    </button>
  )
})
