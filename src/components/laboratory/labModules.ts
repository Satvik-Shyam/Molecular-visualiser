import {
  moleculeBuilderModule,
  moleculeExplorerModule,
  molecularLibraryModule,
  reactionLabModule,
  speciesExplorerModule,
  whatIfLabModule,
} from './moduleMetadata'
import type { LabModuleDefinition } from '../../types/app'

export const labModules: readonly LabModuleDefinition[] = [
  moleculeExplorerModule,
  molecularLibraryModule,
  speciesExplorerModule,
  whatIfLabModule,
  moleculeBuilderModule,
  reactionLabModule,
]
