import { describe, expect, it } from 'vitest'
import { parseSdfToMolecule } from '../chemistry/parsers/sdfParser'

const nitrateSdf = `943
  -OEChem-12032600093D

  4  3  0     0  0  0  0  0  0999 V2000
    1.2279    0.1876    0.0001 O   0  5  0  0  0  0  0  0  0  0  0  0
   -0.4515   -1.1572    0.0001 O   0  5  0  0  0  0  0  0  0  0  0  0
   -0.7764    0.9696    0.0001 O   0  0  0  0  0  0  0  0  0  0  0  0
    0.0000    0.0000   -0.0002 N   0  3  0  0  0  0  0  0  0  0  0  0
  1  4  1  0  0  0  0
  2  4  1  0  0  0  0
  3  4  2  0  0  0  0
M  END
`

describe('sdfParser', () => {
  it('parses a valid SDF into a molecule', () => {
    const mol = parseSdfToMolecule(nitrateSdf, { id: 'nitrate', name: 'Nitrate', formula: 'NO₃⁻' })
    expect(mol).not.toBeNull()
    expect(mol?.atoms).toHaveLength(4)
    expect(mol?.bonds).toHaveLength(3)
    expect(mol?.atoms.some((a) => a.element === 'N')).toBe(true)
  })

  it('returns null for invalid SDF', () => {
    expect(parseSdfToMolecule('garbage', { id: 'x', name: 'x', formula: 'X' })).toBeNull()
  })
})
