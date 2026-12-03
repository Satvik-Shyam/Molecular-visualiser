import http from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return
  const content = readFileSync(filePath, 'utf8')
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (!(key in process.env)) process.env[key] = value
  }
}

const root = resolve(process.cwd())
loadEnvFile(resolve(root, '.env'))
loadEnvFile(resolve(root, '.env.local'))

const PORT = Number(process.env.PORT || 8787)
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1'
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat'

function sendJson(res, status, body) {
  const json = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || 'http://localhost:5173',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(json)
}

async function readBody(req) {
  let data = ''
  for await (const chunk of req) {
    data += chunk
    if (data.length > 20_000) throw new Error('Request body too large')
  }
  return data ? JSON.parse(data) : {}
}

function sanitizeText(value, max = 200) {
  // eslint-disable-next-line no-control-regex -- strip control chars from untrusted input
  return String(value ?? '').replace(/[\x00-\x1f]/g, ' ').trim().slice(0, max)
}

function buildPrompt(payload) {
  return `You are a chemistry education assistant for MolecuLab. Provide a scientifically responsible, clear explanation for students.
Return ONLY valid JSON with keys: whatItIs, chargeExplanation, bonding, geometry, resonanceOrDistribution, formation, educationalFacts (array of 3-5 short strings), disclaimer.
Rules:
- Do not invent atomic coordinates, bond orders as experimental fact, or fake reaction mechanisms.
- If formation depends on environment/pathway, say so clearly.
- Use balanced equations only when chemically appropriate and common; otherwise explain conceptually.
- Label uncertainty where relevant.
- Keep it educational and concise.
- For monatomic ions, explicitly say "no covalent bonds within the ion" and describe electron gain/loss.
- For resonance, mention it only when chemically appropriate.
- educationalFacts must be concrete and student-friendly.

Species:
name: ${payload.name}
formula: ${payload.formula}
charge: ${payload.charge}
category: ${payload.category}
pubchem: ${JSON.stringify(payload.pubchem ?? null)}
hasStructure: ${payload.hasStructure ? 'true' : 'false'}`
}

function fallback(name, formula, charge) {
  return {
    whatItIs: `${name} (${formula}) is a chemical species with charge ${charge}.`,
    chargeExplanation: 'Charge explanation unavailable from AI service.',
    bonding: 'Bonding explanation unavailable from AI service.',
    geometry: 'Geometry explanation unavailable from AI service.',
    resonanceOrDistribution: 'Resonance/distribution explanation unavailable from AI service.',
    formation: 'Formation can depend on chemical environment and reaction pathway.',
    educationalFacts: ['Use authoritative references for critical chemistry decisions.'],
    disclaimer: 'Educational summary; AI explanation unavailable.',
  }
}

async function handleExplain(req, res) {
  try {
    const body = await readBody(req)
    const payload = {
      name: sanitizeText(body.name, 80),
      formula: sanitizeText(body.formula, 40),
      charge: Number.isFinite(Number(body.charge)) ? Number(body.charge) : 0,
      category: sanitizeText(body.category, 40),
      pubchem: body.pubchem && typeof body.pubchem === 'object' ? {
        cid: Number(body.pubchem.cid),
        iupacName: sanitizeText(body.pubchem.iupacName, 120),
        molecularFormula: sanitizeText(body.pubchem.molecularFormula, 40),
        molecularWeight: body.pubchem.molecularWeight,
        charge: body.pubchem.charge,
        smiles: sanitizeText(body.pubchem.smiles, 200),
      } : null,
      hasStructure: Boolean(body.hasStructure),
    }

    if (!payload.name || !payload.formula) {
      sendJson(res, 400, { error: 'Invalid species payload' })
      return
    }

    if (!DEEPSEEK_API_KEY) {
      sendJson(res, 200, { ...fallback(payload.name, payload.formula, payload.charge), source: 'fallback' })
      return
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch(`${DEEPSEEK_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: DEEPSEEK_MODEL,
          temperature: 0.2,
          messages: [
            { role: 'system', content: 'You produce accurate chemistry education content in strict JSON.' },
            { role: 'user', content: buildPrompt(payload) },
          ],
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text().catch(() => '')
        console.error('DeepSeek error', response.status, text.slice(0, 200))
        sendJson(res, 200, { ...fallback(payload.name, payload.formula, payload.charge), source: 'fallback' })
        return
      }

      const data = await response.json()
      const content = data?.choices?.[0]?.message?.content ?? ''
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error('No JSON in model response')
      const parsed = JSON.parse(jsonMatch[0])
      const explanation = {
        whatItIs: sanitizeText(parsed.whatItIs, 600),
        chargeExplanation: sanitizeText(parsed.chargeExplanation, 600),
        bonding: sanitizeText(parsed.bonding, 800),
        geometry: sanitizeText(parsed.geometry, 500),
        resonanceOrDistribution: sanitizeText(parsed.resonanceOrDistribution, 700),
        formation: sanitizeText(parsed.formation, 800),
        educationalFacts: Array.isArray(parsed.educationalFacts)
          ? parsed.educationalFacts.map((f) => sanitizeText(f, 220)).filter(Boolean).slice(0, 6)
          : [],
        disclaimer: sanitizeText(parsed.disclaimer || 'Educational explanation. Verify with authoritative sources.', 300),
        source: 'deepseek',
      }
      sendJson(res, 200, explanation)
    } finally {
      clearTimeout(timeout)
    }
  } catch (err) {
    console.error('Explain endpoint error', err instanceof Error ? err.message : err)
    sendJson(res, 200, { ...fallback('Unknown species', 'N/A', 0), source: 'fallback' })
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }
  if (req.method === 'POST' && req.url === '/api/explain-species') {
    await handleExplain(req, res)
    return
  }
  if (req.method === 'GET' && req.url === '/api/health') {
    sendJson(res, 200, { ok: true, deepseekConfigured: Boolean(DEEPSEEK_API_KEY) })
    return
  }
  sendJson(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
  console.log(`MolecuLab API server listening on http://localhost:${PORT}`)
})
