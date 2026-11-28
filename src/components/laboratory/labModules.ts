import {
  challengesModule,
  geometryLabModule,
  moleculeBuilderModule,
  moleculeExplorerModule,
  molecularLibraryModule,
  reactionLabModule,
  vibrationLabModule,
  whatIfLabModule,
} from './moduleMetadata'
import type { LabModuleDefinition } from '../../types/app'

export const labModules: readonly LabModuleDefinition[] = [
  moleculeExplorerModule,
  molecularLibraryModule,
  whatIfLabModule,
  moleculeBuilderModule,
  geometryLabModule,
  vibrationLabModule,
  reactionLabModule,
  challengesModule,
]
