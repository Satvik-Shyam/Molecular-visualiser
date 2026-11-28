import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import {
  getReactionFitMolecule,
  getReactionFrame,
} from '../../chemistry/reactions/reactionAnimation'
import { getReactionById, REACTIONS } from '../../data/reactions/reactions'
import { useReactionStore } from '../../hooks/useAppStore'
import { SceneCanvas } from './SceneCanvas'

function ReactionTimelineDriver() {
  const advance = useReactionStore((state) => state.advance)

  useFrame((_, delta) => {
    advance(Math.min(delta, 0.1))
  })

  return null
}

export function ReactionSceneCanvas() {
  const reactionId = useReactionStore((state) => state.reactionId)
  const progress = useReactionStore((state) => state.progress)
  const reaction = getReactionById(reactionId) ?? REACTIONS[0]

  const frame = useMemo(
    () => getReactionFrame(reaction, progress),
    [reaction, progress],
  )
  const fitMolecule = useMemo(
    () => getReactionFitMolecule(reaction),
    [reaction],
  )

  return (
    <SceneCanvas
      molecule={frame.molecule}
      cameraFitKey={reaction.id}
      cameraFitMolecule={fitMolecule}
      atomHighlights={frame.atomStates}
      bondHighlights={frame.bondStates}
      bondOpacity={frame.bondOpacity}
      sceneChildren={<ReactionTimelineDriver />}
    />
  )
}
