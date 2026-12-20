// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { globalApprovalShortcut } from '../../src/client/global-shortcuts.js'
import { shortcutInput } from './shortcut-harness.js'

const state = { editable: true, sendsWithNote: true }

afterEach(() => { document.body.innerHTML = '' })

describe('DSH-wide approval shortcuts', () => {
  it('resolves allow, plain reject, and the send chord from the page', () => {
    expect(globalApprovalShortcut(shortcutInput().input, state)).toEqual({ action: 'allow' })
    expect(globalApprovalShortcut(shortcutInput({ gesture: { code: 'Escape' } }).input, state))
      .toEqual({ action: 'reject' })
    expect(globalApprovalShortcut(shortcutInput({ gesture: { code: 'Enter', meta: true } }).input, state))
      .toEqual({ action: 'send' })
    expect(globalApprovalShortcut(shortcutInput({ gesture: { code: 'Enter', control: true } }).input, state))
      .toEqual({ action: 'send' })
  })

  it('does not send the chord when the rejection would carry nothing', () => {
    const input = shortcutInput({ gesture: { code: 'Enter', meta: true } }).input
    expect(globalApprovalShortcut(input, { ...state, sendsWithNote: false })).toBeNull()
  })

  it('does not act when the approval is no longer editable', () => {
    expect(globalApprovalShortcut(shortcutInput().input, { ...state, editable: false })).toBeNull()
  })

  it('leaves every key aimed inside a review card to the card handler', () => {
    const card = document.createElement('div')
    card.setAttribute('data-auto-review-feedback-card', 'approval:1')
    const child = document.createElement('span')
    card.append(child)
    document.body.append(card)
    expect(globalApprovalShortcut(shortcutInput({ context: { target: child } }).input, state)).toBeNull()
  })

  it.each(['button', 'a', 'summary', 'select', 'textarea', 'input'])(
    'leaves the key to a %s control',
    (tag) => {
      const control = document.createElement(tag)
      if (tag === 'a') control.setAttribute('href', '#')
      document.body.append(control)
      expect(globalApprovalShortcut(shortcutInput({ context: { target: control } }).input, state)).toBeNull()
    },
  )

  it.each(['menuitem', 'option', 'tab', 'checkbox', 'textbox'])(
    'leaves the key to another %s role',
    (role) => {
      const control = document.createElement('div')
      control.setAttribute('role', role)
      document.body.append(control)
      expect(globalApprovalShortcut(shortcutInput({ context: { target: control } }).input, state)).toBeNull()
    },
  )

  it('leaves editable fields, terminals, and open menus or dialogs alone', () => {
    expect(globalApprovalShortcut(shortcutInput({ context: { region: 'editable' } }).input, state)).toBeNull()
    expect(globalApprovalShortcut(shortcutInput({ context: { region: 'terminal' } }).input, state)).toBeNull()
    expect(globalApprovalShortcut(shortcutInput({ context: { modal: 'dialog' } }).input, state)).toBeNull()
  })

  it('ignores prevented, composing, repeated, and modified input', () => {
    for (const gesture of [
      { defaultPrevented: true },
      { composing: true },
      { repeat: true },
      { shift: true },
      { alt: true },
    ]) {
      expect(globalApprovalShortcut(shortcutInput({ gesture }).input, state)).toBeNull()
    }
    expect(globalApprovalShortcut(shortcutInput({ gesture: { code: 'KeyA' } }).input, state)).toBeNull()
    expect(globalApprovalShortcut(shortcutInput({ gesture: { code: 'Escape', meta: true } }).input, state)).toBeNull()
  })
})
