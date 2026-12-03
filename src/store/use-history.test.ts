import { beforeEach, describe, expect, it } from 'vitest'
import { useBuildStore } from './use-build-store'
import { useHistory } from './use-history'

describe('useHistory', () => {
  beforeEach(() => {
    useBuildStore.getState().reset()
    useHistory.setState({ past: [], future: [] })
  })

  it('undoes and redoes build changes', () => {
    const start = useBuildStore.getState().rackU
    useBuildStore.getState().setRackU(start + 2)
    expect(useHistory.getState().past).toHaveLength(1)
    useHistory.getState().undo()
    expect(useBuildStore.getState().rackU).toBe(start)
    useHistory.getState().redo()
    expect(useBuildStore.getState().rackU).toBe(start + 2)
  })

  it('does not record viewing state', () => {
    useBuildStore.getState().selectPart('x')
    expect(useHistory.getState().past).toHaveLength(0)
  })

  it('clears redo after a new change', () => {
    const start = useBuildStore.getState().rackU
    useBuildStore.getState().setRackU(start + 1)
    useHistory.getState().undo()
    useBuildStore.getState().setRackU(start + 3)
    expect(useHistory.getState().future).toHaveLength(0)
  })
})
