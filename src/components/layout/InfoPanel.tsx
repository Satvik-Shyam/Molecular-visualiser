import { BuilderInfoPanel } from '../builder/BuilderInfoPanel'
import { PlannedInfoPanel } from './PlannedInfoPanel'
import { ReactionInfoPanel } from './ReactionInfoPanel'
import { ViewerInfoPanel } from './ViewerInfoPanel'
import { WhatIfInfoPanel } from './WhatIfInfoPanel'
import type { LabModuleDefinition } from '../../types/app'

interface InfoPanelProps {
  module: LabModuleDefinition
}

export function InfoPanel({ module }: InfoPanelProps) {
  if (module.status === 'coming-soon') {
    return <PlannedInfoPanel module={module} />
  }

  if (module.id === 'molecule-builder') {
    return <BuilderInfoPanel module={module} />
  }

  if (module.id === 'what-if-lab') {
    return <WhatIfInfoPanel module={module} />
  }

  if (module.id === 'reaction-lab') {
    return <ReactionInfoPanel module={module} />
  }

  return <ViewerInfoPanel module={module} />
}
