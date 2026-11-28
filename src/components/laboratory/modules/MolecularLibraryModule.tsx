import { Check, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  MOLECULAR_GEOMETRY_LABELS,
  type PolarityClassification,
} from '../../../types/molecularLibrary'
import {
  MOLECULAR_LIBRARY,
  searchLibraryMolecules,
} from '../../../data/molecules/molecularLibrary'
import { useViewerStore } from '../../../hooks/useAppStore'
import { Badge, type BadgeTone } from '../../ui/Badge'
import { cn } from '../../../utils/cn'

const POLARITY_BADGE_TONES: Record<PolarityClassification, BadgeTone> = {
  polar: 'warning',
  nonpolar: 'success',
}

export function MolecularLibraryModule() {
  const [query, setQuery] = useState('')
  const activeMoleculeId = useViewerStore((state) => state.activeMolecule.id)
  const setActiveMolecule = useViewerStore((state) => state.setActiveMolecule)
  const molecules = useMemo(() => searchLibraryMolecules(query), [query])

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
      <section
        aria-label="Molecular library"
        className="lab-floating-panel pointer-events-auto absolute bottom-3 left-3 top-3 z-10 flex w-[min(22rem,calc(100%-1.5rem))] flex-col overflow-hidden sm:bottom-4 sm:left-4 sm:top-4"
      >
        <header className="border-b border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Molecular library
            </h2>
            <Badge tone="neutral">{MOLECULAR_LIBRARY.length} molecules</Badge>
          </div>

          <label className="mt-3 block">
            <span className="sr-only">Search molecules by name or formula</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or formula"
                className="w-full rounded-lg border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none focus-visible:shadow-none"
              />
            </span>
          </label>

          <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
            Selecting a card loads its graph into the shared 3D viewer.
          </p>
        </header>

        <div className="lab-scroll-area flex-1 space-y-2 p-3">
          {molecules.length === 0 ? (
            <p className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-400">
              No molecules match that search. Try a name such as water or a
              formula such as CO₂.
            </p>
          ) : (
            molecules.map((molecule) => {
              const isActive = molecule.id === activeMoleculeId
              const polarity = molecule.properties.polarity.classification

              return (
                <button
                  key={molecule.id}
                  type="button"
                  onClick={() => setActiveMolecule(molecule)}
                  aria-pressed={isActive}
                  className={cn(
                    'w-full rounded-lg border p-3 text-left transition-colors',
                    isActive
                      ? 'border-cyan-400/50 bg-cyan-400/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-100">
                        {molecule.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {molecule.molecularWeight.toFixed(3)} g/mol ·{' '}
                        {molecule.atoms.length} atoms · {molecule.bonds.length}{' '}
                        bonds
                      </span>
                    </div>
                    {isActive && (
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-400/20 text-cyan-200">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge>{molecule.formula}</Badge>
                    <Badge tone="neutral">
                      {MOLECULAR_GEOMETRY_LABELS[molecule.geometry.kind]}
                    </Badge>
                    <Badge tone={POLARITY_BADGE_TONES[polarity]}>{polarity}</Badge>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {molecule.properties.description}
                  </p>
                </button>
              )
            })
          )}
        </div>

        <footer className="border-t border-slate-800 p-3 text-[0.65rem] leading-relaxed text-slate-500">
          Drag to orbit · scroll to zoom · right-drag to pan
        </footer>
      </section>
    </div>
  )
}
