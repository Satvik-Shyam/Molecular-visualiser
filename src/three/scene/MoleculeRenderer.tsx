import { useMemo } from 'react'
import { getElementInfo } from '../../chemistry/elements/elementData'
import type { Molecule, Vec3 } from '../../chemistry/core/molecule'
import type { RenderingMode } from '../../types/viewer'
import type {
  ReactionAtomVisualState,
  ReactionBondVisualState,
} from '../../types/reaction'
import { Atom, type AtomHighlight } from '../atoms/Atom'
import { MovableAtom } from '../atoms/MovableAtom'
import { Bond, type BondHighlight } from '../bonds/Bond'

interface MoleculeRendererProps {
  molecule: Molecule
  renderingMode: RenderingMode
  selectedAtomId: string | null
  onAtomSelect: (atomId: string) => void
  pendingAtomId?: string | null
  selectedBondId?: string | null
  onBondSelect?: (bondId: string) => void
  movableAtomId?: string | null
  onAtomMove?: (atomId: string, position: Vec3) => void
  onAtomMoveStart?: () => void
  onAtomMoveEnd?: () => void
  atomHighlights?: Readonly<Record<string, ReactionAtomVisualState>>
  bondHighlights?: Readonly<Record<string, ReactionBondVisualState>>
  bondOpacity?: Readonly<Record<string, number>>
}

function toBondHighlight(
  state: ReactionBondVisualState | undefined,
): BondHighlight | null {
  return state === 'breaking' || state === 'forming' || state === 'product'
    ? state
    : null
}

function toAtomHighlight(
  state: ReactionAtomVisualState | undefined,
): AtomHighlight | null {
  return state ?? null
}

export function MoleculeRenderer({
  molecule,
  renderingMode,
  selectedAtomId,
  onAtomSelect,
  pendingAtomId = null,
  selectedBondId = null,
  onBondSelect,
  movableAtomId = null,
  onAtomMove,
  onAtomMoveStart = () => undefined,
  onAtomMoveEnd = () => undefined,
  atomHighlights,
  bondHighlights,
  bondOpacity,
}: MoleculeRendererProps) {
  const atomById = useMemo(
    () => new Map(molecule.atoms.map((atom) => [atom.id, atom])),
    [molecule.atoms],
  )

  const showBonds = renderingMode !== 'space-filling'
  const wireframe = renderingMode === 'wireframe'
  const bondRadius = wireframe ? 0.045 : 0.07

  return (
    <group>
      {showBonds &&
        molecule.bonds.map((bond) => {
          const source = atomById.get(bond.sourceId)
          const target = atomById.get(bond.targetId)

          if (!source || !target) {
            return null
          }

          return (
            <Bond
              key={bond.id}
              bondId={bond.id}
              source={source}
              target={target}
              order={bond.order}
              radius={bondRadius}
              selected={bond.id === selectedBondId}
              highlight={toBondHighlight(bondHighlights?.[bond.id])}
              opacity={bondOpacity?.[bond.id] ?? 1}
              wireframe={wireframe}
              onSelect={onBondSelect}
            />
          )
        })}

      {molecule.atoms.map((atom) => {
        const element = getElementInfo(atom.element)
        const radius =
          renderingMode === 'space-filling'
            ? element.spaceFillingRadius
            : element.ballAndStickRadius
        const highlight: AtomHighlight | null =
          atom.id === pendingAtomId
            ? 'pending'
            : atom.id === selectedAtomId
              ? 'selected'
              : toAtomHighlight(atomHighlights?.[atom.id])

        if (movableAtomId === atom.id && onAtomMove) {
          return (
            <MovableAtom
              key={atom.id}
              atom={atom}
              radius={radius}
              highlight={highlight}
              wireframe={wireframe}
              onSelect={onAtomSelect}
              onMove={onAtomMove}
              onMoveStart={onAtomMoveStart}
              onMoveEnd={onAtomMoveEnd}
            />
          )
        }

        return (
          <Atom
            key={atom.id}
            atom={atom}
            radius={radius}
            highlight={highlight}
            wireframe={wireframe}
            onSelect={onAtomSelect}
          />
        )
      })}
    </group>
  )
}
