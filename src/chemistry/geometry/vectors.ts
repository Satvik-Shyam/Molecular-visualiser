import type { Vec3 } from '../core/molecule'

export function subtract(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function scale(vector: Vec3, factor: number): Vec3 {
  return { x: vector.x * factor, y: vector.y * factor, z: vector.z * factor }
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function normalize(vector: Vec3): Vec3 {
  const magnitude = length(vector)

  if (magnitude === 0) {
    throw new Error('Cannot normalize a zero-length vector.')
  }

  return scale(vector, 1 / magnitude)
}

export function length(vector: Vec3): number {
  return Math.sqrt(dot(vector, vector))
}

export function scaleToLength(vector: Vec3, targetLength: number): Vec3 {
  const magnitude = length(vector)

  if (magnitude === 0) {
    throw new Error('Cannot scale a zero-length vector.')
  }

  const factor = targetLength / magnitude
  return {
    x: vector.x * factor,
    y: vector.y * factor,
    z: vector.z * factor,
  }
}

export function angleBetweenDegrees(a: Vec3, b: Vec3): number {
  const magnitudes = length(a) * length(b)

  if (magnitudes === 0) {
    throw new Error('Cannot calculate an angle for a zero-length vector.')
  }

  const cosine = Math.min(1, Math.max(-1, dot(a, b) / magnitudes))
  return (Math.acos(cosine) * 180) / Math.PI
}
