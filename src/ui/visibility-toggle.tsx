import { Eye, EyeOff } from 'lucide-react'
import { IconButton } from './button'

interface Props {
  visible: boolean
  onToggle: () => void
}

/** Eye / eye-off button toggling a part's 3D viewport visibility. */
export function VisibilityToggle({ visible, onToggle }: Props) {
  return (
    <IconButton
      label={visible ? 'Hide in viewport' : 'Show in viewport'}
      onClick={onToggle}
      className={visible ? '' : 'text-fg-muted'}
    >
      {visible ? <Eye size={16} strokeWidth={1.5} aria-hidden /> : <EyeOff size={16} strokeWidth={1.5} aria-hidden />}
    </IconButton>
  )
}
