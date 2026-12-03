import type { Atom, Molecule } from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import type { ChemicalSpeciesReference, FormationStage } from '../../types/chemicalSpecies'

function atom(id: string, element: Atom['element'], x: number, y: number, z: number): Atom {
  return { id, element, position: { x, y, z } }
}

function mol(
  id: string,
  name: string,
  formula: string,
  atoms: Atom[],
  bonds: Molecule['bonds'] = [],
): Molecule {
  return {
    id,
    name,
    formula,
    molecularWeight: calculateMolecularWeight(atoms),
    atoms,
    bonds,
  }
}

function singleAtomIon(
  id: string,
  name: string,
  formula: string,
  element: Atom['element'],
): Molecule {
  return mol(id, name, formula, [atom(`${id}-a1`, element, 0, 0, 0)])
}

const fluorideFormation: FormationStage[] = [
  {
    id: 'f-1',
    label: 'Neutral fluorine atom',
    explanation: 'A neutral fluorine atom has 9 protons and 9 electrons, with 7 valence electrons.',
    molecule: singleAtomIon('formation-fluoride-neutral', 'Fluorine atom', 'F', 'F'),
    highlightAtomIds: ['formation-fluoride-neutral-a1'],
  },
  {
    id: 'f-2',
    label: 'Electron gain',
    explanation: 'Fluorine is highly electronegative and can gain one electron to complete its valence shell.',
    molecule: singleAtomIon('formation-fluoride-gain', 'Fluorine gaining electron', 'F + e⁻', 'F'),
    highlightAtomIds: ['formation-fluoride-gain-a1'],
  },
  {
    id: 'f-3',
    label: 'Fluoride ion',
    explanation: 'After gaining one electron, the species has 10 electrons and 9 protons, giving a 1− charge.',
    molecule: singleAtomIon('formation-fluoride-ion', 'Fluoride ion', 'F⁻', 'F'),
    highlightAtomIds: ['formation-fluoride-ion-a1'],
  },
]

const chlorideFormation: FormationStage[] = [
  {
    id: 'cl-1',
    label: 'Neutral chlorine atom',
    explanation: 'A neutral chlorine atom has 17 protons and 17 electrons, with 7 valence electrons.',
    molecule: singleAtomIon('formation-chloride-neutral', 'Chlorine atom', 'Cl', 'Cl'),
    highlightAtomIds: ['formation-chloride-neutral-a1'],
  },
  {
    id: 'cl-2',
    label: 'Electron gain',
    explanation: 'Chlorine can gain one electron to achieve a stable noble-gas-like valence configuration.',
    molecule: singleAtomIon('formation-chloride-gain', 'Chlorine gaining electron', 'Cl + e⁻', 'Cl'),
    highlightAtomIds: ['formation-chloride-gain-a1'],
  },
  {
    id: 'cl-3',
    label: 'Chloride ion',
    explanation: 'The extra electron gives chloride a net 1− charge.',
    molecule: singleAtomIon('formation-chloride-ion', 'Chloride ion', 'Cl⁻', 'Cl'),
    highlightAtomIds: ['formation-chloride-ion-a1'],
  },
]

function makeConceptualPolyatomicStages(
  prefix: string,
  name: string,
  formula: string,
  atoms: Atom[],
  bonds: Molecule['bonds'],
  notes: [string, string, string],
): FormationStage[] {
  return [
    {
      id: `${prefix}-1`,
      label: 'Constituent atoms',
      explanation: notes[0],
      molecule: mol(`${prefix}-atoms`, `${name} atoms`, formula, atoms.map((a, i) => ({ ...a, id: `${prefix}-a${i + 1}`, position: { x: a.position.x * 1.6, y: a.position.y * 1.6, z: a.position.z * 1.6 } }))),
    },
    {
      id: `${prefix}-2`,
      label: 'Bonding arrangement',
      explanation: notes[1],
      molecule: mol(`${prefix}-bonded`, `${name} bonding`, formula, atoms.map((a, i) => ({ ...a, id: `${prefix}-b${i + 1}` })), bonds.map((b, i) => ({ ...b, id: `${prefix}-bond-${i + 1}`, sourceId: `${prefix}-b${Number(b.sourceId.split('-').pop())}`, targetId: `${prefix}-b${Number(b.targetId.split('-').pop())}` }))),
    },
    {
      id: `${prefix}-3`,
      label: 'Charged species',
      explanation: notes[2],
      molecule: mol(`${prefix}-ion`, name, formula, atoms.map((a, i) => ({ ...a, id: `${prefix}-c${i + 1}` })), bonds.map((b, i) => ({ ...b, id: `${prefix}-bond-${i + 1}`, sourceId: `${prefix}-c${Number(b.sourceId.split('-').pop())}`, targetId: `${prefix}-c${Number(b.targetId.split('-').pop())}` }))),
    },
  ]
}

// Placeholder atom layouts for conceptual formation; actual 3D structure comes from PubChem when available.
const nitrateAtoms: Atom[] = [atom('n-1', 'N', 0, 0, 0), atom('n-2', 'O', 1.22, 0, 0), atom('n-3', 'O', -0.61, 1.06, 0), atom('n-4', 'O', -0.61, -1.06, 0)]
const nitrateBonds: Molecule['bonds'] = [{ id: 'nb-1', sourceId: 'n-1', targetId: 'n-2', order: 'double' }, { id: 'nb-2', sourceId: 'n-1', targetId: 'n-3', order: 'single' }, { id: 'nb-3', sourceId: 'n-1', targetId: 'n-4', order: 'single' }]

const nitriteAtoms: Atom[] = [atom('ni-1', 'N', 0, 0, 0), atom('ni-2', 'O', 1.2, 0.2, 0), atom('ni-3', 'O', -0.7, 0.95, 0)]
const nitriteBonds: Molecule['bonds'] = [{ id: 'nib-1', sourceId: 'ni-1', targetId: 'ni-2', order: 'double' }, { id: 'nib-2', sourceId: 'ni-1', targetId: 'ni-3', order: 'single' }]

const sulfateAtoms: Atom[] = [atom('s-1', 'S', 0, 0, 0), atom('s-2', 'O', 1.42, 0, 0), atom('s-3', 'O', -0.47, 1.34, 0), atom('s-4', 'O', -0.47, -0.67, 1.16), atom('s-5', 'O', -0.47, -0.67, -1.16)]
const sulfateBonds: Molecule['bonds'] = [{ id: 'sb-1', sourceId: 's-1', targetId: 's-2', order: 'double' }, { id: 'sb-2', sourceId: 's-1', targetId: 's-3', order: 'double' }, { id: 'sb-3', sourceId: 's-1', targetId: 's-4', order: 'single' }, { id: 'sb-4', sourceId: 's-1', targetId: 's-5', order: 'single' }]

const phosphateAtoms: Atom[] = [atom('p-1', 'P', 0, 0, 0), atom('p-2', 'O', 1.52, 0, 0), atom('p-3', 'O', -0.51, 1.43, 0), atom('p-4', 'O', -0.51, -0.72, 1.24), atom('p-5', 'O', -0.51, -0.72, -1.24)]
const phosphateBonds: Molecule['bonds'] = [{ id: 'pb-1', sourceId: 'p-1', targetId: 'p-2', order: 'double' }, { id: 'pb-2', sourceId: 'p-1', targetId: 'p-3', order: 'single' }, { id: 'pb-3', sourceId: 'p-1', targetId: 'p-4', order: 'single' }, { id: 'pb-4', sourceId: 'p-1', targetId: 'p-5', order: 'single' }]

const carbonateAtoms: Atom[] = [atom('c-1', 'C', 0, 0, 0), atom('c-2', 'O', 1.29, 0, 0), atom('c-3', 'O', -0.64, 1.11, 0), atom('c-4', 'O', -0.64, -1.11, 0)]
const carbonateBonds: Molecule['bonds'] = [{ id: 'cb-1', sourceId: 'c-1', targetId: 'c-2', order: 'double' }, { id: 'cb-2', sourceId: 'c-1', targetId: 'c-3', order: 'single' }, { id: 'cb-3', sourceId: 'c-1', targetId: 'c-4', order: 'single' }]

const ammoniumAtoms: Atom[] = [atom('am-1', 'N', 0, 0, 0), atom('am-2', 'H', 0.63, 0.63, 0.63), atom('am-3', 'H', -0.63, -0.63, 0.63), atom('am-4', 'H', -0.63, 0.63, -0.63), atom('am-5', 'H', 0.63, -0.63, -0.63)]
const ammoniumBonds: Molecule['bonds'] = [{ id: 'amb-1', sourceId: 'am-1', targetId: 'am-2', order: 'single' }, { id: 'amb-2', sourceId: 'am-1', targetId: 'am-3', order: 'single' }, { id: 'amb-3', sourceId: 'am-1', targetId: 'am-4', order: 'single' }, { id: 'amb-4', sourceId: 'am-1', targetId: 'am-5', order: 'single' }]

const hydroxideAtoms: Atom[] = [atom('oh-1', 'O', 0, 0, 0), atom('oh-2', 'H', 0.97, 0, 0)]
const hydroxideBonds: Molecule['bonds'] = [{ id: 'ohb-1', sourceId: 'oh-1', targetId: 'oh-2', order: 'single' }]

export const CHEMICAL_SPECIES_REGISTRY: readonly ChemicalSpeciesReference[] = [
  {
    id: 'fluoride', name: 'Fluoride', formula: 'F-', displayFormula: 'F⁻', charge: -1, category: 'monatomic-ion',
    aliases: ['fluoride ion', 'f-', 'f⁻'], pubchemCid: 28179,
    description: 'A monatomic anion formed when fluorine gains one electron.',
    formation: { mode: 'curated', title: 'Formation of Fluoride', summary: 'Fluorine gains one electron to form F⁻.', disclaimer: 'Conceptual electron-transfer visualization; not a full reaction mechanism.', stages: fluorideFormation },
    educationalNotes: ['Halide ion', 'High electronegativity origin', 'Common in ionic salts'],
  },
  {
    id: 'chloride', name: 'Chloride', formula: 'Cl-', displayFormula: 'Cl⁻', charge: -1, category: 'monatomic-ion',
    aliases: ['chloride ion', 'cl-', 'cl⁻'], pubchemCid: 312,
    description: 'A monatomic anion formed when chlorine gains one electron.',
    formation: { mode: 'curated', title: 'Formation of Chloride', summary: 'Chlorine gains one electron to form Cl⁻.', disclaimer: 'Conceptual electron-transfer visualization; not a full reaction mechanism.', stages: chlorideFormation },
    educationalNotes: ['Halide ion', 'Major ion in salts and seawater', 'Stable noble-gas-like valence shell'],
  },
  {
    id: 'nitrate', name: 'Nitrate', formula: 'NO3-', displayFormula: 'NO₃⁻', charge: -1, category: 'polyatomic-ion',
    aliases: ['nitrate ion', 'no3-', 'no3⁻'], pubchemCid: 943,
    description: 'A polyatomic ion with trigonal planar geometry and resonance-delocalized negative charge.',
    formation: { mode: 'conceptual', title: 'Formation of Nitrate', summary: 'Nitrogen and oxygen atoms form a trigonal planar arrangement with a delocalized 1− charge.', disclaimer: 'Conceptual structural visualization. Actual nitrate formation depends on chemical environment and reaction pathway.', stages: makeConceptualPolyatomicStages('nitrate', 'Nitrate', 'NO₃⁻', nitrateAtoms, nitrateBonds, ['One nitrogen and three oxygen atoms are the constituents.', 'The atoms arrange in a trigonal planar N–O bonding framework.', 'The extra electron density is delocalized across oxygen atoms, giving an overall 1− charge.']) },
    educationalNotes: ['Trigonal planar', 'Resonance', 'Common in fertilizers'],
  },
  {
    id: 'nitrite', name: 'Nitrite', formula: 'NO2-', displayFormula: 'NO₂⁻', charge: -1, category: 'polyatomic-ion',
    aliases: ['nitrite ion', 'no2-', 'no2⁻'], pubchemCid: 946,
    description: 'A bent polyatomic ion with resonance and a 1− charge.',
    formation: { mode: 'conceptual', title: 'Formation of Nitrite', summary: 'Nitrogen and oxygen form a bent ion with delocalized charge.', disclaimer: 'Conceptual structural visualization. Actual nitrite formation depends on chemical environment and reaction pathway.', stages: makeConceptualPolyatomicStages('nitrite', 'Nitrite', 'NO₂⁻', nitriteAtoms, nitriteBonds, ['One nitrogen and two oxygen atoms are the constituents.', 'The atoms form a bent N–O arrangement due to electron domains around nitrogen.', 'Electron density is delocalized, resulting in an overall 1− charge.']) },
    educationalNotes: ['Bent geometry', 'Resonance', 'Related to nitrate by oxidation state'],
  },
  {
    id: 'sulphate', name: 'Sulphate', formula: 'SO4-2', displayFormula: 'SO₄²⁻', charge: -2, category: 'polyatomic-ion',
    aliases: ['sulfate', 'sulfate ion', 'sulphate ion', 'so4-2', 'so4²⁻'], pubchemCid: 1117,
    description: 'A tetrahedral polyatomic ion with a 2− charge.',
    formation: { mode: 'conceptual', title: 'Formation of Sulphate', summary: 'Sulfur and oxygen form a tetrahedral ion with 2− charge.', disclaimer: 'Conceptual structural visualization. Actual sulfate formation depends on chemical environment and reaction pathway.', stages: makeConceptualPolyatomicStages('sulphate', 'Sulphate', 'SO₄²⁻', sulfateAtoms, sulfateBonds, ['One sulfur and four oxygen atoms are the constituents.', 'The atoms arrange tetrahedrally around sulfur.', 'The overall structure carries a 2− charge distributed over the oxygens.']) },
    educationalNotes: ['Tetrahedral', '2− charge', 'Common in salts and acids'],
  },
  {
    id: 'phosphate', name: 'Phosphate', formula: 'PO4-3', displayFormula: 'PO₄³⁻', charge: -3, category: 'polyatomic-ion',
    aliases: ['phosphate ion', 'po4-3', 'po4³⁻'], pubchemCid: 1061,
    description: 'A tetrahedral polyatomic ion with a 3− charge.',
    formation: { mode: 'conceptual', title: 'Formation of Phosphate', summary: 'Phosphorus and oxygen form a tetrahedral ion with 3− charge.', disclaimer: 'Conceptual structural visualization. Actual phosphate formation depends on chemical environment and reaction pathway.', stages: makeConceptualPolyatomicStages('phosphate', 'Phosphate', 'PO₄³⁻', phosphateAtoms, phosphateBonds, ['One phosphorus and four oxygen atoms are the constituents.', 'The atoms arrange tetrahedrally around phosphorus.', 'The structure carries a 3− charge, commonly represented on oxygen atoms/resonance forms.']) },
    educationalNotes: ['Tetrahedral', '3− charge', 'Biologically important'],
  },
  {
    id: 'carbonate', name: 'Carbonate', formula: 'CO3-2', displayFormula: 'CO₃²⁻', charge: -2, category: 'polyatomic-ion',
    aliases: ['carbonate ion', 'co3-2', 'co3²⁻'], pubchemCid: 19660,
    description: 'A trigonal planar polyatomic ion with resonance and 2− charge.',
    formation: { mode: 'conceptual', title: 'Formation of Carbonate', summary: 'Carbon and oxygen form a trigonal planar ion with delocalized 2− charge.', disclaimer: 'Conceptual structural visualization. Actual carbonate formation depends on chemical environment and reaction pathway.', stages: makeConceptualPolyatomicStages('carbonate', 'Carbonate', 'CO₃²⁻', carbonateAtoms, carbonateBonds, ['One carbon and three oxygen atoms are the constituents.', 'The atoms arrange in a trigonal planar framework.', 'Resonance delocalizes the 2− charge across oxygen atoms.']) },
    educationalNotes: ['Trigonal planar', 'Resonance', 'Found in minerals and buffers'],
  },
  {
    id: 'ammonium', name: 'Ammonium', formula: 'NH4+', displayFormula: 'NH₄⁺', charge: 1, category: 'polyatomic-ion',
    aliases: ['ammonium ion', 'nh4+', 'nh4⁺', 'azanium'], pubchemCid: 223,
    description: 'A tetrahedral cation formed when ammonia accepts a proton.',
    formation: { mode: 'conceptual', title: 'Formation of Ammonium', summary: 'Ammonia accepts a proton to form tetrahedral NH₄⁺.', disclaimer: 'Conceptual structural visualization. Proton transfer depends on acid-base environment.', stages: makeConceptualPolyatomicStages('ammonium', 'Ammonium', 'NH₄⁺', ammoniumAtoms, ammoniumBonds, ['Nitrogen and hydrogen atoms are arranged around a central nitrogen.', 'Four N–H bonds form a tetrahedral geometry.', 'The added proton gives the species an overall 1+ charge.']) },
    educationalNotes: ['Tetrahedral', 'Cation', 'Acid-base conjugate of ammonia'],
  },
  {
    id: 'hydroxide', name: 'Hydroxide', formula: 'OH-', displayFormula: 'OH⁻', charge: -1, category: 'diatomic-ion',
    aliases: ['hydroxide ion', 'oh-', 'oh⁻'], pubchemCid: 961,
    description: 'A diatomic anion consisting of oxygen and hydrogen with a 1− charge.',
    formation: { mode: 'conceptual', title: 'Formation of Hydroxide', summary: 'Oxygen and hydrogen form a covalent bond with an extra electron giving 1− charge.', disclaimer: 'Conceptual structural visualization. Actual hydroxide formation depends on chemical environment.', stages: makeConceptualPolyatomicStages('hydroxide', 'Hydroxide', 'OH⁻', hydroxideAtoms, hydroxideBonds, ['An oxygen atom and hydrogen atom are the constituents.', 'They form a single O–H covalent bond.', 'An extra electron gives the species an overall 1− charge.']) },
    educationalNotes: ['Diatomic ion', 'Strong base in water', 'Important in acid-base chemistry'],
  },
]

export function getChemicalSpeciesById(id: string) {
  return CHEMICAL_SPECIES_REGISTRY.find((s) => s.id === id)
}

export function searchChemicalSpecies(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return CHEMICAL_SPECIES_REGISTRY
  return CHEMICAL_SPECIES_REGISTRY.filter((s) =>
    s.name.toLowerCase().includes(q) ||
    s.formula.toLowerCase().includes(q) ||
    s.displayFormula.toLowerCase().includes(q) ||
    s.aliases.some((a) => a.toLowerCase().includes(q))
  )
}
