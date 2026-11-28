import type {
  BondAngleReference,
  BondLengthReference,
} from '../../types/molecularLibrary'

export function createBondLengthReference(
  id: string,
  label: string,
  sourceId: string,
  targetId: string,
  length: number,
): BondLengthReference {
  return {
    id,
    label,
    atomIds: [sourceId, targetId],
    length,
  }
}

export function createBondAngleReference(
  id: string,
  label: string,
  centerId: string,
  firstId: string,
  secondId: string,
  angleDegrees: number,
): BondAngleReference {
  return {
    id,
    label,
    atomIds: [centerId, firstId, secondId],
    angleDegrees,
  }
}
