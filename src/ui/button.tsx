import { forwardRef } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: React.ReactNode
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-accent-fg hover:bg-accent/90',
  secondary: 'border border-line/10 bg-surface-3 text-fg hover:bg-surface-3/70',
  ghost: 'text-fg-secondary hover:bg-surface-3 hover:text-fg',
  danger: 'bg-negative text-white hover:bg-negative/90',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-caption pointer-coarse:h-11',
  md: 'h-9 px-4 text-body pointer-coarse:h-11',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, className = '', children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
})

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  active?: boolean
}

/** Square icon-only button; `label` becomes the accessible name and tooltip. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, active, className = '', children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`inline-grid size-8 shrink-0 place-items-center rounded-control transition-colors disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-11 ${
        active ? 'bg-surface-3 text-fg' : 'text-fg-secondary hover:bg-surface-3 hover:text-fg'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
})
