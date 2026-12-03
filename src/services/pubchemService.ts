import { parseSdfToMolecule } from '../chemistry/parsers/sdfParser'
import type {
  PubChemSpeciesProperties,
  SpeciesStructureResult,
} from '../types/chemicalSpecies'

const PUBCHEM_BASE = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug'

interface PubChemPropertyRow {
  CID: number
  MolecularFormula?: string
  MolecularWeight?: number | string
  IUPACName?: string
  ConnectivitySMILES?: string
  CanonicalSMILES?: string
  Charge?: number
}

function asNumber(value: number | string | undefined): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const n = Number.parseFloat(value)
    return Number.isFinite(n) ? n : null
  }
  return null
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) {
    throw new Error(`PubChem request failed (${res.status}) for ${url}`)
  }
  return res.json() as Promise<T>
}

async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`PubChem request failed (${res.status}) for ${url}`)
  }
  return res.text()
}

export async function fetchPubChemProperties(cid: number, signal?: AbortSignal): Promise<PubChemSpeciesProperties> {
  const url = `${PUBCHEM_BASE}/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,IUPACName,Charge,ConnectivitySMILES,CanonicalSMILES/JSON`
  const data = await fetchJson<{ PropertyTable?: { Properties?: PubChemPropertyRow[] } }>(url, signal)
  const row = data.PropertyTable?.Properties?.[0]
  if (!row) throw new Error(`No PubChem properties for CID ${cid}`)

  let synonyms: string[] = []
  try {
    const synUrl = `${PUBCHEM_BASE}/compound/cid/${cid}/synonyms/JSON`
    const synData = await fetchJson<{ InformationList?: { Information?: Array<{ Synonym?: string[] }> } }>(synUrl, signal)
    synonyms = synData.InformationList?.Information?.[0]?.Synonym?.slice(0, 8) ?? []
  } catch {
    synonyms = []
  }

  return {
    cid: row.CID,
    iupacName: row.IUPACName ?? '',
    molecularFormula: row.MolecularFormula ?? '',
    molecularWeight: asNumber(row.MolecularWeight),
    charge: row.Charge ?? 0,
    smiles: row.ConnectivitySMILES ?? row.CanonicalSMILES ?? '',
    synonyms,
  }
}

export async function fetchPubChemStructure(
  cid: number,
  id: string,
  name: string,
  formula: string,
  signal?: AbortSignal,
): Promise<SpeciesStructureResult> {
  // Try 3D SDF first
  try {
    const sdf3dUrl = `${PUBCHEM_BASE}/compound/cid/${cid}/record/SDF/?record_type=3d&response_type=display`
    const sdf3d = await fetchText(sdf3dUrl, signal)
    const molecule = parseSdfToMolecule(sdf3d, { id, name, formula })
    if (molecule && molecule.atoms.length > 0) {
      return { molecule, source: 'pubchem-3d', message: '3D structure loaded from PubChem.' }
    }
  } catch {
    // fall through to 2D
  }

  // 2D fallback
  try {
    const sdf2dUrl = `${PUBCHEM_BASE}/compound/cid/${cid}/record/SDF/?record_type=2d&response_type=display`
    const sdf2d = await fetchText(sdf2dUrl, signal)
    const molecule = parseSdfToMolecule(sdf2d, { id, name, formula })
    if (molecule && molecule.atoms.length > 0) {
      // Mark z as 0 - 2D layout, usable but not true conformer
      return {
        molecule,
        source: 'pubchem-2d-fallback',
        message: 'PubChem 3D conformer unavailable; showing 2D-derived structure. Coordinates are not an experimental 3D conformer.',
      }
    }
  } catch {
    // no structure
  }

  return {
    molecule: null,
    source: 'unsupported',
    message: 'No usable PubChem 3D/2D structure found for this species.',
  }
}
