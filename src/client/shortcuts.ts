/**
 * Shortcut labels for the approval card's keycap hints. DSH's review composer
 * names the platform on the document and falls back to the browser platform.
 */
export type ApprovalShortcut = 'allow' | 'send' | 'reject'

export interface ApprovalShortcutHint {
  /** Unboxed keycap labels, with '+' kept as its own token for a Ctrl chord. */
  readonly keys: readonly string[]
  /** `aria-keyshortcuts` value for the same action. */
  readonly aria: string
}

function activePlatform(): string {
  if (typeof document !== 'undefined') {
    const declared = document.documentElement.dataset['platform']
    if (declared !== undefined && declared !== '') return declared
  }
  if (typeof navigator !== 'undefined' && typeof navigator.platform === 'string') return navigator.platform
  return ''
}

function usesCommand(platform: string): boolean {
  return /darwin|mac|iphone|ipad/iu.test(platform)
}

/**
 * Describe one approval shortcut in the platform's native keycap spelling.
 * @param shortcut - the card action whose keys should be shown.
 * @param platform - optional platform override for tests.
 * @returns the visible key tokens and the accessible shortcut value.
 */
export function approvalShortcutHint(shortcut: ApprovalShortcut, platform = activePlatform()): ApprovalShortcutHint {
  if (shortcut === 'allow') return { keys: ['Enter'], aria: 'Enter' }
  if (shortcut === 'reject') return { keys: ['Esc'], aria: 'Escape' }
  return usesCommand(platform)
    ? { keys: ['⌘', 'Enter'], aria: 'Meta+Enter' }
    : { keys: ['Ctrl', '+', 'Enter'], aria: 'Control+Enter' }
}
