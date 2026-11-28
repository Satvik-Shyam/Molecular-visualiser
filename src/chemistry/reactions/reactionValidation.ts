import { ELEMENTS } from '../elements/elementData'
import type {
  ElementSymbol,
} from '../core/molecule'
import type {
  ReactionDefinition,
  ReactionMoleculeDefinition,
  ReactionSide,
} from '../../types/reaction'

export type ReactionInventory = Partial<Record<ElementSymbol, number>>

export interface ReactionValidationIssue {
  code: string
  message: string
}

export interface ReactionValidationResult {
  valid: boolean
  issues: readonly ReactionValidationIssue[]
  reactantInventory: ReactionInventory
  productInventory: ReactionInventory
}

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
}

function normalizeFormula(formula: string): string {
  return formula.replace(/[₀-₉]/g, (digit) => SUBSCRIPT_DIGITS[digit] ?? digit)
}

function isElementSymbol(value: string): value is ElementSymbol {
  return Object.prototype.hasOwnProperty.call(ELEMENTS, value)
}

function incrementInventory(
  inventory: ReactionInventory,
  element: string,
  count: number,
): void {
  if (!isElementSymbol(element)) {
    return
  }

  inventory[element] = (inventory[element] ?? 0) + count
}

export function parseChemicalFormula(formula: string): ReactionInventory {
  const normalized = normalizeFormula(formula)
  const inventory: ReactionInventory = {}
  const pattern = /([A-Z][a-z]?)(\d*)/g
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(normalized)) !== null) {
    if (match.index !== cursor) {
      throw new Error(`Unsupported formula segment in ${formula}.`)
    }

    const [, element, digits] = match
    incrementInventory(inventory, element, digits ? Number(digits) : 1)
    cursor = pattern.lastIndex
  }

  if (cursor !== normalized.length) {
    throw new Error(`Unsupported formula segment in ${formula}.`)
  }

  return inventory
}

function addInventories(
  target: ReactionInventory,
  source: ReactionInventory,
  multiplier = 1,
): void {
  Object.entries(source).forEach(([element, count]) => {
    if (isElementSymbol(element)) {
      incrementInventory(target, element, count * multiplier)
    }
  })
}

export function inventoriesMatch(
  first: ReactionInventory,
  second: ReactionInventory,
): boolean {
  const elements = new Set<ElementSymbol>([
    ...(Object.keys(first) as ElementSymbol[]),
    ...(Object.keys(second) as ElementSymbol[]),
  ])

  return [...elements].every(
    (element) => (first[element] ?? 0) === (second[element] ?? 0),
  )
}

export function formatInventory(inventory: ReactionInventory): string {
  return (Object.entries(inventory) as [ElementSymbol, number][])
    .filter(([, count]) => count > 0)
    .map(([element, count]) => `${element}${count === 1 ? '' : count}`)
    .join('')
}

function parseEquationSide(side: string): ReactionInventory {
  const inventory: ReactionInventory = {}

  side.split('+').forEach((rawTerm) => {
    const term = rawTerm.trim()
    const match = term.match(/^(\d*)(.+)$/)

    if (!match) {
      throw new Error(`Unsupported equation term ${term}.`)
    }

    const coefficient = match[1] ? Number(match[1]) : 1
    addInventories(inventory, parseChemicalFormula(match[2]), coefficient)
  })

  return inventory
}

export function parseReactionEquation(
  equation: string,
): { reactants: ReactionInventory; products: ReactionInventory } {
  const sides = equation.split('→').map((side) => side.trim())

  if (sides.length !== 2) {
    throw new Error('Reaction equation must contain one arrow.')
  }

  return {
    reactants: parseEquationSide(sides[0]),
    products: parseEquationSide(sides[1]),
  }
}

function getMoleculeMap(
  reaction: ReactionDefinition,
): Map<string, ReactionMoleculeDefinition> {
  return new Map(
    [...reaction.reactants, ...reaction.products].map((molecule) => [
      molecule.id,
      molecule,
    ]),
  )
}

export function getReactionSideInventory(
  reaction: ReactionDefinition,
  side: ReactionSide,
): ReactionInventory {
  const inventory: ReactionInventory = {}
  const molecules = side === 'reactant' ? reaction.reactants : reaction.products
  const moleculeMap = getMoleculeMap(reaction)

  molecules.forEach((molecule) => {
    const sourceMolecule = moleculeMap.get(molecule.id) ?? molecule
    addInventories(
      inventory,
      parseChemicalFormula(sourceMolecule.formula),
      molecule.coefficient,
    )
  })

  return inventory
}

function getAtomElementInventory(
  reaction: ReactionDefinition,
  side: ReactionSide,
): ReactionInventory {
  const inventory: ReactionInventory = {}
  const moleculeIds = new Set(
    (side === 'reactant' ? reaction.reactants : reaction.products).map(
      (molecule) => molecule.id,
    ),
  )

  reaction.atoms.forEach((atom) => {
    const moleculeId =
      side === 'reactant' ? atom.reactantMoleculeId : atom.productMoleculeId

    if (moleculeIds.has(moleculeId)) {
      incrementInventory(inventory, atom.element, 1)
    }
  })

  return inventory
}

function inventoryIssues(
  issues: ReactionValidationIssue[],
  code: string,
  label: string,
  first: ReactionInventory,
  second: ReactionInventory,
): void {
  if (!inventoriesMatch(first, second)) {
    issues.push({
      code,
      message: `${label} mismatch: ${formatInventory(first)} vs ${formatInventory(second)}.`,
    })
  }
}

export function validateReaction(
  reaction: ReactionDefinition,
): ReactionValidationResult {
  const issues: ReactionValidationIssue[] = []
  const atomMap = new Map(reaction.atoms.map((atom) => [atom.id, atom]))
  const bondMap = new Map(reaction.bonds.map((bond) => [bond.id, bond]))

  if (atomMap.size !== reaction.atoms.length) {
    issues.push({ code: 'duplicate-atom', message: 'Atom ids must be unique.' })
  }

  if (bondMap.size !== reaction.bonds.length) {
    issues.push({ code: 'duplicate-bond', message: 'Bond ids must be unique.' })
  }

  const equation = parseReactionEquation(reaction.equation)
  const reactantInventory = getReactionSideInventory(reaction, 'reactant')
  const productInventory = getReactionSideInventory(reaction, 'product')

  inventoryIssues(
    issues,
    'not-balanced',
    'Equation',
    equation.reactants,
    equation.products,
  )
  inventoryIssues(
    issues,
    'equation-mismatch',
    'Reactant equation',
    equation.reactants,
    reactantInventory,
  )
  inventoryIssues(
    issues,
    'equation-mismatch',
    'Product equation',
    equation.products,
    productInventory,
  )
  inventoryIssues(
    issues,
    'atom-conservation',
    'Reactant atom mapping',
    reactantInventory,
    getAtomElementInventory(reaction, 'reactant'),
  )
  inventoryIssues(
    issues,
    'atom-conservation',
    'Product atom mapping',
    productInventory,
    getAtomElementInventory(reaction, 'product'),
  )
  inventoryIssues(
    issues,
    'atom-identity',
    'Reactant and product atoms',
    getAtomElementInventory(reaction, 'reactant'),
    getAtomElementInventory(reaction, 'product'),
  )

  const reactantMoleculeIds = new Set(
    reaction.reactants.map((molecule) => molecule.id),
  )
  const productMoleculeIds = new Set(
    reaction.products.map((molecule) => molecule.id),
  )

  reaction.atoms.forEach((atom) => {
    if (!reactantMoleculeIds.has(atom.reactantMoleculeId)) {
      issues.push({
        code: 'missing-reactant-molecule',
        message: `${atom.id} references unknown reactant molecule ${atom.reactantMoleculeId}.`,
      })
    }

    if (!productMoleculeIds.has(atom.productMoleculeId)) {
      issues.push({
        code: 'missing-product-molecule',
        message: `${atom.id} references unknown product molecule ${atom.productMoleculeId}.`,
      })
    }

    if (
      atom.keyframes.length < 2 ||
      atom.keyframes[0]?.time !== 0 ||
      atom.keyframes.at(-1)?.time !== 1
    ) {
      issues.push({
        code: 'invalid-keyframes',
        message: `${atom.id} must define keyframes from 0 to 1.`,
      })
    }

    atom.keyframes.forEach((keyframe, index) => {
      const previous = atom.keyframes[index - 1]

      if (
        !Number.isFinite(keyframe.time) ||
        keyframe.time < 0 ||
        keyframe.time > 1 ||
        (previous && keyframe.time <= previous.time)
      ) {
        issues.push({
          code: 'invalid-keyframes',
          message: `${atom.id} has non-monotonic keyframe times.`,
        })
      }
    })
  })

  const mappedReactantAtoms = new Set(
    reaction.atoms.map((atom) => atom.reactantMoleculeId),
  )
  const mappedProductAtoms = new Set(
    reaction.atoms.map((atom) => atom.productMoleculeId),
  )

  const allMolecules = [...reaction.reactants, ...reaction.products]

  allMolecules.forEach((molecule) => {
    const expectedIds =
      molecule.side === 'reactant'
        ? reaction.atoms
            .filter(
              (atom) => atom.reactantMoleculeId === molecule.id,
            )
            .map((atom) => atom.id)
        : reaction.atoms
            .filter(
              (atom) => atom.productMoleculeId === molecule.id,
            )
            .map((atom) => atom.id)

    if (
      expectedIds.length !== molecule.atomIds.length ||
      expectedIds.some((id) => !molecule.atomIds.includes(id))
    ) {
      issues.push({
        code: 'molecule-mapping',
        message: `${molecule.id} atom list does not match its mapped atoms.`,
      })
    }

    molecule.bondIds.forEach((bondId) => {
      const bond = bondMap.get(bondId)

      if (!bond || bond.side !== molecule.side) {
        issues.push({
          code: 'molecule-bond',
          message: `${molecule.id} references invalid ${molecule.side} bond ${bondId}.`,
        })
        return
      }

      if (
        !molecule.atomIds.includes(bond.sourceId) ||
        !molecule.atomIds.includes(bond.targetId)
      ) {
        issues.push({
          code: 'molecule-bond',
          message: `Bond ${bond.id} references atoms outside ${molecule.id}.`,
        })
      }
    })
  })

  if (mappedReactantAtoms.size !== reaction.reactants.length) {
    issues.push({
      code: 'empty-molecule',
      message: 'Every reactant molecule must contain mapped atoms.',
    })
  }

  if (mappedProductAtoms.size !== reaction.products.length) {
    issues.push({
      code: 'empty-molecule',
      message: 'Every product molecule must contain mapped atoms.',
    })
  }

  reaction.bonds.forEach((bond) => {
    if (!atomMap.has(bond.sourceId) || !atomMap.has(bond.targetId)) {
      issues.push({
        code: 'bond-atom',
        message: `Bond ${bond.id} references an unknown atom.`,
      })
    }
  })

  const eventIds = new Set<string>()
  reaction.bondEvents.forEach((event) => {
    const expectedSide = event.type === 'break' ? 'reactant' : 'product'
    const bond = bondMap.get(event.bondId)

    if (eventIds.has(event.id)) {
      issues.push({
        code: 'duplicate-event',
        message: `Bond event ${event.id} is duplicated.`,
      })
    }
    eventIds.add(event.id)

    if (!bond || bond.side !== expectedSide) {
      issues.push({
        code: 'bond-event',
        message: `Bond event ${event.id} references an invalid ${expectedSide} bond.`,
      })
    }

    if (
      !Number.isFinite(event.startTime) ||
      !Number.isFinite(event.endTime) ||
      event.startTime < 0 ||
      event.endTime > 1 ||
      event.startTime >= event.endTime
    ) {
      issues.push({
        code: 'event-time',
        message: `Bond event ${event.id} has invalid timing.`,
      })
    }
  })

  let stageCursor = 0
  reaction.stages.forEach((stage) => {
    if (
      Math.abs(stage.startTime - stageCursor) > 1e-6 ||
      stage.startTime >= stage.endTime
    ) {
      issues.push({
        code: 'stage-sequence',
        message: `Stage ${stage.id} does not continue the timeline.`,
      })
    }

    stage.eventIds.forEach((eventId) => {
      if (!eventIds.has(eventId)) {
        issues.push({
          code: 'stage-event',
          message: `Stage ${stage.id} references unknown event ${eventId}.`,
        })
      }
    })

    stageCursor = stage.endTime
  })

  if (Math.abs(stageCursor - 1) > 1e-6) {
    issues.push({
      code: 'stage-sequence',
      message: 'Reaction stages must cover the full timeline.',
    })
  }

  return {
    valid: issues.length === 0,
    issues,
    reactantInventory,
    productInventory,
  }
}
