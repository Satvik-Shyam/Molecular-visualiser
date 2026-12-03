import { describe, expect, it } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'

const root = resolve(process.cwd())

describe('DeepSeek key protection', () => {
  it('does not expose DeepSeek key in frontend env naming', () => {
    const envExample = readFileSync(resolve(root, '.env.example'), 'utf8')
    expect(envExample).toContain('DEEPSEEK_API_KEY=')
    expect(envExample).not.toContain('VITE_DEEPSEEK')
  })

  it('server reads key from process.env', () => {
    const server = readFileSync(resolve(root, 'server/index.mjs'), 'utf8')
    expect(server).toContain('process.env.DEEPSEEK_API_KEY')
    expect(server).not.toContain('VITE_')
  })

  it('frontend species service does not call DeepSeek directly', () => {
    const svc = readFileSync(resolve(root, 'src/store/slices/speciesExplorerSlice.ts'), 'utf8')
    expect(svc).toContain('/api/explain-species')
    expect(svc).not.toContain('api.deepseek.com')
    expect(svc).not.toContain('DEEPSEEK_API_KEY')
  })
})
