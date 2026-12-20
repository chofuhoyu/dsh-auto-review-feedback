/** DSH-wide keyboard ownership for the mounted review card. */
import type { ShortcutFixedInput } from '@deepseek-ai/dsh-client-shortcuts/client'

export type ApprovalShortcutAction = 'allow' | 'send' | 'reject'

export interface GlobalApprovalShortcutState {
  /** The approval can still be answered. */
  readonly editable: boolean
  /** Rejecting would send a note or the reviewer reason. */
  readonly sendsWithNote: boolean
}

export interface ApprovalShortcutMatch {
  readonly action: ApprovalShortcutAction
}

const KEY_OWNERS = [
  'a[href]', 'area[href]', 'button', 'summary',
  'input', 'select', 'textarea',
  '[contenteditable="true"]', '[contenteditable=""]',
  '[role="button"]', '[role="link"]', '[role="checkbox"]', '[role="radio"]', '[role="switch"]',
  '[role="tab"]', '[role="menuitem"]', '[role="menuitemcheckbox"]', '[role="menuitemradio"]',
  '[role="option"]', '[role="combobox"]', '[role="textbox"]', '[role="searchbox"]',
  '[role="slider"]', '[role="spinbutton"]',
].join(', ')

/**
 * Resolve a DSH-wide keydown that belongs to the mounted review card.
 *
 * The card's own keydown handler keeps its textarea rules, focused action
 * buttons, and IME handling. This resolver widens the same keys to the rest of
 * the DSH page. Editable fields, terminals, local controls, and an open
 * menu/dialog still own Enter, Escape, and the send chord.
 * @param input - fixed keyboard input from the DSH shortcut service.
 * @param state - current answerability and whether rejecting would send feedback.
 * @returns the approval action to run, or null when another owner keeps the key.
 */
export function globalApprovalShortcut(
  input: ShortcutFixedInput,
  state: GlobalApprovalShortcutState,
): ApprovalShortcutMatch | null {
  if (input.type !== 'keydown') return null
  const { gesture, context } = input
  if (!state.editable || gesture.defaultPrevented || gesture.composing || gesture.repeat) return null
  if (context.modal !== null || context.region !== 'page') return null
  const target = context.target
  if (target === null || target.closest('[data-auto-review-feedback-card]') !== null) return null
  if (target.closest(KEY_OWNERS) !== null) return null

  if (gesture.code === 'Enter') {
    const sendChord = (gesture.meta || gesture.control) && !gesture.alt && !gesture.shift
    if (sendChord) return state.sendsWithNote ? { action: 'send' } : null
    if (gesture.meta || gesture.control || gesture.alt || gesture.shift) return null
    return { action: 'allow' }
  }
  if (gesture.code === 'Escape' && !gesture.meta && !gesture.control && !gesture.alt && !gesture.shift) {
    return { action: 'reject' }
  }
  return null
}
