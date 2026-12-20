import { describe, expect, it } from 'vitest'
import { approvalShortcutHint } from '../../src/client/shortcuts.js'

describe('approval shortcut hints', () => {
  it('uses the plain official keys for allow and reject', () => {
    expect(approvalShortcutHint('allow')).toEqual({ keys: ['Enter'], aria: 'Enter' })
    expect(approvalShortcutHint('reject')).toEqual({ keys: ['Esc'], aria: 'Escape' })
  })

  it('uses the Command glyph for send on Apple platforms', () => {
    expect(approvalShortcutHint('send', 'MacIntel')).toEqual({ keys: ['⌘', 'Enter'], aria: 'Meta+Enter' })
    expect(approvalShortcutHint('send', 'darwin')).toEqual({ keys: ['⌘', 'Enter'], aria: 'Meta+Enter' })
  })

  it('spells the Control chord on other platforms', () => {
    expect(approvalShortcutHint('send', 'Win32')).toEqual({ keys: ['Ctrl', '+', 'Enter'], aria: 'Control+Enter' })
    expect(approvalShortcutHint('send', 'Linux x86_64')).toEqual({ keys: ['Ctrl', '+', 'Enter'], aria: 'Control+Enter' })
  })

  it('prefers the platform named on the document', () => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'document')
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { documentElement: { dataset: { platform: 'MacIntel' } } },
    })
    try {
      expect(approvalShortcutHint('send').keys).toEqual(['⌘', 'Enter'])
    } finally {
      if (previous === undefined) delete (globalThis as { document?: unknown }).document
      else Object.defineProperty(globalThis, 'document', previous)
    }
  })
})
