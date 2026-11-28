import {
  CARBON_DIOXIDE_CARBON_ID,
  CARBON_DIOXIDE_OXYGEN_IDS,
  carbonDioxide,
} from '../molecules/carbonDioxide'
import {
  HYDROGEN_CHLORIDE_CHLORINE_ID,
  HYDROGEN_CHLORIDE_HYDROGEN_ID,
  hydrogenChloride,
} from '../molecules/hydrogenChloride'
import {
  METHANE_CARBON_ID,
  METHANE_HYDROGEN_IDS,
  methane,
} from '../molecules/methane'
import { WATER_HYDROGEN_IDS, WATER_OXYGEN_ID, water } from '../molecules/water'
import type { Atom, Vec3 } from '../../chemistry/core/molecule'
import type {
  ReactionAtomDefinition,
  ReactionDefinition,
  ReactionKeyframe,
  ReactionMoleculeDefinition,
  ReactionSide,
} from '../../types/reaction'
import {
  placeReactionMolecule,
  remapAtomIds,
  reactionChlorine,
  reactionHydrogen,
  reactionOxygen,
} from './reactionStructures'

function getAtom(molecule: { atoms: readonly Atom[] }, id: string): Atom {
  const atom = molecule.atoms.find((candidate) => candidate.id === id)

  if (!atom) {
    throw new Error(`Reaction atom ${id} is missing from its template.`)
  }

  return atom
}

function path(
  start: Vec3,
  approach: Vec3,
  transition: Vec3,
  product: Vec3,
): readonly ReactionKeyframe[] {
  return [
    { time: 0, position: start },
    { time: 0.3, position: approach },
    { time: 0.5, position: transition },
    { time: 0.74, position: product },
    { time: 1, position: product },
  ]
}

function makeAtom(
  id: string,
  element: Atom['element'],
  label: string,
  reactantMoleculeId: string,
  productMoleculeId: string,
  keyframes: readonly ReactionKeyframe[],
): ReactionAtomDefinition {
  return {
    id,
    element,
    label,
    reactantMoleculeId,
    productMoleculeId,
    keyframes,
  }
}

function moleculeDefinition(
  id: string,
  name: string,
  formula: string,
  side: ReactionSide,
  atomIds: readonly string[],
  bondIds: readonly string[],
): ReactionMoleculeDefinition {
  return {
    id,
    name,
    formula,
    side,
    coefficient: 1,
    atomIds,
    bondIds,
  }
}

const hydrogenChlorineHydrogen = placeReactionMolecule(
  reactionHydrogen,
  'hcl-h2',
  { x: -3.2, y: 1.1, z: 0 },
)
const hydrogenChlorineChlorine = placeReactionMolecule(
  reactionChlorine,
  'hcl-cl2',
  { x: 3.2, y: -1.1, z: 0 },
)
const hydrogenChlorideAPlaced = placeReactionMolecule(
  hydrogenChloride,
  'hcl-product-a',
  { x: -2.2, y: 0.7, z: 0 },
)
const hydrogenChlorideBPlaced = placeReactionMolecule(
  hydrogenChloride,
  'hcl-product-b',
  { x: 2.2, y: -0.7, z: 0 },
)

const hclH1 = getAtom(
  hydrogenChlorineHydrogen,
  'hcl-h2-reaction-hydrogen-1',
)
const hclH2 = getAtom(
  hydrogenChlorineHydrogen,
  'hcl-h2-reaction-hydrogen-2',
)
const hclCl1 = getAtom(
  hydrogenChlorineChlorine,
  'hcl-cl2-reaction-chlorine-1',
)
const hclCl2 = getAtom(
  hydrogenChlorineChlorine,
  'hcl-cl2-reaction-chlorine-2',
)
const hydrogenChlorideA = remapAtomIds(hydrogenChlorideAPlaced, {
  [`hcl-product-a-${HYDROGEN_CHLORIDE_HYDROGEN_ID}`]: hclH1.id,
  [`hcl-product-a-${HYDROGEN_CHLORIDE_CHLORINE_ID}`]: hclCl1.id,
})
const hydrogenChlorideB = remapAtomIds(hydrogenChlorideBPlaced, {
  [`hcl-product-b-${HYDROGEN_CHLORIDE_HYDROGEN_ID}`]: hclH2.id,
  [`hcl-product-b-${HYDROGEN_CHLORIDE_CHLORINE_ID}`]: hclCl2.id,
})
const hclProductH1 = getAtom(hydrogenChlorideA, hclH1.id)
const hclProductCl1 = getAtom(hydrogenChlorideA, hclCl1.id)
const hclProductH2 = getAtom(hydrogenChlorideB, hclH2.id)
const hclProductCl2 = getAtom(hydrogenChlorideB, hclCl2.id)

const hydrogenChlorineReaction: ReactionDefinition = {
  id: 'hydrogen-chlorine',
  name: 'Hydrogen + chlorine',
  description:
    'Two diatomic reactants approach, their original bonds break, and two hydrogen chloride molecules form.',
  equation: 'H₂ + Cl₂ → 2HCl',
  summary:
    'One H–H bond and one Cl–Cl bond are replaced by two H–Cl bonds. Every atom is conserved.',
  reactants: [
    moleculeDefinition(
      'hcl-reactant-h2',
      'Hydrogen',
      'H₂',
      'reactant',
      [hclH1.id, hclH2.id],
      [hydrogenChlorineHydrogen.bonds[0].id],
    ),
    moleculeDefinition(
      'hcl-reactant-cl2',
      'Chlorine',
      'Cl₂',
      'reactant',
      [hclCl1.id, hclCl2.id],
      [hydrogenChlorineChlorine.bonds[0].id],
    ),
  ],
  products: [
    moleculeDefinition(
      'hcl-product-a-definition',
      'Hydrogen chloride',
      'HCl',
      'product',
      [hclProductH1.id, hclProductCl1.id],
      [hydrogenChlorideA.bonds[0].id],
    ),
    moleculeDefinition(
      'hcl-product-b-definition',
      'Hydrogen chloride',
      'HCl',
      'product',
      [hclProductH2.id, hclProductCl2.id],
      [hydrogenChlorideB.bonds[0].id],
    ),
  ],
  atoms: [
    makeAtom(
      hclH1.id,
      hclH1.element,
      'H from H₂ → HCl',
      'hcl-reactant-h2',
      'hcl-product-a-definition',
      path(
        hclH1.position,
        { x: -2.35, y: 0.9, z: 0 },
        { x: -1.9, y: 0.65, z: 0 },
        hclProductH1.position,
      ),
    ),
    makeAtom(
      hclH2.id,
      hclH2.element,
      'H from H₂ → HCl',
      'hcl-reactant-h2',
      'hcl-product-b-definition',
      path(
        hclH2.position,
        { x: -1.55, y: 0.9, z: 0 },
        { x: 0.9, y: -0.4, z: 0 },
        hclProductH2.position,
      ),
    ),
    makeAtom(
      hclCl1.id,
      hclCl1.element,
      'Cl from Cl₂ → HCl',
      'hcl-reactant-cl2',
      'hcl-product-a-definition',
      path(
        hclCl1.position,
        { x: 1.55, y: -0.9, z: 0 },
        { x: 0.9, y: 0.2, z: 0 },
        hclProductCl1.position,
      ),
    ),
    makeAtom(
      hclCl2.id,
      hclCl2.element,
      'Cl from Cl₂ → HCl',
      'hcl-reactant-cl2',
      'hcl-product-b-definition',
      path(
        hclCl2.position,
        { x: 2.35, y: -0.9, z: 0 },
        { x: 1.9, y: -0.75, z: 0 },
        hclProductCl2.position,
      ),
    ),
  ],
  bonds: [
    {
      id: hydrogenChlorineHydrogen.bonds[0].id,
      sourceId: hclH1.id,
      targetId: hclH2.id,
      order: 'single',
      side: 'reactant',
      label: 'H–H',
    },
    {
      id: hydrogenChlorineChlorine.bonds[0].id,
      sourceId: hclCl1.id,
      targetId: hclCl2.id,
      order: 'single',
      side: 'reactant',
      label: 'Cl–Cl',
    },
    {
      id: hydrogenChlorideA.bonds[0].id,
      sourceId: hclProductH1.id,
      targetId: hclProductCl1.id,
      order: 'single',
      side: 'product',
      label: 'H–Cl',
    },
    {
      id: hydrogenChlorideB.bonds[0].id,
      sourceId: hclProductH2.id,
      targetId: hclProductCl2.id,
      order: 'single',
      side: 'product',
      label: 'H–Cl',
    },
  ],
  bondEvents: [
    {
      id: 'hcl-break-h-h',
      label: 'H–H bond breaks',
      type: 'break',
      bondId: hydrogenChlorineHydrogen.bonds[0].id,
      startTime: 0.3,
      endTime: 0.48,
    },
    {
      id: 'hcl-break-cl-cl',
      label: 'Cl–Cl bond breaks',
      type: 'break',
      bondId: hydrogenChlorineChlorine.bonds[0].id,
      startTime: 0.3,
      endTime: 0.48,
    },
    {
      id: 'hcl-form-a',
      label: 'First H–Cl bond forms',
      type: 'form',
      bondId: hydrogenChlorideA.bonds[0].id,
      startTime: 0.5,
      endTime: 0.72,
    },
    {
      id: 'hcl-form-b',
      label: 'Second H–Cl bond forms',
      type: 'form',
      bondId: hydrogenChlorideB.bonds[0].id,
      startTime: 0.5,
      endTime: 0.72,
    },
  ],
  stages: [
    {
      id: 'hcl-stage-approach',
      label: 'Approach',
      startTime: 0,
      endTime: 0.3,
      phase: 'reactants',
      explanation:
        'H₂ and Cl₂ move closer. The H–H and Cl–Cl bonds are still intact.',
      eventIds: [],
    },
    {
      id: 'hcl-stage-breaking',
      label: 'Bond breaking',
      startTime: 0.3,
      endTime: 0.48,
      phase: 'breaking',
      explanation:
        'The original H–H and Cl–Cl bonds are shown weakening and disappearing. This is a visual stage model, not a reaction mechanism claim.',
      eventIds: ['hcl-break-h-h', 'hcl-break-cl-cl'],
    },
    {
      id: 'hcl-stage-forming',
      label: 'Bond forming',
      startTime: 0.48,
      endTime: 0.72,
      phase: 'forming',
      explanation:
        'Each hydrogen atom pairs with a chlorine atom to form an H–Cl bond. Atom identity is preserved throughout.',
      eventIds: ['hcl-form-a', 'hcl-form-b'],
    },
    {
      id: 'hcl-stage-products',
      label: 'Products',
      startTime: 0.72,
      endTime: 1,
      phase: 'products',
      explanation:
        'Two hydrogen chloride molecules are present. The product count and element inventory match the balanced equation.',
      eventIds: [],
    },
  ],
  conservationNote:
    'Two H atoms and two Cl atoms enter and leave the animation. No atom is created or removed.',
}

const waterHydrogenA = placeReactionMolecule(reactionHydrogen, 'water-h2-a', {
  x: -4,
  y: 1.6,
  z: 0,
})
const waterHydrogenB = placeReactionMolecule(reactionHydrogen, 'water-h2-b', {
  x: -4,
  y: -1.6,
  z: 0,
})
const waterOxygen = placeReactionMolecule(reactionOxygen, 'water-o2', {
  x: 3,
  y: 0,
  z: 0,
})
const waterProductAPlaced = placeReactionMolecule(water, 'water-product-a', {
  x: -2,
  y: 1.4,
  z: 0,
})
const waterProductBPlaced = placeReactionMolecule(water, 'water-product-b', {
  x: 2,
  y: -1.4,
  z: 0,
})

const waterH1 = getAtom(waterHydrogenA, 'water-h2-a-reaction-hydrogen-1')
const waterH2 = getAtom(waterHydrogenA, 'water-h2-a-reaction-hydrogen-2')
const waterH3 = getAtom(waterHydrogenB, 'water-h2-b-reaction-hydrogen-1')
const waterH4 = getAtom(waterHydrogenB, 'water-h2-b-reaction-hydrogen-2')
const waterO1 = getAtom(waterOxygen, 'water-o2-reaction-oxygen-1')
const waterO2 = getAtom(waterOxygen, 'water-o2-reaction-oxygen-2')
const waterProductA = remapAtomIds(waterProductAPlaced, {
  [`water-product-a-${WATER_OXYGEN_ID}`]: waterO1.id,
  [`water-product-a-${WATER_HYDROGEN_IDS[0]}`]: waterH1.id,
  [`water-product-a-${WATER_HYDROGEN_IDS[1]}`]: waterH2.id,
})
const waterProductB = remapAtomIds(waterProductBPlaced, {
  [`water-product-b-${WATER_OXYGEN_ID}`]: waterO2.id,
  [`water-product-b-${WATER_HYDROGEN_IDS[0]}`]: waterH3.id,
  [`water-product-b-${WATER_HYDROGEN_IDS[1]}`]: waterH4.id,
})
const waterProductAH1 = getAtom(waterProductA, waterH1.id)
const waterProductAH2 = getAtom(waterProductA, waterH2.id)
const waterProductBH1 = getAtom(waterProductB, waterH3.id)
const waterProductBH2 = getAtom(waterProductB, waterH4.id)
const waterProductAO = getAtom(waterProductA, waterO1.id)
const waterProductBO = getAtom(waterProductB, waterO2.id)

const hydrogenOxygenReaction: ReactionDefinition = {
  id: 'hydrogen-oxygen',
  name: 'Hydrogen + oxygen',
  description:
    'Two hydrogen molecules and one oxygen molecule reorganize into two bent water molecules.',
  equation: '2H₂ + O₂ → 2H₂O',
  summary:
    'Two H–H bonds and one O=O bond are replaced by four O–H bonds. Four H atoms and two O atoms are conserved.',
  reactants: [
    moleculeDefinition(
      'water-reactant-h2-a',
      'Hydrogen',
      'H₂',
      'reactant',
      [waterH1.id, waterH2.id],
      [waterHydrogenA.bonds[0].id],
    ),
    moleculeDefinition(
      'water-reactant-h2-b',
      'Hydrogen',
      'H₂',
      'reactant',
      [waterH3.id, waterH4.id],
      [waterHydrogenB.bonds[0].id],
    ),
    moleculeDefinition(
      'water-reactant-o2',
      'Oxygen',
      'O₂',
      'reactant',
      [waterO1.id, waterO2.id],
      [waterOxygen.bonds[0].id],
    ),
  ],
  products: [
    moleculeDefinition(
      'water-product-a-definition',
      'Water',
      'H₂O',
      'product',
      [waterProductAO.id, waterProductAH1.id, waterProductAH2.id],
      waterProductA.bonds.map((bond) => bond.id),
    ),
    moleculeDefinition(
      'water-product-b-definition',
      'Water',
      'H₂O',
      'product',
      [waterProductBO.id, waterProductBH1.id, waterProductBH2.id],
      waterProductB.bonds.map((bond) => bond.id),
    ),
  ],
  atoms: [
    makeAtom(
      waterH1.id,
      waterH1.element,
      'H from H₂ → H₂O',
      'water-reactant-h2-a',
      'water-product-a-definition',
      path(
        waterH1.position,
        { x: -2.2, y: 1.2, z: 0 },
        { x: -1.8, y: 1.6, z: 0 },
        waterProductAH1.position,
      ),
    ),
    makeAtom(
      waterH2.id,
      waterH2.element,
      'H from H₂ → H₂O',
      'water-reactant-h2-a',
      'water-product-a-definition',
      path(
        waterH2.position,
        { x: -1.4, y: 1.2, z: 0 },
        { x: -1.2, y: 1.6, z: 0 },
        waterProductAH2.position,
      ),
    ),
    makeAtom(
      waterH3.id,
      waterH3.element,
      'H from H₂ → H₂O',
      'water-reactant-h2-b',
      'water-product-b-definition',
      path(
        waterH3.position,
        { x: -2.2, y: -1.2, z: 0 },
        { x: -1.8, y: -1.6, z: 0 },
        waterProductBH1.position,
      ),
    ),
    makeAtom(
      waterH4.id,
      waterH4.element,
      'H from H₂ → H₂O',
      'water-reactant-h2-b',
      'water-product-b-definition',
      path(
        waterH4.position,
        { x: -1.4, y: -1.2, z: 0 },
        { x: -1.2, y: -1.6, z: 0 },
        waterProductBH2.position,
      ),
    ),
    makeAtom(
      waterO1.id,
      waterO1.element,
      'O from O₂ → H₂O',
      'water-reactant-o2',
      'water-product-a-definition',
      path(
        waterO1.position,
        { x: -1.2, y: 0.5, z: 0 },
        { x: -1.5, y: 0.8, z: 0 },
        waterProductAO.position,
      ),
    ),
    makeAtom(
      waterO2.id,
      waterO2.element,
      'O from O₂ → H₂O',
      'water-reactant-o2',
      'water-product-b-definition',
      path(
        waterO2.position,
        { x: 1.2, y: -0.5, z: 0 },
        { x: 1.5, y: -0.8, z: 0 },
        waterProductBO.position,
      ),
    ),
  ],
  bonds: [
    {
      id: waterHydrogenA.bonds[0].id,
      sourceId: waterH1.id,
      targetId: waterH2.id,
      order: 'single',
      side: 'reactant',
      label: 'H–H',
    },
    {
      id: waterHydrogenB.bonds[0].id,
      sourceId: waterH3.id,
      targetId: waterH4.id,
      order: 'single',
      side: 'reactant',
      label: 'H–H',
    },
    {
      id: waterOxygen.bonds[0].id,
      sourceId: waterO1.id,
      targetId: waterO2.id,
      order: 'double',
      side: 'reactant',
      label: 'O=O',
    },
    ...waterProductA.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'product' as const,
      label: 'O–H',
    })),
    ...waterProductB.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'product' as const,
      label: 'O–H',
    })),
  ],
  bondEvents: [
    {
      id: 'water-break-h-h-a',
      label: 'First H–H bond breaks',
      type: 'break',
      bondId: waterHydrogenA.bonds[0].id,
      startTime: 0.28,
      endTime: 0.48,
    },
    {
      id: 'water-break-h-h-b',
      label: 'Second H–H bond breaks',
      type: 'break',
      bondId: waterHydrogenB.bonds[0].id,
      startTime: 0.28,
      endTime: 0.48,
    },
    {
      id: 'water-break-o-o',
      label: 'O=O bond breaks',
      type: 'break',
      bondId: waterOxygen.bonds[0].id,
      startTime: 0.28,
      endTime: 0.48,
    },
    ...waterProductA.bonds.map((bond, index) => ({
      id: `water-form-a-${index + 1}`,
      label: `Water A O–H bond ${index + 1} forms`,
      type: 'form' as const,
      bondId: bond.id,
      startTime: 0.5,
      endTime: 0.74,
    })),
    ...waterProductB.bonds.map((bond, index) => ({
      id: `water-form-b-${index + 1}`,
      label: `Water B O–H bond ${index + 1} forms`,
      type: 'form' as const,
      bondId: bond.id,
      startTime: 0.5,
      endTime: 0.74,
    })),
  ],
  stages: [
    {
      id: 'water-stage-approach',
      label: 'Approach',
      startTime: 0,
      endTime: 0.28,
      phase: 'reactants',
      explanation:
        'Two H₂ molecules and one O₂ molecule move together with their original bonds intact.',
      eventIds: [],
    },
    {
      id: 'water-stage-breaking',
      label: 'Bond breaking',
      startTime: 0.28,
      endTime: 0.48,
      phase: 'breaking',
      explanation:
        'The H–H and O=O bonds weaken and disappear in this simplified visualization.',
      eventIds: [
        'water-break-h-h-a',
        'water-break-h-h-b',
        'water-break-o-o',
      ],
    },
    {
      id: 'water-stage-forming',
      label: 'Bond forming',
      startTime: 0.48,
      endTime: 0.74,
      phase: 'forming',
      explanation:
        'Each oxygen atom forms two O–H bonds with hydrogen atoms that came from the H₂ reactants.',
      eventIds: [
        'water-form-a-1',
        'water-form-a-2',
        'water-form-b-1',
        'water-form-b-2',
      ],
    },
    {
      id: 'water-stage-products',
      label: 'Products',
      startTime: 0.74,
      endTime: 1,
      phase: 'products',
      explanation:
        'Two bent water molecules are shown. The four H atoms and two O atoms are unchanged in identity.',
      eventIds: [],
    },
  ],
  conservationNote:
    'Four H atoms and two O atoms enter and leave the animation. Product water molecules reuse those same atom identities.',
}

const combustionMethane = placeReactionMolecule(methane, 'combustion-ch4', {
  x: -3.6,
  y: 0,
  z: 0,
})
const combustionOxygenA = placeReactionMolecule(
  reactionOxygen,
  'combustion-o2-a',
  { x: 3, y: 2.2, z: 0 },
)
const combustionOxygenB = placeReactionMolecule(
  reactionOxygen,
  'combustion-o2-b',
  { x: 3, y: -2.2, z: 0 },
)
const combustionCarbonDioxidePlaced = placeReactionMolecule(
  carbonDioxide,
  'combustion-co2',
  { x: -0.8, y: 0, z: 0 },
)
const combustionWaterAPlaced = placeReactionMolecule(water, 'combustion-water-a', {
  x: 2.5,
  y: 2.5,
  z: 0,
})
const combustionWaterBPlaced = placeReactionMolecule(water, 'combustion-water-b', {
  x: 2.5,
  y: -2.5,
  z: 0,
})

const combustionC = getAtom(
  combustionMethane,
  `combustion-ch4-${METHANE_CARBON_ID}`,
)
const combustionH1 = getAtom(
  combustionMethane,
  `combustion-ch4-${METHANE_HYDROGEN_IDS[0]}`,
)
const combustionH2 = getAtom(
  combustionMethane,
  `combustion-ch4-${METHANE_HYDROGEN_IDS[1]}`,
)
const combustionH3 = getAtom(
  combustionMethane,
  `combustion-ch4-${METHANE_HYDROGEN_IDS[2]}`,
)
const combustionH4 = getAtom(
  combustionMethane,
  `combustion-ch4-${METHANE_HYDROGEN_IDS[3]}`,
)
const combustionReactantO1 = getAtom(
  combustionOxygenA,
  'combustion-o2-a-reaction-oxygen-1',
)
const combustionReactantO2 = getAtom(
  combustionOxygenA,
  'combustion-o2-a-reaction-oxygen-2',
)
const combustionReactantO3 = getAtom(
  combustionOxygenB,
  'combustion-o2-b-reaction-oxygen-1',
)
const combustionReactantO4 = getAtom(
  combustionOxygenB,
  'combustion-o2-b-reaction-oxygen-2',
)
const combustionCarbonDioxide = remapAtomIds(combustionCarbonDioxidePlaced, {
  [`combustion-co2-${CARBON_DIOXIDE_CARBON_ID}`]: combustionC.id,
  [`combustion-co2-${CARBON_DIOXIDE_OXYGEN_IDS[0]}`]: combustionReactantO1.id,
  [`combustion-co2-${CARBON_DIOXIDE_OXYGEN_IDS[1]}`]: combustionReactantO2.id,
})
const combustionWaterA = remapAtomIds(combustionWaterAPlaced, {
  [`combustion-water-a-${WATER_OXYGEN_ID}`]: combustionReactantO3.id,
  [`combustion-water-a-${WATER_HYDROGEN_IDS[0]}`]: combustionH1.id,
  [`combustion-water-a-${WATER_HYDROGEN_IDS[1]}`]: combustionH2.id,
})
const combustionWaterB = remapAtomIds(combustionWaterBPlaced, {
  [`combustion-water-b-${WATER_OXYGEN_ID}`]: combustionReactantO4.id,
  [`combustion-water-b-${WATER_HYDROGEN_IDS[0]}`]: combustionH3.id,
  [`combustion-water-b-${WATER_HYDROGEN_IDS[1]}`]: combustionH4.id,
})
const combustionProductO1 = getAtom(
  combustionCarbonDioxide,
  combustionReactantO1.id,
)
const combustionProductO2 = getAtom(
  combustionCarbonDioxide,
  combustionReactantO2.id,
)
const combustionProductAO = getAtom(
  combustionWaterA,
  combustionReactantO3.id,
)
const combustionProductBO = getAtom(
  combustionWaterB,
  combustionReactantO4.id,
)
const combustionProductAH1 = getAtom(combustionWaterA, combustionH1.id)
const combustionProductAH2 = getAtom(combustionWaterA, combustionH2.id)
const combustionProductBH1 = getAtom(combustionWaterB, combustionH3.id)
const combustionProductBH2 = getAtom(combustionWaterB, combustionH4.id)

const methaneOxygenReaction: ReactionDefinition = {
  id: 'methane-oxygen',
  name: 'Methane + oxygen',
  description:
    'Methane and two oxygen molecules reorganize into carbon dioxide and two water molecules.',
  equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
  summary:
    'Four C–H bonds and two O=O bonds are replaced by two C=O bonds and four O–H bonds. All nine atoms are conserved.',
  reactants: [
    moleculeDefinition(
      'combustion-reactant-ch4',
      'Methane',
      'CH₄',
      'reactant',
      [
        getAtom(combustionMethane, `combustion-ch4-${METHANE_CARBON_ID}`).id,
        combustionH1.id,
        combustionH2.id,
        combustionH3.id,
        combustionH4.id,
      ],
      combustionMethane.bonds.map((bond) => bond.id),
    ),
    moleculeDefinition(
      'combustion-reactant-o2-a',
      'Oxygen',
      'O₂',
      'reactant',
      [combustionReactantO1.id, combustionReactantO2.id],
      [combustionOxygenA.bonds[0].id],
    ),
    moleculeDefinition(
      'combustion-reactant-o2-b',
      'Oxygen',
      'O₂',
      'reactant',
      [combustionReactantO3.id, combustionReactantO4.id],
      [combustionOxygenB.bonds[0].id],
    ),
  ],
  products: [
    moleculeDefinition(
      'combustion-product-co2',
      'Carbon dioxide',
      'CO₂',
      'product',
      [combustionC.id, combustionProductO1.id, combustionProductO2.id],
      combustionCarbonDioxide.bonds.map((bond) => bond.id),
    ),
    moleculeDefinition(
      'combustion-product-water-a',
      'Water',
      'H₂O',
      'product',
      [combustionProductAO.id, combustionProductAH1.id, combustionProductAH2.id],
      combustionWaterA.bonds.map((bond) => bond.id),
    ),
    moleculeDefinition(
      'combustion-product-water-b',
      'Water',
      'H₂O',
      'product',
      [combustionProductBO.id, combustionProductBH1.id, combustionProductBH2.id],
      combustionWaterB.bonds.map((bond) => bond.id),
    ),
  ],
  atoms: [
    makeAtom(
      getAtom(combustionMethane, `combustion-ch4-${METHANE_CARBON_ID}`).id,
      'C',
      'C from CH₄ → CO₂',
      'combustion-reactant-ch4',
      'combustion-product-co2',
      path(
        getAtom(combustionMethane, `combustion-ch4-${METHANE_CARBON_ID}`)
          .position,
        { x: -1.8, y: 0, z: 0 },
        { x: -0.8, y: 0, z: 0 },
        combustionC.position,
      ),
    ),
    makeAtom(
      combustionH1.id,
      combustionH1.element,
      'H from CH₄ → H₂O',
      'combustion-reactant-ch4',
      'combustion-product-water-a',
      path(
        combustionH1.position,
        { x: -1.2, y: 0.6, z: 0.4 },
        { x: 1.8, y: 1.6, z: 0 },
        combustionProductAH1.position,
      ),
    ),
    makeAtom(
      combustionH2.id,
      combustionH2.element,
      'H from CH₄ → H₂O',
      'combustion-reactant-ch4',
      'combustion-product-water-a',
      path(
        combustionH2.position,
        { x: -1.2, y: -0.6, z: -0.4 },
        { x: 1.1, y: 1.6, z: 0 },
        combustionProductAH2.position,
      ),
    ),
    makeAtom(
      combustionH3.id,
      combustionH3.element,
      'H from CH₄ → H₂O',
      'combustion-reactant-ch4',
      'combustion-product-water-b',
      path(
        combustionH3.position,
        { x: -2.4, y: 0.6, z: -0.4 },
        { x: 1.8, y: -1.6, z: 0 },
        combustionProductBH1.position,
      ),
    ),
    makeAtom(
      combustionH4.id,
      combustionH4.element,
      'H from CH₄ → H₂O',
      'combustion-reactant-ch4',
      'combustion-product-water-b',
      path(
        combustionH4.position,
        { x: -2.4, y: -0.6, z: 0.4 },
        { x: 1.1, y: -1.6, z: 0 },
        combustionProductBH2.position,
      ),
    ),
    makeAtom(
      combustionReactantO1.id,
      combustionReactantO1.element,
      'O from O₂ → CO₂',
      'combustion-reactant-o2-a',
      'combustion-product-co2',
      path(
        combustionReactantO1.position,
        { x: -0.2, y: 1.2, z: 0 },
        { x: 1.2, y: 0.4, z: 0 },
        combustionProductO1.position,
      ),
    ),
    makeAtom(
      combustionReactantO2.id,
      combustionReactantO2.element,
      'O from O₂ → CO₂',
      'combustion-reactant-o2-a',
      'combustion-product-co2',
      path(
        combustionReactantO2.position,
        { x: -1.2, y: 1.2, z: 0 },
        { x: -1.4, y: 0.4, z: 0 },
        combustionProductO2.position,
      ),
    ),
    makeAtom(
      combustionReactantO3.id,
      combustionReactantO3.element,
      'O from O₂ → H₂O',
      'combustion-reactant-o2-b',
      'combustion-product-water-a',
      path(
        combustionReactantO3.position,
        { x: -0.2, y: -1.2, z: 0 },
        { x: 1.4, y: -0.4, z: 0 },
        combustionProductAO.position,
      ),
    ),
    makeAtom(
      combustionReactantO4.id,
      combustionReactantO4.element,
      'O from O₂ → H₂O',
      'combustion-reactant-o2-b',
      'combustion-product-water-b',
      path(
        combustionReactantO4.position,
        { x: -1.2, y: -1.2, z: 0 },
        { x: 2.4, y: -0.4, z: 0 },
        combustionProductBO.position,
      ),
    ),
  ],
  bonds: [
    ...combustionMethane.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'reactant' as const,
      label: 'C–H',
    })),
    {
      id: combustionOxygenA.bonds[0].id,
      sourceId: combustionReactantO1.id,
      targetId: combustionReactantO2.id,
      order: 'double',
      side: 'reactant',
      label: 'O=O',
    },
    {
      id: combustionOxygenB.bonds[0].id,
      sourceId: combustionReactantO3.id,
      targetId: combustionReactantO4.id,
      order: 'double',
      side: 'reactant',
      label: 'O=O',
    },
    ...combustionCarbonDioxide.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'product' as const,
      label: 'C=O',
    })),
    ...combustionWaterA.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'product' as const,
      label: 'O–H',
    })),
    ...combustionWaterB.bonds.map((bond) => ({
      id: bond.id,
      sourceId: bond.sourceId,
      targetId: bond.targetId,
      order: bond.order,
      side: 'product' as const,
      label: 'O–H',
    })),
  ],
  bondEvents: [
    ...combustionMethane.bonds.map((bond, index) => ({
      id: `combustion-break-ch-${index + 1}`,
      label: `C–H bond ${index + 1} breaks`,
      type: 'break' as const,
      bondId: bond.id,
      startTime: 0.26,
      endTime: 0.5,
    })),
    {
      id: 'combustion-break-o-o-a',
      label: 'First O=O bond breaks',
      type: 'break',
      bondId: combustionOxygenA.bonds[0].id,
      startTime: 0.26,
      endTime: 0.5,
    },
    {
      id: 'combustion-break-o-o-b',
      label: 'Second O=O bond breaks',
      type: 'break',
      bondId: combustionOxygenB.bonds[0].id,
      startTime: 0.26,
      endTime: 0.5,
    },
    ...combustionCarbonDioxide.bonds.map((bond, index) => ({
      id: `combustion-form-co-${index + 1}`,
      label: `C=O bond ${index + 1} forms`,
      type: 'form' as const,
      bondId: bond.id,
      startTime: 0.52,
      endTime: 0.76,
    })),
    ...combustionWaterA.bonds.map((bond, index) => ({
      id: `combustion-form-water-a-${index + 1}`,
      label: `Water A O–H bond ${index + 1} forms`,
      type: 'form' as const,
      bondId: bond.id,
      startTime: 0.52,
      endTime: 0.76,
    })),
    ...combustionWaterB.bonds.map((bond, index) => ({
      id: `combustion-form-water-b-${index + 1}`,
      label: `Water B O–H bond ${index + 1} forms`,
      type: 'form' as const,
      bondId: bond.id,
      startTime: 0.52,
      endTime: 0.76,
    })),
  ],
  stages: [
    {
      id: 'combustion-stage-approach',
      label: 'Approach',
      startTime: 0,
      endTime: 0.26,
      phase: 'reactants',
      explanation:
        'Methane and oxygen reactants move into the visualization space with their starting bonds intact.',
      eventIds: [],
    },
    {
      id: 'combustion-stage-breaking',
      label: 'Bond breaking',
      startTime: 0.26,
      endTime: 0.5,
      phase: 'breaking',
      explanation:
        'C–H and O=O bonds fade out. This represents bond rearrangement at a high level, not elementary reaction steps.',
      eventIds: [
        'combustion-break-ch-1',
        'combustion-break-ch-2',
        'combustion-break-ch-3',
        'combustion-break-ch-4',
        'combustion-break-o-o-a',
        'combustion-break-o-o-b',
      ],
    },
    {
      id: 'combustion-stage-forming',
      label: 'Bond forming',
      startTime: 0.5,
      endTime: 0.76,
      phase: 'forming',
      explanation:
        'Carbon forms two C=O bonds with oxygen atoms, while the remaining oxygen atoms form O–H bonds with hydrogen atoms.',
      eventIds: [
        'combustion-form-co-1',
        'combustion-form-co-2',
        'combustion-form-water-a-1',
        'combustion-form-water-a-2',
        'combustion-form-water-b-1',
        'combustion-form-water-b-2',
      ],
    },
    {
      id: 'combustion-stage-products',
      label: 'Products',
      startTime: 0.76,
      endTime: 1,
      phase: 'products',
      explanation:
        'One CO₂ molecule and two H₂O molecules are shown from the same nine atoms present at the start.',
      eventIds: [],
    },
  ],
  conservationNote:
    'One C atom, four H atoms, and four O atoms enter and leave the animation with unchanged identities.',
}

export const REACTIONS: readonly ReactionDefinition[] = [
  hydrogenChlorineReaction,
  hydrogenOxygenReaction,
  methaneOxygenReaction,
]

export const REACTION_IDS = REACTIONS.map((reaction) => reaction.id)

export function getReactionById(id: string): ReactionDefinition | undefined {
  return REACTIONS.find((reaction) => reaction.id === id)
}
