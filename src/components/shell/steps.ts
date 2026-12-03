import { Bookmark, Frame, Layers, Palette, ClipboardCheck } from 'lucide-react'
import type { MessageKey } from '../../i18n'
import type { Step } from '../../store/use-workspace'

export const STEP_META: Record<Step, { label: MessageKey; hint: MessageKey; icon: typeof Frame }> = {
  frame: { label: 'stepFrame', hint: 'stepFrameHint', icon: Frame },
  layout: { label: 'stepLayout', hint: 'stepLayoutHint', icon: Layers },
  style: { label: 'stepStyle', hint: 'stepStyleHint', icon: Palette },
  review: { label: 'stepReview', hint: 'stepReviewHint', icon: ClipboardCheck },
  library: { label: 'library', hint: 'stepLibraryHint', icon: Bookmark },
}
