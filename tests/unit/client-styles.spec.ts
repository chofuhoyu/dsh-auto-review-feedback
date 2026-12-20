import { describe, expect, it } from 'vitest'
import { STYLES } from '../../src/client/styles.js'

/** Read one top-level rule body without depending on the rest of the sheet's formatting. */
function block(selector: string): string {
  const start = STYLES.indexOf(`${selector} {`)
  expect(start, `missing CSS rule ${selector}`).toBeGreaterThanOrEqual(0)
  const open = STYLES.indexOf('{', start)
  const close = STYLES.indexOf('}', open)
  return STYLES.slice(open + 1, close)
}

describe('auto review feedback card geometry', () => {
  it('centers the card in the composer seat with the official side clearance', () => {
    const root = block('.arf-root')
    expect(root).toContain('align-items: center;')
    expect(root).toContain('padding: 8px calc(var(--dsh-composer-side-clearance, 16px) + 16px) 12px;')
  })

  it('caps the card at the shared chat content width', () => {
    const card = block('.arf-card')
    expect(card).toContain('width: 100%;')
    expect(card).toContain('max-width: var(--dsh-chat-content-width, 880px);')
    expect(card).toContain('box-sizing: border-box;')
  })

  it('uses the official warning surface tokens for the card', () => {
    const card = block('.arf-card')
    expect(card).toContain('border: 1px solid var(--dsw-alias-state-warn-secondary, #f7ad31);')
    expect(card).toContain('border-radius: var(--dsw-radius-xl, 20px);')
    expect(card).toContain('background: var(--dsw-specific-input-major, #fff);')
    expect(card).toContain('box-shadow: var(--dsw-shadow-lv2,')
    expect(card).toContain('overflow: hidden;')
  })
})
