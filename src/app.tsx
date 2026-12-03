import { useEffect } from 'react'
import { ControlsSheet } from './components/layout/controls-sheet'
import { ViewportHint } from './components/layout/viewport-hint'
import { TopBar } from './components/shell/top-bar'
import { StepRail } from './components/shell/step-rail'
import { StepPanel } from './components/shell/step-panel'
import { Scene } from './components/viewer/scene'
import { useCustomShelves } from './store/use-custom-shelves'
import { useHistory } from './store/use-history'
import { FeedbackHost } from './ui/feedback-host'

export default function App() {
  // The owner's shelf catalog is read once, when the app starts.
  useEffect(() => {
    void useCustomShelves.getState().load()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (!(e.ctrlKey || e.metaKey) || (key !== 'z' && key !== 'y')) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      if (key === 'y' || e.shiftKey) useHistory.getState().redo()
      else useHistory.getState().undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-surface-1">
      <TopBar />
      <div className="flex min-h-0 min-w-0 overflow-hidden">
        <StepRail />
        <StepPanel />
        <main className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <Scene />
          <ViewportHint className="absolute bottom-[88px] end-3 max-w-[70vw] md:bottom-3" />
          <ControlsSheet />
        </main>
      </div>
      <FeedbackHost />
    </div>
  )
}
