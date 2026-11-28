import { Badge } from '../../ui/Badge'
import { getElementInfo } from '../../../chemistry/elements/elementData'
import { useViewerStore } from '../../../hooks/useAppStore'
import { MOLECULAR_GEOMETRY_LABELS } from '../../../types/molecularLibrary'

export function MoleculeExplorerModule() {
  const activeMolecule = useViewerStore((state) => state.activeMolecule)
  const selectedAtomId = useViewerStore((state) => state.selectedAtomId)
  const selectedAtom = activeMolecule.atoms.find(
    (atom) => atom.id === selectedAtomId,
  )

  return (
    <div className="lab-floating-panel pointer-events-auto absolute bottom-4 left-4 z-10 max-w-xl p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-base font-semibold text-slate-100">
          {activeMolecule.name}
        </h2>
        <Badge>{activeMolecule.formula}</Badge>
        <Badge tone="neutral">
          {MOLECULAR_GEOMETRY_LABELS[activeMolecule.geometry.kind]}
        </Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        {selectedAtom
          ? `${getElementInfo(selectedAtom.element).name} atom selected. Details are shown in the information panel.`
          : activeMolecule.properties.description}
      </p>
      <p className="mt-1.5 text-[0.65rem] text-slate-500">
        Click an atom to inspect it. Drag to orbit, scroll to zoom, and
        right-drag to pan.
      </p>
    </div>
  )
}
