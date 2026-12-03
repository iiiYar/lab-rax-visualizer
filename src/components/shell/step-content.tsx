import { PART_TYPES, shelfHasDeviceSlots } from '../../domain/constants'
import { useBuildStore } from '../../store/use-build-store'
import type { Step } from '../../store/use-workspace'
import { useT } from '../../i18n'
import { SizeControl } from '../controls/size-control'
import { ColorsSection } from '../controls/colors-section'
import { PartControl } from '../controls/part-control'
import { ShelfEditor } from '../controls/shelf-editor'
import { CustomShelvesPanel } from '../controls/custom-shelves-panel'
import { SavedBuilds } from '../controls/saved-builds'
import { DeviceEditor } from '../controls/device-editor'
import { VisibilityToggle } from '../../ui/visibility-toggle'
import { CollapsibleSection } from '../../ui/collapsible-section'
import { AdPanel } from '../layout/ad-panel'
import { ReviewStep } from './review-step'

const FRAME_PARTS = PART_TYPES.filter((p) => p !== 'shelves')

/** The controls for one workflow step. Shared by the desktop panel and the mobile sheet. */
export function StepContent({ step }: { step: Step }) {
  const t = useT()
  const shelvesVisible = useBuildStore((s) => s.visibility.shelves)
  const toggleVisibility = useBuildStore((s) => s.toggleVisibility)
  // Devices only make sense while a shelf type with its own mounting slots is
  // in the build (e.g. a 40mm fan plate) — see SHELF_DEVICE_SLOTS.
  const hasDeviceSlots = useBuildStore((s) => s.shelves.some((sh) => shelfHasDeviceSlots(sh.shelfType)))

  switch (step) {
    case 'frame':
      return (
        <div className="space-y-6">
          <SizeControl />
          <CollapsibleSection title={t('frameParts')}>
            <div className="space-y-1">
              {FRAME_PARTS.map((part) => (
                <PartControl key={part} part={part} mode="frame" />
              ))}
            </div>
          </CollapsibleSection>
        </div>
      )
    case 'layout':
      return (
        <div className="space-y-6">
          <CollapsibleSection
            title={t('stepLayout')}
            action={<VisibilityToggle visible={shelvesVisible} onToggle={() => toggleVisibility('shelves')} />}
          >
            <ShelfEditor />
          </CollapsibleSection>
          {hasDeviceSlots && (
            <CollapsibleSection title={t('devices')}>
              <DeviceEditor />
            </CollapsibleSection>
          )}
          <CustomShelvesPanel />
        </div>
      )
    case 'style':
      return (
        <div className="space-y-6">
          <CollapsibleSection title={t('palette')}>
            <ColorsSection />
          </CollapsibleSection>
          <CollapsibleSection title={t('partColors')}>
            <div className="space-y-1">
              {PART_TYPES.filter((p) => p !== 'shelves').map((part) => (
                <PartControl key={part} part={part} mode="style" />
              ))}
            </div>
          </CollapsibleSection>
        </div>
      )
    case 'review':
      return (
        <div className="space-y-6">
          <ReviewStep />
          <AdPanel variant="inline" />
        </div>
      )
    case 'library':
      return <SavedBuilds />
  }
}
