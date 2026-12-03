import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Step = 'frame' | 'layout' | 'style' | 'review' | 'library'

export const STEPS: Step[] = ['frame', 'layout', 'style', 'review']

interface WorkspaceState {
  step: Step
  setStep: (step: Step) => void
}

/** Which workflow step the panel shows. UI-only, kept apart from the build. */
export const useWorkspace = create<WorkspaceState>()(
  persist((set) => ({ step: 'frame', setStep: (step) => set({ step }) }), { name: 'lab-rax-workspace' }),
)
