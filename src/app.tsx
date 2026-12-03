import { useEffect } from 'react'
import { AdPanel } from './components/layout/ad-panel'
import { ControlsSheet } from './components/layout/controls-sheet'
import { Header } from './components/layout/header'
import { Sidebar } from './components/layout/sidebar'
import { ViewportHint } from './components/layout/viewport-hint'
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
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' && e.key.toLowerCase() !== 'y') return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      const redo = e.key.toLowerCase() === 'y' || e.shiftKey
      if (redo) useHistory.getState().redo()
      else useHistory.getState().undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // min max used for responsive sizing
  return (
    <div className="grid h-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-surface-1">
      <Header />
      <div className="grid min-h-0 min-w-0 grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden md:grid-cols-[minmax(0,288px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <Sidebar />
        <main className="relative min-h-0 min-w-0 overflow-hidden">
          <Scene />
          <ViewportHint className="absolute bottom-[88px] right-3 max-w-[70vw] text-right md:bottom-3" />
          <div className="absolute bottom-3 left-3 hidden md:block">
            <AdPanel />
          </div>
          <ControlsSheet />
        </main>
      </div>
      <FeedbackHost />
    </div>
  )
}
