import { BuilderInfoPanel } from '../builder/BuilderInfoPanel'
import { ReactionInfoPanel } from './ReactionInfoPanel'
import { ViewerInfoPanel } from './ViewerInfoPanel'
import { WhatIfInfoPanel } from './WhatIfInfoPanel'
import { SpeciesInfoPanel } from './SpeciesInfoPanel'
import type { LabModuleDefinition } from '../../types/app'

interface InfoPanelProps {
  module: LabModuleDefinition
}

export function InfoPanel({ module }: InfoPanelProps) {
  if (module.id === 'molecule-builder') {
    return <BuilderInfoPanel module={module} />
  }

  if (module.id === 'what-if-lab') {
    return <WhatIfInfoPanel module={module} />
  }

  if (module.id === 'reaction-lab') {
    return <ReactionInfoPanel module={module} />
  }

  if (module.id === 'species-explorer') {
    return <SpeciesInfoPanel module={module} />
  }

  return <ViewerInfoPanel module={module} />
}
