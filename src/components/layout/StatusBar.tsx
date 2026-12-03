import { Badge, type BadgeTone } from '../ui/Badge'
import { validateValence } from '../../chemistry/validation/valence'
import { validateReactionCached } from '../../chemistry/reactions/reactionValidationCache'
import { REACTIONS } from '../../data/reactions/reactions'
import {
  useBuilderStore,
  useReactionStore,
  useUiStore,
  useViewerStore,
  useWhatIfStore,
} from '../../hooks/useAppStore'
import { useSpeciesExplorerStore } from '../../store/slices/speciesExplorerSlice'
import { getChemicalSpeciesById } from '../../data/chemicalSpecies/speciesRegistry'
import { labModules } from '../laboratory/labModules'

export function StatusBar() {
  const activeModuleId = useUiStore((state) => state.activeModule)
  const viewerMolecule = useViewerStore((state) => state.activeMolecule)
  const viewerSelectedAtomId = useViewerStore((state) => state.selectedAtomId)
  const builderMolecule = useBuilderStore((state) => state.molecule)
  const builderStatus = useBuilderStore((state) => state.statusMessage)
  const whatIfMolecule = useWhatIfStore((state) => state.modifiedMolecule)
  const whatIfDipole = useWhatIfStore((state) => state.modifiedDipole)
  const reactionId = useReactionStore((state) => state.reactionId)
  const reactionPercent = useReactionStore((state) =>
    Math.round(state.progress * 100),
  )
  const activeModule =
    labModules.find((module) => module.id === activeModuleId) ?? labModules[0]
  const isBuilder = activeModule.id === 'molecule-builder'
  const isWhatIf = activeModule.id === 'what-if-lab'
  const isReaction = activeModule.id === 'reaction-lab'
  const isSpecies = activeModule.id === 'species-explorer'
  const selectedSpeciesId = useSpeciesExplorerStore((state) => state.selectedSpeciesId)
  const selectedSpecies = selectedSpeciesId ? getChemicalSpeciesById(selectedSpeciesId) : undefined
  const reaction =
    REACTIONS.find((candidate) => candidate.id === reactionId) ?? REACTIONS[0]
  const reactionValid = validateReactionCached(reaction).valid
  const activeViewerMolecule = isWhatIf ? whatIfMolecule : viewerMolecule
  const viewerHasSelection = activeViewerMolecule.atoms.some(
    (atom) => atom.id === viewerSelectedAtomId,
  )
  const warningCount = isBuilder ? validateValence(builderMolecule).length : 0

  let tone: BadgeTone = 'neutral'
  let detail = 'No atom selected'
  let statusLabel = 'Viewer active'

  if (isBuilder) {
    tone = warningCount > 0 ? 'warning' : 'success'
    detail = `${builderMolecule.atoms.length} atoms · ${builderMolecule.bonds.length} bonds · ${warningCount} warnings`
    statusLabel = 'Builder active'
  } else if (isReaction) {
    tone = reactionValid ? 'success' : 'danger'
    detail = reactionValid
      ? 'Balanced · atom identity preserved'
      : 'Reaction validation issue'
    statusLabel = 'Reaction Lab active'
  } else if (isSpecies) {
    tone = 'accent'
    detail = 'PubChem data · educational explanation'
    statusLabel = 'Species Explorer active'
  } else if (isWhatIf) {
    tone = whatIfDipole.polar ? 'warning' : 'success'
    detail = `${whatIfDipole.polar ? 'Polar' : 'Effectively nonpolar'} · ${whatIfDipole.magnitude.toFixed(2)} model units`
    statusLabel = 'What-If active'
  } else if (viewerHasSelection) {
    tone = 'accent'
    detail = 'Atom selected'
  }

  const centerDetail = isBuilder
    ? builderStatus
    : isReaction
      ? `${reaction.name} · ${reactionPercent}%`
      : isSpecies
        ? selectedSpecies ? `${selectedSpecies.name} · ${selectedSpecies.displayFormula}` : 'Search species, inspect 3D structure, and review formation'
      : `${activeViewerMolecule.name} · ${activeViewerMolecule.formula}`

  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-500">
      <div className="flex items-center gap-2">
        <span
          className={cnStatusDot(tone)}
        />
        <span>{statusLabel}</span>
      </div>
      <span className="max-w-[45vw] truncate">{centerDetail}</span>
      <Badge tone={tone}>{detail}</Badge>
      <span className="hidden sm:inline">{activeModule.label}</span>
    </footer>
  )
}

function cnStatusDot(tone: BadgeTone): string {
  if (tone === 'success') {
    return 'h-2 w-2 rounded-full bg-emerald-400'
  }

  if (tone === 'warning') {
    return 'h-2 w-2 rounded-full bg-amber-400'
  }

  if (tone === 'danger') {
    return 'h-2 w-2 rounded-full bg-red-400'
  }

  if (tone === 'accent') {
    return 'h-2 w-2 rounded-full bg-cyan-400'
  }

  return 'h-2 w-2 rounded-full bg-slate-600'
}
