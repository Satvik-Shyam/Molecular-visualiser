import type { Atom, Bond, Molecule, Vec3 } from '../core/molecule'
import type {
  ReactionAtomVisualState,
  ReactionBondVisualState,
  ReactionDefinition,
  ReactionFrame,
  ReactionStage,
} from '../../types/reaction'

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(1, Math.max(0, value))
}

function ease(progress: number): number {
  return progress * progress * (3 - 2 * progress)
}

function interpolateVector(first: Vec3, second: Vec3, amount: number): Vec3 {
  return {
    x: first.x + (second.x - first.x) * amount,
    y: first.y + (second.y - first.y) * amount,
    z: first.z + (second.z - first.z) * amount,
  }
}

export function interpolateAtomPosition(
  keyframes: readonly { time: number; position: Vec3 }[],
  progress: number,
): Vec3 {
  const time = clampProgress(progress)
  const first = keyframes[0]

  if (!first) {
    return { x: 0, y: 0, z: 0 }
  }

  if (time <= first.time) {
    return { ...first.position }
  }

  for (let index = 1; index < keyframes.length; index += 1) {
    const next = keyframes[index]

    if (!next) {
      break
    }

    if (time <= next.time) {
      const span = next.time - keyframes[index - 1].time
      const rawAmount = span === 0 ? 1 : (time - keyframes[index - 1].time) / span
      return interpolateVector(
        keyframes[index - 1].position,
        next.position,
        ease(clampProgress(rawAmount)),
      )
    }
  }

  return { ...keyframes[keyframes.length - 1].position }
}

export function getActiveStage(
  reaction: ReactionDefinition,
  progress: number,
): ReactionStage {
  const time = clampProgress(progress)

  return (
    reaction.stages.find(
      (stage) => time >= stage.startTime && time < stage.endTime,
    ) ?? reaction.stages[reaction.stages.length - 1]
  )
}

function atomStateForPhase(stage: ReactionStage): ReactionAtomVisualState {
  if (stage.phase === 'reactants') {
    return 'reactant'
  }

  if (stage.phase === 'products') {
    return 'product'
  }

  return 'changing'
}

export function getReactionFrame(
  reaction: ReactionDefinition,
  progress: number,
): ReactionFrame {
  const time = clampProgress(progress)
  const stage = getActiveStage(reaction, time)
  const atoms: Atom[] = reaction.atoms.map((atom) => ({
    id: atom.id,
    element: atom.element,
    position: interpolateAtomPosition(atom.keyframes, time),
  }))
  const atomStates: Record<string, ReactionAtomVisualState> = {}
  const bondStates: Record<string, ReactionBondVisualState> = {}
  const bondOpacity: Record<string, number> = {}
  const bonds: Bond[] = []

  atoms.forEach((atom) => {
    atomStates[atom.id] = atomStateForPhase(stage)
  })

  reaction.bonds.forEach((bond) => {
    if (bond.side === 'reactant') {
      const event = reaction.bondEvents.find(
        (candidate) =>
          candidate.type === 'break' && candidate.bondId === bond.id,
      )

      if (!event || time < event.startTime) {
        bonds.push(bond)
        bondStates[bond.id] = 'existing'
        bondOpacity[bond.id] = 1
        return
      }

      if (time >= event.endTime) {
        return
      }

      const eventProgress = ease(
        (time - event.startTime) / (event.endTime - event.startTime),
      )
      bonds.push(bond)
      bondStates[bond.id] = 'breaking'
      bondOpacity[bond.id] = 1 - eventProgress
      return
    }

    const event = reaction.bondEvents.find(
      (candidate) => candidate.type === 'form' && candidate.bondId === bond.id,
    )

    if (!event || time < event.startTime) {
      return
    }

    if (time >= event.endTime) {
      bonds.push(bond)
      bondStates[bond.id] = 'product'
      bondOpacity[bond.id] = 1
      return
    }

    const eventProgress = ease(
      (time - event.startTime) / (event.endTime - event.startTime),
    )
    bonds.push(bond)
    bondStates[bond.id] = 'forming'
    bondOpacity[bond.id] = Math.max(0.08, eventProgress)
  })

  const molecule: Molecule = {
    id: reaction.id,
    name: reaction.name,
    formula: reaction.equation,
    molecularWeight: 0,
    atoms,
    bonds,
  }

  return {
    reactionId: reaction.id,
    progress: time,
    stage,
    molecule,
    atomStates,
    bondStates,
    bondOpacity,
  }
}

export function getReactionFitMolecule(reaction: ReactionDefinition): Molecule {
  const atoms: Atom[] = reaction.atoms.flatMap((atom) =>
    atom.keyframes.map((keyframe, index) => ({
      id: `${atom.id}-keyframe-${index}`,
      element: atom.element,
      position: { ...keyframe.position },
    })),
  )

  return {
    id: `${reaction.id}-fit`,
    name: `${reaction.name} bounds`,
    formula: '',
    molecularWeight: 0,
    atoms,
    bonds: [],
  }
}
